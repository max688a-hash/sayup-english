export type GrammarQuestion = {
  id: string;
  prompt: string;
  zh: string;
  options: [string, string, string, string];
  answer: number;
  explainZh: string;
};

export type GrammarLesson = {
  id: string;
  level: "B1" | "B2";
  titleZh: string;
  corePattern: string;
  painPointZh: string;
  formulaZh: string;
  examples: { en: string; zh: string }[];
  chinglishFix: { bad: string; good: string; reasonZh: string };
  questions: GrammarQuestion[];
};

export const GRAMMAR_LESSONS_1: GrammarLesson[] = [
  {
    id: "gr-tense-perfect",
    level: "B1",
    titleZh: "现在完成时 vs 一般过去时：对现在仍有影响吗",
    corePattern: "have / has + V-ed  vs  V-ed (+ yesterday / last year)",
    painPointZh:
      "中文没有时态屈折，常把“我已经完成了”错说成过去式，或把带明确过去时间点的句子误用成完成时。",
    formulaZh:
      "有明确过去时间点（yesterday / in 2022 / two hours ago）强制用一般过去时；强调结果延续或“至今为止的经历”用现在完成时。",
    examples: [
      {
        en: "I sent the revised contract yesterday afternoon.",
        zh: "我昨天下午发出了修订后的合同。（明确过去时间）",
      },
      {
        en: "We have resolved three urgent tickets since nine o’clock.",
        zh: "从九点到现在我们已经处理了三张紧急工单。（持续至今）",
      },
    ],
    chinglishFix: {
      bad: "I have joined the team last month.",
      good: "I joined the team last month.",
      reasonZh: "last month 是已结束的明确过去时间点，不能与现在完成时 have joined 连用。",
    },
    questions: [
      {
        id: "gp-1",
        prompt: "The logistics partner ___ our replacement units two days ago.",
        zh: "物流合作伙伴两天前寄出了我们的替换件。",
        options: ["shipped", "has shipped", "ships", "had shipping"],
        answer: 0,
        explainZh: "句尾有明确过去时间 ago，必须使用一般过去时 shipped。",
      },
      {
        id: "gp-2",
        prompt: "So far this quarter, our renewal rate ___ by six percent.",
        zh: "本季度至今，我们的续约率已经提升了 6%。",
        options: ["climbed", "has climbed", "was climbing", "climbs"],
        answer: 1,
        explainZh: "So far this quarter 表示“本季度至今仍在持续”，用现在完成时 has climbed。",
      },
      {
        id: "gp-3",
        prompt: "She ___ with three regional hospitals since moving to Boston.",
        zh: "搬到波士顿以来，她一直与三家区域医院保持合作。",
        options: ["worked", "works", "has worked", "will work"],
        answer: 2,
        explainZh: "since + 过去动作起点是现在完成时的典型标志。",
      },
    ],
  },
  {
    id: "gr-passive-reporting",
    level: "B1",
    titleZh: "被动语态与商务客观表达：事情被怎么处理了",
    corePattern: "be + V-ed  (+ by ...)",
    painPointZh: "中文常用“已经处理了/正在审核中”主动语序，直译英文容易遗漏 be 动词或被动分词。",
    formulaZh:
      "当关注重点是“动作承受者 / 系统状态 / 结果”而非“谁干的”时，用 主语 + be + 过去分词。",
    examples: [
      {
        en: "Your refund request is currently being reviewed by billing.",
        zh: "您的退款申请目前正由账务部门审核。",
      },
      {
        en: "All checked bags will be routed straight to your final destination.",
        zh: "所有托运行李都将被直接转运至您的最终目的地。",
      },
    ],
    chinglishFix: {
      bad: "The invoice already paid yesterday.",
      good: "The invoice was already paid yesterday.",
      reasonZh: "账单是“被支付”的承受者，需要用被动语态 was paid，不能少掉 be 动词。",
    },
    questions: [
      {
        id: "gpas-1",
        prompt: "The revised schedule ___ to every team member before five p.m.",
        zh: "修订后的日程表将在下午五点前发送给每位成员。",
        options: ["will send", "will be sent", "has sent", "sending"],
        answer: 1,
        explainZh: "主语 schedule 不能主动发邮件，需用将来被动 will be sent。",
      },
      {
        id: "gpas-2",
        prompt: "Both suspicious charges ___ from my credit card statement yesterday.",
        zh: "两笔可疑扣款昨天已从我的信用卡账单中撤销。",
        options: ["removed", "were removed", "are removing", "have remove"],
        answer: 1,
        explainZh: "yesterday + 扣款被动撤销，用一般过去时被动 were removed。",
      },
      {
        id: "gpas-3",
        prompt: "Passengers are ___ to remain seated until the seatbelt sign turns off.",
        zh: "安全带指示灯熄灭前请乘客继续留在座位上。",
        options: ["required", "require", "requiring", "to require"],
        answer: 0,
        explainZh: "are required to do 是航站与官方公告高频固定被动搭配“按规定需要……”。",
      },
    ],
  },
  {
    id: "gr-relative-clauses",
    level: "B2",
    titleZh: "定语从句与非限制性 which：一长串修饰怎么读、怎么写",
    corePattern: "名词 + which / who / whose / where ...  |  整句, which ...",
    painPointZh:
      "长难句里经常遇到名词后紧跟 which/that/where 拉出十几词的定语，容易把主句谓语读丢。",
    formulaZh:
      "紧跟名词的 which/that 只修饰前面那个名词；逗号后面的 which 可指代“前面一整件事的结果”。关系词在从句中已作宾语时不要重复加 it/them。",
    examples: [
      {
        en: "The clinic sends alerts via SMS, which saves patients an extra phone call.",
        zh: "诊所通过短信发送提醒，这为患者省去了一通额外电话。",
      },
      {
        en: "We inspected the flat whose kitchen heater had stopped working.",
        zh: "我们查看了那套厨房暖气坏了的公寓。",
      },
    ],
    chinglishFix: {
      bad: "The clause that we reviewed it yesterday is still unclear.",
      good: "The clause that we reviewed yesterday is still unclear.",
      reasonZh: "that 已经代替 clause 在从句中充当 reviewed 的宾语，不能再多写一个 it。",
    },
    questions: [
      {
        id: "grel-1",
        prompt: "The airline offered a voucher instead of cash, ___ frustrated several passengers.",
        zh: "航司只提供代金券而非现金，这令几位旅客很不满。",
        options: ["that", "what", "which", "where"],
        answer: 2,
        explainZh: "逗号后的非限制性定语从句指代前面整件事，只能用 which，不能用 that 或 what。",
      },
      {
        id: "grel-2",
        prompt: "We need a supplier ___ delivery timeline matches our seasonal peak.",
        zh: "我们需要一家配送周期能匹配我们旺季节奏的供应商。",
        options: ["who", "which", "whose", "whom"],
        answer: 2,
        explainZh: "表达“供应商的配送周期”所属关系，用 whose + 名词。",
      },
      {
        id: "grel-3",
        prompt: "That is the exact platform ___ the express airport train usually departs.",
        zh: "机场快线通常就是从那个站台出发的。",
        options: ["which", "where", "that", "what"],
        answer: 1,
        explainZh: "departs 为不及物动作，“在那个站台发车”需要关系副词 where（= from which）。",
      },
    ],
  },
  {
    id: "gr-conditionals-b2",
    level: "B2",
    titleZh: "条件与虚拟语气：礼貌谈判、假设复盘与遗憾挽回",
    corePattern: "If + did, would do  |  If + had done, would have done  |  Provided / Unless",
    painPointZh:
      "B2 谈判、职场复盘常需要区分“真实条件”“当下礼貌假设”“对过去复盘（如果当时……就不会……）”。",
    formulaZh:
      "当下非真实/委婉谈判用 If + 过去式, would/could + 原形；事后复盘用 If + had done, would have done。",
    examples: [
      {
        en: "If the contractor had tested the valve on Monday, the basement would not have flooded.",
        zh: "要是承包商周一测试过阀门，地下室当时就不会被淹。",
      },
      {
        en: "I would accept the later flight provided the airline covers meals and shuttle transport.",
        zh: "只要航司包含餐食和接驳车，我就接受改签晚一班飞机。",
      },
    ],
    chinglishFix: {
      bad: "If I would have known the gate change, I arrived earlier.",
      good: "If I had known about the gate change, I would have arrived earlier.",
      reasonZh:
        "If 条件从句中用 had known，主句用 would have arrived；不在 if 从句里直接放 would。",
    },
    questions: [
      {
        id: "gcon-1",
        prompt:
          "If we ___ a staging check earlier, Tuesday’s checkout outage would never have happened.",
        zh: "如果我们早点加预发布检查，周二的结账故障就不会发生。",
        options: ["ran", "had run", "would run", "have run"],
        answer: 1,
        explainZh: "对过去已发生故障的反向假设，if 从句使用过去完成时 had run。",
      },
      {
        id: "gcon-2",
        prompt: "Unless the landlord ___ an itemized receipt, I will challenge the deduction.",
        zh: "除非房东能提供逐项明细发票，否则我将对扣款提出异议。",
        options: ["provides", "provided", "will provide", "providing"],
        answer: 0,
        explainZh:
          "unless (= if ... not) 引导真实条件从句，主句用将来时，从句用一般现在时 provides。",
      },
      {
        id: "gcon-3",
        prompt: "We would finalize the renewal today if legal ___ two wording changes.",
        zh: "只要法务批准两处措辞微调，我们今天就可以敲定续约。",
        options: ["approves", "approved", "will approve", "has approved"],
        answer: 1,
        explainZh: "主句是委婉条件 would finalize，从句对应过去式 approved 保持虚拟语气一致。",
      },
    ],
  },
  {
    id: "gr-participle-clauses",
    level: "B2",
    titleZh: "分词短语作状语与定语：摆脱满篇干瘪简单句",
    corePattern: "V-ing ...（主动/伴随） |  V-ed ...（被动/状态） |  Having V-ed ...（先发生）",
    painPointZh: "B2 长篇阅读与书面汇报最常把从句压缩成分词短语，不熟悉时容易看错逻辑主语。",
    formulaZh:
      "句首分词的隐含主语必须与逗号后的主句主语一致！主句主语自己做用 V-ing，主句主语被做用 V-ed。",
    examples: [
      {
        en: "Reviewed carefully by two pharmacists, the dosage guide prevented dosing errors.",
        zh: "经两位药师仔细复核后，该剂量指南避免了用药错误。",
      },
      {
        en: "Having missed the final shuttle, travelers queued at the licensed taxi stand.",
        zh: "错过末班摆渡车后，旅客们在正规出租车停靠点排队。",
      },
    ],
    chinglishFix: {
      bad: "Walking into the lobby, the marble staircase caught my eye immediately.",
      good: "Walking into the lobby, I noticed the marble staircase immediately.",
      reasonZh: "“走进大堂”的是人 (I)，不是楼梯 (staircase)，主句主语必须与 Walking 一致。",
    },
    questions: [
      {
        id: "gpart-1",
        prompt: "___ in waterproof packaging, the fragile lens survived the heavy storm.",
        zh: "由于采用防水包装，这枚易碎镜头在暴雨中完好无损。",
        options: ["Sealing", "Sealed", "Having seal", "To sealing"],
        answer: 1,
        explainZh: "主句主语 the fragile lens 是“被密封”的，因此句首用过去分词 Sealed。",
      },
      {
        id: "gpart-2",
        prompt: "___ all the clinic intake forms, Marcus waited calmly for his turn.",
        zh: "填完所有诊所登记表后，马库斯安静地等着叫号。",
        options: ["Completed", "Having completed", "Complete", "To completing"],
        answer: 1,
        explainZh: "主语 Marcus 主动完成了表单且发生在等待之前，用 Having completed。",
      },
      {
        id: "gpart-3",
        prompt: "The team launched a pilot program ___ remote nurses with rural clinics.",
        zh: "团队推出了一项将远程护士与乡村诊所对接的试点项目。",
        options: ["connects", "connected", "connecting", "connect"],
        answer: 2,
        explainZh: "program 与 connect 为主动修饰关系，使用现在分词短语 connecting 作后置定语。",
      },
    ],
  },
  {
    id: "gr-concession-connectors",
    level: "B2",
    titleZh: "让步、转折与因果连接词：B2 阅读抓立场、写作拉连贯",
    corePattern:
      "although / even though (+ 从句)  vs  despite / in spite of (+ 名词)  |  however / nevertheless",
    painPointZh:
      "高错题重灾区：although 后面加 but，或者 despite 后面直接硬塞完整句子；误把 whereas 当成时间词。",
    formulaZh:
      "Although / Even though 不与 but 连用；Despite 后只能接名词/V-ing；whereas 专注对比两者差异。",
    examples: [
      {
        en: "Despite the steeper tuition, evening workshops filled up within forty-eight hours.",
        zh: "尽管学费更高，晚间工作坊还是在 48 小时内报满了。",
      },
      {
        en: "Rail travel trims door-to-door emissions, whereas short-haul flights prioritize raw speed.",
        zh: "铁路出行减少了端到端碳排放，而短途航班优先追求纯粹速度。",
      },
    ],
    chinglishFix: {
      bad: "Although the hotel is expensive, but the service is thoughtful.",
      good: "Although the hotel is expensive, the service is thoughtful.",
      reasonZh: "英文里 although 与 but 不能同时出现，保留其中一个即可。",
    },
    questions: [
      {
        id: "gconn-1",
        prompt:
          "___ the tight turnaround, our engineering team kept automated test coverage above ninety percent.",
        zh: "尽管交付时间紧张，我们的工程团队依然把自动化测试覆盖率保持在 90% 以上。",
        options: ["Although", "Despite", "However", "Whereas"],
        answer: 1,
        explainZh: "空格后为名词短语 the tight turnaround（无谓语动词），必须用介词 Despite。",
      },
      {
        id: "gconn-2",
        prompt:
          "Fixed-rate plans protect borrowers from rate spikes, ___ variable loans start slightly cheaper.",
        zh: "固定利率能保护借款人免受利率飙升冲击，而浮动贷款起步稍便宜。",
        options: ["therefore", "despite", "whereas", "unless"],
        answer: 2,
        explainZh: "前后形成鲜明对照比较，用对比连词 whereas。",
      },
      {
        id: "gconn-3",
        prompt:
          "The shipment arrived intact. ___, the accompanying invoice listed the wrong tax number.",
        zh: "货物完好到达。不过，随附发票上的税号开错了。",
        options: ["Because", "Although", "Nevertheless", "Despite"],
        answer: 2,
        explainZh: "两句之间独立成句、逗号隔开表示“尽管如此/不过”，用副词 Nevertheless。",
      },
    ],
  },
  {
    id: "gr-modals-deduction",
    level: "B1",
    titleZh: "情态动词推测与建议：must have / might have / should have",
    corePattern:
      "must have done（极可能） |  can’t have done（不可能） |  should have done（本该做却没做）",
    painPointZh: "容易只把 must 理解成“必须”，导致听不懂对话里的推测或委婉批评。",
    formulaZh: "情态动词 + have done 不表示命令，而是对“过去发生的事情”作推测或事后懊恼。",
    examples: [
      {
        en: "You must have left your umbrella on the subway seat—it is not by the door.",
        zh: "你准是把伞忘在地铁座位上了——门边没有。",
      },
      {
        en: "The vendor should have sent an updated quote before dismantling the pump.",
        zh: "供应商本来应该在拆水泵前先发最新报价单的。",
      },
    ],
    chinglishFix: {
      bad: "I regret I should check the lock before leaving.",
      good: "I should have checked the lock before leaving.",
      reasonZh: "事后懊恼“当时本该做而未做”要用 should have checked。",
    },
    questions: [
      {
        id: "gmod-1",
        prompt:
          "Elena ___ have missed the announcement; she was wearing noise-canceling headphones.",
        zh: "Elena 刚才准是没听见广播，她一直戴着降噪耳机。",
        options: ["must", "can’t", "should", "need"],
        answer: 0,
        explainZh: "结合后半句充足依据做高度肯定推测，用 must have missed。",
      },
      {
        id: "gmod-2",
        prompt: "That charge ___ have been placed in Madrid—my card was locked in my desk safe.",
        zh: "那笔消费不可能是我在马德里刷的——我的卡锁在办公桌保险柜里。",
        options: ["must", "couldn’t", "should", "might"],
        answer: 1,
        explainZh: "否定把握极高的过去推测用 couldn’t / can’t have done。",
      },
      {
        id: "gmod-3",
        prompt: "We ___ have backed up the configuration file before running the migration script.",
        zh: "运行迁移脚本前我们本该先备份配置文件的。",
        options: ["must", "could", "should", "may"],
        answer: 2,
        explainZh: "复盘时指“当时本应该做而没做好”，用 should have backed up。",
      },
    ],
  },
];
