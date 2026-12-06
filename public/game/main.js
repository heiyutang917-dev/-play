import { createScene, drawPortrait } from "./scene.js";
import { demoScenario } from "./demo.js";
import { chooseWorkStyle, isWorkStyle, workStyles } from "./personality.js";

const byId = id => document.getElementById(id);
const form = byId("setup-form");
const roleInput = byId("occupation");
const game = document.querySelector(".game");
const room = byId("room");
const canvas = byId("scene");
const draw = createScene(canvas);
const speech = byId("speech");
const work = byId("work");
const references = byId("references");
const stops = {
  lead: { x: 4, y: 5, name: "阿栗" },
  desk: { x: 9, y: 4 },
  design: { x: 15, y: 5, name: "小獭" },
  crew: { x: 14, y: 9, name: "团团", approach: { x: 12, y: 9 } }
};
const stopButtons = [...room.querySelectorAll("[data-stop]")];
const steps = [...document.querySelectorAll("[data-step]")];
const stepIndex = { brief: 0, challenge: 1, task: 1, handoff: 2, review: 3, debrief: 3, done: 4 };
const tile = 16;
const cols = canvas.width / tile;
const rows = canvas.height / tile;
const walls = [[1, 3, 3, 4], [7, 3, 11, 4], [13, 3, 17, 4], [0, 8, 2, 10], [17, 8, 19, 10]];
const directions = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const keyboard = { arrowup: [0, -1], w: [0, -1], arrowleft: [-1, 0], a: [-1, 0], arrowdown: [0, 1], s: [0, 1], arrowright: [1, 0], d: [1, 0] };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const badges = { curated: "示例关卡", simulation: "创作模拟", zhihu: "知乎取材", web: "全网补充", "ai-simulation": "AI 创作模拟" };
const notices = {
  offline: "当前使用本地素材。配置知乎密钥后可实时取材。",
  masked: "配置里的密钥含有星号。请在本机设置中填写完整的 Access Secret。",
  thin: "相关资料有限，本关使用创作模拟。",
  unused: "检索到了资料，本关仅采用可核对的关联。当前呈现为创作模拟。",
  api: "本次知乎检索暂不可用，已打开本地关卡。",
  model: "本次直答生成暂不可用，已打开本地关卡。",
  busy: "实时生成正忙，已打开本地关卡。",
  network: "本次连接暂不可用，已打开本地关卡。"
};
let level, avatar = "hare", player, phase, choice, clueSeen, speakingAt, generation;
let profile = workStyles.balanced, challengePick;
let walkingId = 0;

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function drawRoom() { draw(player, stops, avatar, level.venue); }

function canStand(x, y) {
  return x > 0 && x < cols - 1 && y >= 2 && y < rows - 1 &&
    !Object.values(stops).some(spot => spot.x === x && spot.y === y) &&
    !walls.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom);
}

function routeTo(x, y) {
  const queue = [{ ...player, previous: null }];
  const visited = new Set([player.y * cols + player.x]);
  for (const step of queue) {
    if (step.x === x && step.y === y) {
      const route = [];
      for (let current = step; current.previous; current = current.previous) route.push(current);
      return route.reverse();
    }
    for (const [dx, dy] of directions) {
      const nx = step.x + dx, ny = step.y + dy;
      const key = ny * cols + nx;
      if (visited.has(key) || !canStand(nx, ny)) continue;
      visited.add(key);
      queue.push({ x: nx, y: ny, previous: step });
    }
  }
  return null;
}

function hideInteraction() {
  speech.hidden = true;
  speakingAt = undefined;
  work.hidden = true;
}

function walk(x, y, onArrival) {
  const route = routeTo(x, y);
  if (!route) return;
  const id = ++walkingId;
  hideInteraction();
  let index = reduced.matches ? Math.max(0, route.length - 1) : 0;
  function advance() {
    if (id !== walkingId) return;
    if (index < route.length) {
      const { x, y } = route[index++];
      player = { x, y };
      drawRoom();
    }
    if (index < route.length) setTimeout(advance, 66);
    else onArrival?.();
  }
  advance();
}

