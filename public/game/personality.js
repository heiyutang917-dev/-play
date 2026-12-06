export const workStyles = {
  balanced: {
    label: "自由试玩",
    summary: "按你自己的顺序找同事、问线索。",
    prompt: "让玩家可以同时从同事和材料获得线索。"
  },
  social: {
    label: "先沟通",
    summary: "遇到同事意见不一致，先确定怎样达成交接共识。",
    prompt: "让两种处理方式体现怎样和同事对齐需求、确认交接。",
    challenge: {
      title: "两份不同的优先级",
      prompt: "阿栗希望按时交付，另一位同事担心出错。开工前我们得明确这次先解决哪件事。",
      options: [
        { label: "请负责人确认优先级", reply: "我去确认谁拍板。你也可以先看看小獭留下的线索。", note: "交接时说清优先级和确认人。", revealClue: true },
        { label: "把两项顾虑都写进交接单", reply: "两项顾虑都已经记下来。先做最确定的部分，再把取舍交给负责人核对。", note: "交接时明确优先做了哪一项，以及哪项仍待确认。" }
      ]
    }
  },
  evidence: {
    label: "先调查",
    summary: "拿到两份对不上的记录，决定怎么核实线索。",
    prompt: "给玩家一项可核对的观察依据。两种处理方式应体现不同的证据取舍。",
    challenge: {
      title: "两份记录对不上",
      prompt: "一份记录昨天写的，一份今天刚更新，给出的结论却对不上。你准备怎么确认？",
      options: [
        { label: "核对时间和范围，找可用的那份", reply: "找到了同一范围的最新记录，小獭留了一条线索，你可以一起核对。", note: "交接时交代采用的资料版本和适用范围。", revealClue: true },
        { label: "先标明分歧，做一版可复查方案", reply: "我把还没核实的地方圈出来了。交接时记得把它们留在记录里。", note: "把已确认的判断和待验证的假设分别交代。" }
      ]
    }
  },
  action: {
    label: "先动手",
    summary: "只够试一轮，决定先做小样还是先交可用版本。",
    prompt: "让两种处理方式体现一次低成本试做和立即交付之间的具体取舍。",
    challenge: {
      title: "只够试一轮",
      prompt: "现在只来得及试一次。你可以先验证最担心的问题，也可以先交一版能用的方案。",
      options: [
        { label: "先做小样，试最关键的一步", reply: "你还有时间试一次。我把小獭的记录给你，先对照看看。", note: "交接时写明小样验证了什么、还要复查什么。", revealClue: true },
        { label: "先交可用版本，保留撤回办法", reply: "接手的人能立刻用上。记得约好出问题时怎样退回上一个版本。", note: "交接时说明怎样撤回改动，以及什么时候要撤回。" }
      ]
    }
  },
  planning: {
    label: "先规划",
    summary: "协作时间突然缩短，重新安排交付顺序。",
    prompt: "让两种处理方式体现优先顺序、依赖关系或交付范围的具体取舍。",
    challenge: {
      title: "协作时间只剩一半",
      prompt: "协作同事提前要走。我们先定交付顺序，还是先找人接手来不及做的部分？",
      options: [
        { label: "先排交付顺序，把前置事项放在前面", reply: "前置资料留好了，小獭的现场记录也在这里。先处理会卡住后续工作的那一项。", note: "交接时按顺序写出需要先完成的事项和下一步。", revealClue: true },
        { label: "先定接手人，把交付范围分开", reply: "我联系了愿意接手的人，你可以专注做今天必须完成的部分。", note: "交接时写清交付边界、接手人和下一次确认时间。" }
      ]
    }
  }
};

export function isWorkStyle(value) {
  return typeof value === "string" && Object.hasOwn(workStyles, value);
}

export function chooseWorkStyle(manual, answers, mbti) {
  if (isWorkStyle(manual)) return manual;
  const picks = answers.filter(value => isWorkStyle(value) && value !== "balanced");
  if (picks.length) {
    const ranked = [...new Set(picks)].map(value => [value, picks.filter(pick => pick === value).length]);
    ranked.sort((a, b) => b[1] - a[1]);
    return ranked.length < 2 || ranked[0][1] > ranked[1][1] ? ranked[0][0] : "balanced";
  }
  const hint = String(mbti ?? "").trim().toUpperCase();
  const fromMbti = { EJ: "social", EP: "action", IJ: "planning", IP: "evidence" };
  return /^[IE][NS][TF][JP]$/.test(hint) ? fromMbti[hint[0] + hint[3]] : "balanced";
}
