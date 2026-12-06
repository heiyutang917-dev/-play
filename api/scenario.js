import { createHash } from "node:crypto";
import { createScenario } from "../lib/zhihu.js";
import { demoScenario } from "../public/game/demo.js";
import { isWorkStyle } from "../public/game/personality.js";

const memo = new Map();
const pending = new Map();
const starts = [];

async function readInput(request) {
  if (Number(request.headers.get("content-length")) > 4096) throw new Error("request too large");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("body missing");
  const decoder = new TextDecoder();
  let size = 0;
  let raw = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) throw new Error("request too large");
      raw += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
  const body = JSON.parse(raw + decoder.decode());
  const role = typeof body?.role === "string" ? body.role.normalize("NFKC").trim() : "";
  if (!role || role.length > 38 || !/^[\p{L}\p{N}][\p{L}\p{N}\s&+·().\-]{0,37}$/u.test(role) || /[\r\n]/.test(role)) {
    throw new Error("invalid role");
  }
  const style = isWorkStyle(body.style) ? body.style : "balanced";
  return { role, style, sample: body.sample === true };
}

function json(payload, status = 200, extra = {}) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store", ...extra } });
}

async function levelFor(input, secret) {
  if (input.sample || !secret) return createScenario(input, { secret });
  if (secret.includes("*")) return demoScenario(input, "masked");
  const account = createHash("sha256").update(secret).digest("hex");
  const key = JSON.stringify([account, input.role.toLowerCase(), input.style]);
  const now = Date.now();
  const cached = memo.get(key);
  if (cached?.until > now) return cached.level;
  if (pending.has(key)) return pending.get(key);
  while (starts.length && starts[0] < now - 60000) starts.shift();
  if (starts.length >= 14 || pending.size >= 3) return demoScenario(input, "busy");
  starts.push(now);
  const next = createScenario(input, { secret }).then(level => {
    if (level.mode === "zhihu" || level.mode === "web" || level.mode === "ai-simulation") {
      if (memo.size >= 35) memo.delete(memo.keys().next().value);
      memo.set(key, { level, until: Date.now() + 5 * 60 * 1000 });
    }
    return level;
  }).finally(() => pending.delete(key));
  pending.set(key, next);
  return next;
}

export async function scenarioResponse(request, secret = process.env.ZHIHU_ACCESS_SECRET?.trim() ?? "") {
  if (request.method !== "POST") return json({ error: "请使用 POST 提交职业。" }, 405, { Allow: "POST" });
  let input;
  try { input = await readInput(request); }
  catch { return json({ error: "请输入 1 至 38 个字符的职业名称。" }, 400); }
  return json(await levelFor(input, secret));
}

export default { fetch(request) { return scenarioResponse(request); } };