function positionSpeech() {
  if (!speakingAt) return;
  const point = stops[speakingAt];
  const center = (point.x * tile + 8) / canvas.width * room.clientWidth;
  const width = Math.min(250, room.clientWidth - 12);
  const left = Math.min(Math.max(center - width / 2, 6), room.clientWidth - width - 6);
  const above = (point.y * tile - 12) / canvas.height * room.clientHeight;
  const below = ((point.y + 1) * tile + 6) / canvas.height * room.clientHeight;
  const flipped = speech.offsetHeight + 4 > above;
  const bottom = flipped ? Math.max(5, room.clientHeight - below - speech.offsetHeight) : room.clientHeight - above;
  speech.style.setProperty("--speech-x", left + "px");
  speech.style.setProperty("--speech-tail", Math.min(Math.max(center - left - 4, 10), width - 18) + "px");
  speech.style.setProperty("--speech-bottom", bottom + "px");
  speech.toggleAttribute("data-below", flipped);
}

function say(stop, role, line) {
  speakingAt = stop;
  byId("speaker").textContent = stops[stop].name ? stops[stop].name + " · " + role : role;
  byId("line").textContent = line;
  speech.hidden = false;
  positionSpeech();
}

function next(stop, text) {
  byId("objective").textContent = text;
  for (const button of stopButtons) button.toggleAttribute("data-next", button.dataset.stop === stop);
  const active = stepIndex[phase];
  steps.forEach((step, index) => {
    step.toggleAttribute("data-active", index === active);
    step.toggleAttribute("data-done", index < active);
  });
}

function panel(title, paragraphs, actions = []) {
  const restoreFocus = work.contains(document.activeElement);
  work.replaceChildren(element("h3", title), ...paragraphs.map(paragraph => element("p", paragraph)));
  if (actions.length) {
    const group = element("div", "", "actions");
    for (const [label, handler] of actions) {
      const button = element("button", label);
      button.type = "button";
      button.addEventListener("click", handler);
      group.append(button);
    }
    work.append(group);
  }
  work.hidden = false;
  if (restoreFocus) work.querySelector("button")?.focus({ preventScroll: true });
}

function showSources() {
  const list = byId("source-list");
  list.replaceChildren();
  for (const source of level.sources) {
    const card = element("article", "", "source");
    const link = element("a", source.title);
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.append(link, element("p", [source.publisher, source.author].filter(Boolean).join(" · "), "quiet"), element("p", source.point));
    list.append(card);
  }
  if (!level.sources.length) list.append(element("p", "本关为创作模拟，角色、任务和结果仅用于试玩。"));
  references.hidden = false;
}

function showDesk() {
  if (phase === "brief") {
    say("desk", level.station, "先和阿栗确认今天要交付什么。");
    return;
  }
  if (phase === "challenge") {
    say("desk", level.station, "团团那里有个临时变化，先去看看，再回工位开工。");
    return;
  }
  if (phase === "task") {
    const context = [level.context];
    if (clueSeen) context.push("你掌握的线索 · " + level.clue);
    if (challengePick) context.push("临场记录 · " + challengePick.note);
    panel(level.task, context, level.options.map(option => [option.label, () => {
      choice = option;
      phase = "handoff";
      next("design", "拿着你的决定找小獭交接。");
      panel("待交接", ["你的处理 · " + choice.label], [["去找小獭", () => goTo("design")]]);
    }]));
  } else if (phase === "handoff") {
    panel("待交接", ["你的处理 · " + choice.label], [["去找小獭", () => goTo("design")]]);
  } else {
    panel("工作结果 · 模拟", [choice.outcome], phase === "review" ? [["记录结果，去复盘", () => {
      phase = "debrief";
      goTo("lead");
    }]] : []);
  }
}

