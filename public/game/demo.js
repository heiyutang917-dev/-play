const contentSources = [{
  title: "AI时代，我们该怎样做内容运营？",
  url: "https://zhuanlan.zhihu.com/p/2043745464944686070",
  publisher: "知乎专栏",
  point: "文章讨论了选题、内容生产和数据复盘，给本关的改稿及复盘环节提供了背景。"
}, {
  title: "运营专员如何入门，没人带的情况下如何学习？",
  url: "https://www.zhihu.com/question/289907568",
  publisher: "知乎问答",
  point: "回答讨论了运营新人如何从身边同事的工作中学习，以及怎样在完成任务后做复盘。"
}];

const content = {
  title: "发稿前的半小时", place: "品牌工作室", venue: "office",
  leadRole: "内容主管", colleagueRole: "设计师", station: "改稿工位",
  brief: "11 点发试饮推文。上期有 1,200 次阅读、18 人报名，只来得及改一处。你来决定先改哪里。",
  clue: "上期有 9 条留言问怎么报名。入口现在在文末。我能用同一个按钮，把它移到第一屏。",
  task: "试饮推文 · 待发稿", context: "修改额度只剩一处。标题目前是「周末新品试饮邀约」，预约按钮藏在文末。",
  options: [
    { label: "在标题上突出限量名额", handoff: "我把「限量试饮」放进标题了。预约入口还在文末。",
      outcome: "模拟发布后，推文点开率从 24% 变为 28%。读者报名率仍是 1.5%，共 21 人报名。",
      review: "标题带来了更多阅读。报名比例没动，下次可以重点验证入口是否好找。" },
    { label: "把预约入口移到首屏", handoff: "按钮已经放在首屏。我用手机试了，能直接打开预约页。",
      outcome: "模拟发布后，点开率仍是 24%。读者报名率从 1.5% 变为 3%，共 36 人报名。",
      review: "在这次模拟里，挪入口改善了报名。下次也看看有没有更少的人留言问入口在哪。" }
  ],
  sources: contentSources
};

const commerce = {
  title: "下架前的二十分钟", place: "电商运营室", venue: "office",
  leadRole: "店铺负责人", colleagueRole: "客服同事", station: "商品工位",
  brief: "主推商品的退货突然变多，下午活动已经排期。先看看哪个环节给用户添了麻烦。",
  clue: "我看了最近几单，顾客经常问尺码信息。仓库的抽检结果还没有回来。",
  task: "商品页 · 活动前调整", context: "活动上线只剩二十分钟。你需要在降低风险和按时开卖之间做取舍。",
  options: [
    { label: "暂缓推广，等仓库核实", handoff: "我先把流量入口暂停，给仓库留了一条核查记录。",
      outcome: "活动少运行一个时段。仓库现在有时间核对库存批次和实际商品。",
      review: "你优先控制了问题的影响。下一步需要明确恢复推广的条件和负责人。" },
    { label: "先把尺码提示移到显眼位置", handoff: "尺码提示已经更新。我把疑似质量问题的订单发去复核。",
      outcome: "活动按时上线，用户更容易看到尺码说明。商品质量仍在核查。",
      review: "你保住了上线时间，也留下了风险。需要持续看退货原因，并提前定好暂停条件。" }
  ]
};

const exhibition = {
  title: "开场前的临时换位", place: "展会服务台", venue: "event",
  leadRole: "现场协调", colleagueRole: "展位同事", station: "展位图台",
  brief: "二十分钟后开场。一家展商想换到主通道，请你在不影响布展进度的情况下确认处理办法。",
  clue: "图上有一个空位，但电源规格还待确认。邻位展商正在准备开场演示。",
  task: "展位调整 · 现场确认", context: "你拿到一张展位图和一条临时换位请求，需要先处理一个影响开场的问题。",
  options: [
    { label: "先去核对空位和电源", handoff: "我去查设施。你把展商要用的设备也记下来。",
      outcome: "空位被确认可协调，供电仍需场馆确认。展商得到了明确的下一次更新时间。",
      review: "你先处理了硬约束。安排改位之前，还要协调邻位和现场引导标识。" },
    { label: "先和两家受影响的展商对齐", handoff: "我联系现场负责人。你先把两家的布展进度记下来。",
      outcome: "双方接受一个临时安排。具体换位仍需核对设施和导览图。",
      review: "你降低了沟通摩擦。把口头安排落实到更新后的展位图，再确认现场可以执行。" }
  ]
};

const brand = {
  title: "提案会前的一页 brief", place: "品牌工作室", venue: "office",
  leadRole: "品牌负责人", colleagueRole: "用户研究同事", station: "提案工位",
  brief: "下午要定一个联名方向。你先把用户可能愿意参与的活动写成一页提案。",
  clue: "有些人是为了限定款，有些人只在喜欢另一品牌时才会参与。预算够做一次小测试。",
  task: "联名构想 · 选择验证方式", context: "现有反馈同时支持限定款和到店活动。你要选择先验证哪一个假设。",
  options: [
    { label: "拿限定款概念做第一轮访谈", handoff: "我把两样概念图准备好了，再补上用户过往购买行为的问题。",
      outcome: "你可以更快知道大家喜欢哪种概念，实际是否愿意购买仍需再验证。",
      review: "下一轮可以用一个更接近真实购买的动作来检验，比如预约或预订意愿。" },
    { label: "先试一场轻量的到店活动", handoff: "我会把报名、到店和复访的观察项写进记录表。",
      outcome: "你可以观察参与行为，但要准备现场资源并解释测试样本有限的问题。",
      review: "提案应同时写下样本范围、成本和下一步条件，便于团队决定是否扩大试点。" }
  ]
};

function generic(role) {
  return {
    title: "第一次临时交接", place: "团队工作间", venue: "office",
    leadRole: "任务负责人", colleagueRole: "交接同事", station: "任务台",
    brief: "你以「" + role + "」身份入场。交接材料里有一项今天要完成的工作，先确认范围和交付时间。",
    clue: "有两处信息还没确认。你可以先核对材料，也可以先对齐对方最想解决的问题。",
    task: "通用工作练习 · 处理临时需求",
    context: "这是一关围绕协作和证据设计的创作模拟。你需要在信息有限时拿出一项可以交接的行动。",
    options: [
      { label: "列出缺失信息，逐项核对", handoff: "我把记录留在这里。核对完之后，我们一起确认哪些改动当天能交。",
        outcome: "你梳理了已有证据和缺口，第一版交付时间需要重新确认。",
        review: "可以同时交付能确定的部分，并给剩余问题约一个更新时间。" },
      { label: "先跟同事确认优先级和交付口径", handoff: "目标记下来了。我再帮你指出两处需要验证的资料。",
        outcome: "目标清楚了，具体做法还需要证据支持。",
        review: "现在可以把共识转成一份简短清单，说明负责的人和判断完成的条件。" }
    ]
  };
}

export function demoScenario({ role, style = "balanced" }, reason = "offline") {
  const sample = /内容运营|新媒体|自媒体/.test(role) ? content
    : /电商|店铺/.test(role) ? commerce
    : /展会|会展|展务/.test(role) ? exhibition
    : /品牌|营销|联名/.test(role) ? brand
    : generic(role);
  const scenario = structuredClone(sample);
  return { ...scenario, role, style, mode: scenario.sources ? "curated" : "simulation", reason, sources: scenario.sources ?? [] };
}
