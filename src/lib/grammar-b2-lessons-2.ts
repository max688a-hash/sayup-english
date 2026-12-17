import type { GrammarLesson } from "@/lib/grammar-b2-lessons-1";

export const GRAMMAR_LESSONS_2: GrammarLesson[] = [
  {
    id: "gr-noun-clauses",
    level: "B2",
    titleZh: "名词性从句与 it 形式主语：精准汇报事实与关键焦点",
    corePattern:
      "What matters most is that ...  |  It is worth noting that ...  |  whether ... or not",
    painPointZh: "中文常直接说“最重要的是钱不够”或把 what 和 that 混用。",
    formulaZh:
      "what = “……的事物/内容”（在从句中充当成分）；that 仅作引导词（在名词性从句中不充当成分，主语从句句首不可省略）。",
    examples: [
      {
        en: "What matters most during an audit is preserving original server logs.",
        zh: "审计期间最重要的是完整保留原始服务器日志。",
      },
      {
        en: "It remains uncertain whether the revised budget will cover regional travel.",
        zh: "修订后的预算能否涵盖区域差旅目前仍不确定。",
      },
    ],
    chinglishFix: {
      bad: "We concerned about that the flight might delay.",
      good: "We are concerned that the flight might be delayed.",
      reasonZh: "concerned about 后一般接名词，不直接接 that 从句；直接用形容词 + that 从句即可。",
    },
    questions: [
      {
        id: "gnoun-1",
        prompt:
          "___ surprised our analytics lead was how quickly mobile users adopted offline audio.",
        zh: "让数据分析负责人惊讶的是移动端用户启用离线音频的速度竟如此之快。",
        options: ["That", "What", "Which", "It"],
        answer: 1,
        explainZh: "从句缺主语（“让……惊讶的东西”），必须用兼具先行词与引导功能的 What。",
      },
      {
        id: "gnoun-2",
        prompt: "Please clarify in writing ___ the warranty covers accidental screen cracks.",
        zh: "请书面说明质保条款是否涵盖意外屏幕碎裂。",
        options: ["that", "whether", "what", "which"],
        answer: 1,
        explainZh: "表达“是否……”的不确定核实，用 whether（or not）。",
      },
      {
        id: "gnoun-3",
        prompt:
          "It is crucial ___ every allergy appears on the triage form before medication is prescribed.",
        zh: "在开药前把所有过敏史都填上分诊表至关重要。",
        options: ["what", "which", "that", "whether"],
        answer: 2,
        explainZh: "It is crucial that ... 为固定形式主语结构，从句成分完整用 that 引导。",
      },
    ],
  },
  {
    id: "gr-inversion-emphasis",
    level: "B2",
    titleZh: "否定词前移倒装与强调句：看懂社论与正式邮件语气重心",
    corePattern:
      "Not only did ... but also  |  Seldom have we seen ...  |  Only after ... did we realize",
    painPointZh:
      "阅读 B2 社论或商务通告时，一看到句首 Not only did / Never had 就容易卡壳误判疑问句。",
    formulaZh:
      "当否定副词或 Only + 状语放在句首强调时，主句采用部分倒装（助动词提前到主语前，这不是问句！）。",
    examples: [
      {
        en: "Not only did the overhaul reduce latency, but it also cut cloud bills by a third.",
        zh: "这次改造不仅降低了延迟，还把云账单削减了三分之一。",
      },
      {
        en: "Only after comparing three contracts did we notice the automatic renewal trap.",
        zh: "直到比对过三份合同，我们才发现其中的自动续约陷阱。",
      },
    ],
    chinglishFix: {
      bad: "Not only I learned grammar, I also improved my pronunciation.",
      good: "Not only did I improve my grammar, but I also polished my pronunciation.",
      reasonZh: "Not only 位于句首时，前半句要部分倒装：did I improve，且前后两半保持平衡。",
    },
    questions: [
      {
        id: "ginv-1",
        prompt: "Never before ___ such consistent sleep quality in a mid-size wearable sensor.",
        zh: "我们从未在中型可穿戴传感器上见过如此稳定的睡眠监测精度。",
        options: ["we have observed", "have we observed", "observed we", "did we observed"],
        answer: 1,
        explainZh: "否定词 Never before 置于句首，助动词 have 提前构成部分倒装 have we observed。",
      },
      {
        id: "ginv-2",
        prompt: "Only when both managers signed off ___ the vendor release the final payment.",
        zh: "只有当两位经理都签字同意后，供应商才得以获批尾款。",
        options: ["did", "was", "has", "had"],
        answer: 0,
        explainZh:
          "Only + 时间状语从句置于句首，主句谓语动词 release 为原形且发生于过去，助动词用 did。",
      },
      {
        id: "ginv-3",
        prompt:
          "Little ___ that our small neighborhood complaint would spark a citywide noise review.",
        zh: "居民们当时丝毫没料到，一桩小小的社区投诉竟会推动全市噪音整顿。",
        options: ["residents knew", "did residents know", "knew residents", "were residents know"],
        answer: 1,
        explainZh: "否定意义的 Little 放句首需倒装：did residents know。",
      },
    ],
  },
  {
    id: "gr-gerund-infinitive",
    level: "B1",
    titleZh: "动名词 (V-ing) 与不定式 (to do) 固定搭配及语义反转",
    corePattern: "avoid / enjoy / suggest + V-ing  vs  decide / afford / agree + to do",
    painPointZh:
      "高频失分点：suggest/consider 后误接 to do；stop/remember/try 后接 V-ing 与 to do 意思完全不同。",
    formulaZh:
      "习惯/已完成动作偏 V-ing（remember locking = 记得锁过了）；未发生/目的任务偏 to do（remember to lock = 记得别忘去锁）。",
    examples: [
      {
        en: "Please remember to attach your boarding pass before submitting the claim.",
        zh: "提交理赔前请记得附上登机牌。（提醒去做）",
      },
      {
        en: "Our team recommends delaying the public rollout until battery tests finish.",
        zh: "我们团队建议把公开发布推迟到电池测试结束之后。（recommend + V-ing）",
      },
    ],
    chinglishFix: {
      bad: "He suggested me to take the earlier train.",
      good: "He suggested taking the earlier train. / He advised me to take the earlier train.",
      reasonZh:
        "suggest 没有 suggest somebody to do 的用法，只能用 suggest doing 或 suggest that sb (should) do。",
    },
    questions: [
      {
        id: "ggi-1",
        prompt:
          "To prevent chargebacks, the compliance lead suggested ___ two-factor login for high transfers.",
        zh: "为防范拒付风险，合规负责人建议对大额转账开启双重登录验证。",
        options: ["to require", "requiring", "require", "us to require"],
        answer: 1,
        explainZh: "suggest 后直接跟动词时必须使用动名词 requiring。",
      },
      {
        id: "ggi-2",
        prompt: "I clearly remember ___ the landlord the key checklist before locking the mailbox.",
        zh: "我清清楚楚记得在锁信箱前已经把钥匙清单发给房东了。",
        options: ["to send", "sending", "send", "sent"],
        answer: 1,
        explainZh: "remember doing 表示“记得曾经做过某事”。",
      },
      {
        id: "ggi-3",
        prompt: "She stopped by the pharmacy on her way home ___ her monthly prescription.",
        zh: "她在回家路上顺道停在药房，去取月度处方药。",
        options: ["picking up", "to pick up", "picked up", "pick up"],
        answer: 1,
        explainZh: "stop to do 表停下来去做另一件事（顺路停下去取药），作目的状语。",
      },
    ],
  },
  {
    id: "gr-reported-speech",
    level: "B1",
    titleZh: "间接引语与转述动词：在会议和维权时准确转达别人原话",
    corePattern: "He asked whether ...  |  She noted that ... had ...  |  promised to do",
    painPointZh: "转述问句时忘记恢复陈述语序（错写成 asked where did he go），或者忽略时间后移。",
    formulaZh:
      "转述疑问句一律改为“陈述语序”（主语在前、动词在后）；常见转述动词 clarify / confirm / guarantee 让口语和邮件更有 B2 质感。",
    examples: [
      {
        en: "The gate agent confirmed that our checked bags had already been loaded.",
        zh: "登机口地勤确认我们的托运行李已经装机。",
      },
      {
        en: "Could you tell me where the overnight baggage claim desk is located?",
        zh: "请问过夜行李提取柜台在哪里？",
      },
    ],
    chinglishFix: {
      bad: "She asked me what time did the lab close.",
      good: "She asked me what time the lab closed.",
      reasonZh: "宾语从句 / 间接问句要使用陈述语序，不保留助动词 did 倒装。",
    },
    questions: [
      {
        id: "grep-1",
        prompt: "The customs officer asked me how long ___ staying in Zurich.",
        zh: "海关官员问我打算在苏黎世停留多久。",
        options: ["would I be", "I would be", "will I be", "am I"],
        answer: 1,
        explainZh: "间接引语问句使用陈述语序 I would be，且主句过去式 asked 搭配过去将来时。",
      },
      {
        id: "grep-2",
        prompt: "The technician promised ___ the faulty router before six o’clock.",
        zh: "技术员承诺会在六点前更换那台故障路由器。",
        options: ["replacing", "to replace", "replaced", "replace"],
        answer: 1,
        explainZh: "promise to do 固定不定式搭配。",
      },
      {
        id: "grep-3",
        prompt: "Nobody noticed whether the automatic backup ___ the night before.",
        zh: "没人留意前一晚自动备份到底有没有跑完。",
        options: ["finished", "had finished", "finishes", "will finish"],
        answer: 1,
        explainZh:
          "the night before 发生在 noticed 之前（过去的过去），用过去完成时 had finished。",
      },
    ],
  },
  {
    id: "gr-comparison-proportion",
    level: "B1",
    titleZh: "比较级陷阱与双比较级：the more..., the better...",
    corePattern:
      "the + 比较级 ..., the + 比较级 ...  |  far / much / slightly + 比较级  |  twice as ... as",
    painPointZh: "常用 very 修饰比较级（错写成 very cheaper），或用 more bigger 重复叠加。",
    formulaZh:
      "修饰比较级程度用 much / far / considerably / slightly，绝不用 very；倍数表达用 twice as high as。",
    examples: [
      {
        en: "The earlier we document pre-existing scratches, the fewer disputes we face at return.",
        zh: "越早把取车原有划痕拍清楚，还车时扯皮就越少。",
      },
      {
        en: "Direct rail routes turned out considerably faster than connecting shuttle flights.",
        zh: "直达铁路线结果比经停接驳航班快得多。",
      },
    ],
    chinglishFix: {
      bad: "The renovated office is very quieter than the old hallway.",
      good: "The renovated office is much quieter than the old hallway.",
      reasonZh: "修饰比较级 quieter 要用 much / far，不能用原级修饰词 very。",
    },
    questions: [
      {
        id: "gcmp-1",
        prompt:
          "Automated billing errors are ___ easier to resolve when you attach timestamped screenshots.",
        zh: "附上带时间戳截图后，自动扣款错误解决起来容易得多。",
        options: ["very", "so", "far", "too"],
        answer: 2,
        explainZh: "far / much 可修饰比较级 easier，表示“容易得多”。",
      },
      {
        id: "gcmp-2",
        prompt:
          "The ___ a neighborhood street grows at night, the more neighbors value clear quiet hours.",
        zh: "街道夜间越吵，居民们就越看重明确的夜间安静约定。",
        options: ["noisy", "noisier", "noisiest", "more noisy"],
        answer: 1,
        explainZh:
          "双音节以辅音+y结尾的 noisy 比较级为 noisier，构成 the noisier ..., the more ...。",
      },
      {
        id: "gcmp-3",
        prompt: "This battery holds nearly twice as ___ charge as our previous model.",
        zh: "这块电池的储电量几乎是我们上一代型号的两倍。",
        options: ["many", "much", "more", "most"],
        answer: 1,
        explainZh: "twice as + 原级 + as，且 charge（电量）为不可数名词，用 much。",
      },
    ],
  },
  {
    id: "gr-cleft-it-emphasis",
    level: "B2",
    titleZh: "强调句 It is ... that ... 与时间介词辨析",
    corePattern: "It is / was + 被强调部分 + that / who ...  |  within vs by vs until",
    painPointZh: "容易混淆 by Friday（最晚周五前完成）和 until Friday（动作一直持续到周五结束）。",
    formulaZh:
      "瞬间完成截止用 by（by noon）；持续状态用 until（stay open until nine）；去掉 It is...that 若句子仍完整成立就是强调句。",
    examples: [
      {
        en: "It was the unencrypted backup—not the mobile app—that triggered the security alert.",
        zh: "触发安全警报的正是那份未加密备份，而不是手机客户端。",
      },
      {
        en: "Please hold the conference line until our Singapore partners join.",
        zh: "请在新加坡同事接入前保留会议通话。（持续到某时刻）",
      },
    ],
    chinglishFix: {
      bad: "You must send the tax form until this Friday.",
      good: "You must send the tax form by this Friday.",
      reasonZh: "send 是瞬间交单动作，表示“最晚不迟于周五”要用 by，不能用 until。",
    },
    questions: [
      {
        id: "gcle-1",
        prompt:
          "All travel expense claims must be uploaded ___ five p.m. on the last business day.",
        zh: "所有差旅报销单必须在本月最后一个工作日下午五点前上传。",
        options: ["until", "since", "by", "during"],
        answer: 2,
        explainZh: "uploaded 是截止完成型动词，表示“最晚不迟于……前”用 by。",
      },
      {
        id: "gcle-2",
        prompt:
          "It was Hannah’s calm written summary ___ convinced the insurance adjuster to reopen the file.",
        zh: "正是 Hannah 冷静详尽的书面陈述说服了保险理赔员重启案件。",
        options: ["what", "that", "whom", "where"],
        answer: 1,
        explainZh: "It was + 物/事主语 + that ... 构成标准强调句。",
      },
      {
        id: "gcle-3",
        prompt:
          "The clinic pharmacy stays open ___ eight o’clock on weeknights for urgent pickups.",
        zh: "工作日晚上诊所药房会一直营业到八点，方便紧急取药。",
        options: ["by", "until", "within", "for"],
        answer: 1,
        explainZh: "stays open 是延续性状态，“一直持续营业到某时刻”用 until。",
      },
    ],
  },
  {
    id: "gr-subject-verb-agreement",
    level: "B1",
    titleZh: "主谓一致盲区：长定语干扰与 the number of vs a number of",
    corePattern:
      "A + of B + 谓语看 A  |  the number of + 复数名 + 单数谓语  |  every / each + 单数谓语",
    painPointZh:
      "当主语和动词隔了介词短语或定语从句时，很容易被紧邻动词前的复数名词误导选错单复数。",
    formulaZh:
      "先划掉 of / with / as well as 后面的修饰成分找真主语！the number of 中心词是 number（单数）；a number of 等同 many（复数）。",
    examples: [
      {
        en: "The frequency of late-night delays has dropped sharply since May.",
        zh: "自五月以来，深夜延误的发生频率已经大幅下降。",
      },
      {
        en: "A growing number of commuters now load digital transit passes.",
        zh: "越来越多的通勤族现在改用电子乘车卡。",
      },
    ],
    chinglishFix: {
      bad: "The price of hotel rooms near the terminal are rising every weekend.",
      good: "The price of hotel rooms near the terminal is rising every weekend.",
      reasonZh: "真正主语是单数 The price，而不是靠近动词的复数 rooms/terminal。",
    },
    questions: [
      {
        id: "gsva-1",
        prompt:
          "A full batch of stamped receipts, along with your ID copy, ___ required for verification.",
        zh: "核验需要全套盖章收据以及您的证件复印件。",
        options: ["is", "are", "were have", "be"],
        answer: 0,
        explainZh:
          "along with ... 为插入伴随成分不影响主语单复数，真正主语是单数 A full batch，故用 is。",
      },
      {
        id: "gsva-2",
        prompt: "The number of contactless card claims ___ steadily this year.",
        zh: "今年非接银行卡理赔申请的数量一直在稳步增长。",
        options: ["have risen", "has risen", "are rising", "were rising"],
        answer: 1,
        explainZh: "The number of ... 意为“……的总数”，中心词单数，搭配 has risen。",
      },
      {
        id: "gsva-3",
        prompt:
          "Neither the branch manager nor the regional supervisors ___ received that policy update yet.",
        zh: "无论是网点经理还是区域主管，目前都还没收到那份新规通知。",
        options: ["has", "have", "is", "was"],
        answer: 1,
        explainZh:
          "Neither A nor B 作主语采用“就近原则”，紧邻动词的是复数 supervisors，故用 have。",
      },
    ],
  },
];