function meetCrew() {
  const role = "协作同事";
  if (phase === "challenge") {
    const challenge = profile.challenge;
    say("crew", role, challenge.prompt);
    panel(challenge.title, [], challenge.options.map(option => [option.label, () => {
      challengePick = option;
      if (option.revealClue) clueSeen = true;
      phase = "task";
      next("desk", "带上临场记录，到「" + level.station + "」完成任务。");
      say("crew", role, option.reply);
      panel("临场记录", [option.note], [["带着记录去工位", () => goTo("desk")]]);
    }]));
  } else if (phase === "brief") {
    say("crew", role, "我在这儿帮大家协调。你可以先找阿栗领任务。");
  } else if (phase === "task" && !clueSeen) {
    clueSeen = true;
    say("crew", role, "我带来了小獭的记录。" + level.clue);
  } else {
    say("crew", role, challengePick?.note ?? "交接时把你为什么这么选，也一起告诉接手的同事。");
  }
}

function meet(stop) {
  if (stop === "desk") { showDesk(); return; }
  if (stop === "crew") { meetCrew(); return; }
  if (stop === "lead") {
    if (phase === "brief") {
      phase = profile.challenge ? "challenge" : "task";
      if (profile.challenge) next("crew", "找熊猫团团处理临场变化，再去工位。");
      else next("desk", "到「" + level.station + "」做任务，也可以先找小獭问线索。");
      say("lead", level.leadRole, level.brief);
    } else if (phase === "debrief" || phase === "done") {
      phase = "done";
      next(null, "已完成 · 你做了一次判断、一次交接和一次复盘。");
      say("lead", level.leadRole, choice.review);
      const recap = ["你的处理 · " + choice.label, "模拟结果 · " + choice.outcome, choice.review];
      if (challengePick) recap.push("临场选择 · " + challengePick.label, "交接记录 · " + challengePick.note);
      panel("复盘记录", recap, [
        ["再试另一条路线", () => openLevel(level, avatar)]
      ]);
      showSources();
    } else {
      say("lead", level.leadRole, phase === "review" ? "先去工位看看结果，带上你的观察再来找我。" : level.brief);
    }
    return;
  }
  if (phase === "handoff") {
    phase = "review";
    next("desk", "回「" + level.station + "」看这次处理带来了什么。");
    const handoff = challengePick ? choice.handoff + " 我也收到了你写的临场记录。" : choice.handoff;
    say("design", level.colleagueRole, handoff);
  } else if (phase === "task" || phase === "challenge" || (phase === "brief" && level.style === "evidence")) {
    clueSeen = true;
    if (phase === "brief") next("lead", "带着你看到的线索，去找阿栗确认任务。");
    say("design", level.colleagueRole, level.clue);
  } else {
    say("design", level.colleagueRole, phase === "brief" ? "阿栗在那边等你，先找她确认任务。" : "交接已经完成了。你可以看看结果，再和阿栗复盘。");
  }
}

function goTo(stop) {
  const spot = stops[stop];
  const destination = spot.approach ?? { x: spot.x, y: spot.y + 1 };
  stopButtons.find(button => button.dataset.stop === stop).focus({ preventScroll: true });
  walk(destination.x, destination.y, () => meet(stop));
}

function openLevel(nextLevel, nextAvatar, scroll = false) {
  walkingId++;
  level = nextLevel;
  profile = isWorkStyle(level.style) ? workStyles[level.style] : workStyles.balanced;
  avatar = nextAvatar;
  phase = "brief";
  choice = undefined;
  challengePick = undefined;
  clueSeen = false;
  player = { x: 9, y: 10 };
  hideInteraction();
  references.hidden = true;
  references.open = false;
  byId("level-title").textContent = level.title;
  byId("place").textContent = level.place + " · " + level.role;
  byId("mode").textContent = badges[level.mode] ?? "创作模拟";
  const styleTag = byId("active-style");
  styleTag.textContent = profile.label;
  styleTag.hidden = !profile.challenge;
  const desk = stopButtons.find(button => button.dataset.stop === "desk");
  desk.textContent = level.station;
  desk.setAttribute("aria-label", "走到" + level.station);
  const evidence = level.style === "evidence";
  next(evidence ? "design" : "lead", evidence ? "可以先找小獭看线索，再与阿栗确认任务。" : "走到阿栗身边，和她确认今天的任务。");
  drawRoom();
  if (scroll && matchMedia("(max-width: 760px)").matches) {
    game.scrollIntoView({ block: "start", behavior: reduced.matches ? "auto" : "smooth" });
  }
}

function selectedCharacter() {
  const fields = new FormData(form);
  const style = chooseWorkStyle(fields.get("approach"), ["q1", "q2", "q3"].map(key => fields.get(key)), fields.get("mbti"));
  return { style, avatar: fields.get("avatar") };
}

function updateStylePreview() {
  const selected = workStyles[selectedCharacter().style];
  byId("style-summary").textContent = selected.label;
  byId("style-preview").textContent = selected.summary;
}

function setBusy(active, message) {
  byId("generate").disabled = active;
  byId("setup-status").textContent = message;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const role = roleInput.value.normalize("NFKC").trim();
  if (!role || !/^[\p{L}\p{N}][\p{L}\p{N} &+·().\-]{0,37}$/u.test(role)) {
    setBusy(false, "请输入简短的职业名称，例如「展会执行」。");
    return;
  }
  const { style } = selectedCharacter();
  updateStylePreview();
  const input = { role, style };
  generation?.abort();
  const controller = new AbortController();
  generation = controller;
  setBusy(true, "正在为这个岗位准备任务和工作资料…");
  let nextLevel;
  try {
    const response = await fetch("./api/scenario", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(32000)])
    });
    if (!response.ok) throw new Error("scenario failed");
    nextLevel = await response.json();
  } catch {
    nextLevel = demoScenario(input, "network");
  }
  if (generation !== controller) return;
  generation = undefined;
  openLevel(nextLevel, selectedCharacter().avatar, true);
  setBusy(false, notices[nextLevel.reason] ?? "关卡已准备好。");
});

byId("sample").addEventListener("click", () => {
  generation?.abort();
  generation = undefined;
  const character = selectedCharacter();
  updateStylePreview();
  roleInput.value = "内容运营助理";
  openLevel(demoScenario({ role: roleInput.value, style: character.style }, "sample"), character.avatar, true);
  setBusy(false, "已打开内容运营示例。");
});

for (const button of document.querySelectorAll("[data-role]")) {
  button.addEventListener("click", () => { roleInput.value = button.dataset.role; roleInput.focus(); });
}
for (const button of stopButtons) button.addEventListener("click", () => goTo(button.dataset.stop));
for (const portrait of document.querySelectorAll("[data-avatar]")) drawPortrait(portrait, portrait.dataset.avatar);
form.addEventListener("change", event => {
  if (event.target.name === "avatar") {
    avatar = event.target.value;
    drawRoom();
  } else {
    updateStylePreview();
  }
});
byId("mbti").addEventListener("input", updateStylePreview);
canvas.addEventListener("click", event => {
  const bounds = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - bounds.left) / bounds.width * cols);
  const y = Math.floor((event.clientY - bounds.top) / bounds.height * rows);
  if (canStand(x, y)) walk(x, y);
});
game.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === "e") {
    const stop = Object.keys(stops).find(name => {
      const point = stops[name];
      return Math.abs(player.x - point.x) + Math.abs(player.y - point.y) <= 1 ||
        (point.approach?.x === player.x && point.approach?.y === player.y);
    });
    if (stop) {
      event.preventDefault();
      walkingId++;
      hideInteraction();
      meet(stop);
    }
  } else if (keyboard[key]) {
    event.preventDefault();
    const [dx, dy] = keyboard[key];
    if (canStand(player.x + dx, player.y + dy)) walk(player.x + dx, player.y + dy);
  }
});
new ResizeObserver(positionSpeech).observe(room);
openLevel(demoScenario({ role: "内容运营助理", style: "balanced" }, "sample"), avatar);
