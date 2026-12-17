import { GRAMMAR_LESSONS_1, type GrammarLesson } from "@/lib/grammar-b2-lessons-1";
import { GRAMMAR_LESSONS_2 } from "@/lib/grammar-b2-lessons-2";
export type { GrammarLesson };

export const GRAMMAR_LESSONS_3: GrammarLesson[] = [
  {
    id: "gr-hedge-diplomacy",
    level: "B2",
    titleZh: "职场与投诉软化措辞（Hedging）：强势维权又不冒犯人",
    corePattern: "tend to / appears to / would appreciate it if  |  I am afraid ...",
    painPointZh:
      "直译中文“你必须现在给我改/你们系统很垃圾”在海外真实交涉中容易被抗拒；地道 B2 懂得用“软外衣 + 硬事实”拿结果。",
    formulaZh:
      "用 Could you clarify / Would it be possible to 替代命令句 You must；用 appears to / from what I can see 引出客观事实证据。",
    examples: [
      {
        en: "There appears to be a billing mismatch on the February renewal line.",
        zh: "二月份续费那一栏似乎存在一笔账单核对误差。",
      },
      {
        en: "I would appreciate it if your team could prioritize shipping the replacement filter today.",
        zh: "如果贵团队今天能优先安排寄出替换滤芯，我将非常感谢。",
      },
    ],
    chinglishFix: {
      bad: "I want you immediately give me back my refund.",
      good: "I would appreciate it if you could process a full refund back to my original card.",
      reasonZh:
        'avoid "I want you do..."；礼貌而有分量的请求用 I would appreciate it if you could + 动词原形。',
    },
    questions: [
      {
        id: "ghd-1",
        prompt: "I would appreciate ___ if you could email a stamped confirmation before five.",
        zh: "如果您能在五点前发一封盖章确认函给我，我将不胜感激。",
        options: ["that", "it", "this", "you"],
        answer: 1,
        explainZh: "固定礼貌句型 I would appreciate it if ... 中间必须加形式宾语 it。",
      },
      {
        id: "ghd-2",
        prompt: "From the departure log, the delay ___ to stem from a crew scheduling gap.",
        zh: "从离港记录看，这次延误似乎源于机组排班空档。",
        options: ["appears", "looks like", "wants", "thinks"],
        answer: 0,
        explainZh: "appears to stem from 为客观专业软化表达“看似源于……”。",
      },
      {
        id: "ghd-3",
        prompt: "Would you ___ sharing why the insurance portal closed that claim early?",
        zh: "方便说明一下保险门户为什么提前关闭了那单理赔吗？",
        options: ["please", "mind", "want", "could"],
        answer: 1,
        explainZh: "Would you mind + V-ing 是地道委婉追问结构。",
      },
    ],
  },
  {
    id: "gr-quantifiers-articles",
    level: "B1",
    titleZh: "不可数名词与冠词定冠词：information / advice / equipment / furniture",
    corePattern:
      "a piece of advice / information  |  the（特指双方已知） vs 零冠词（泛指复数/抽象）",
    painPointZh:
      "高频把 advices / informations / equipments 加上 -s，或者说“去医院 / 去上班”误加定冠词。",
    formulaZh:
      "advice / information / luggage / baggage / equipment / feedback / traffic 全为不可数名词：不加 a/an，不加 -s！",
    examples: [
      {
        en: "The compliance specialist gave me two helpful pieces of advice before the hearing.",
        zh: "合规专员在听证会前给了我两条很有用的建议。",
      },
      {
        en: "All oversized luggage must be checked at the special handling counter.",
        zh: "所有超大行李都必须在特殊行李柜台办理托运。",
      },
    ],
    chinglishFix: {
      bad: "Thank you for giving me a useful feedback and three advices.",
      good: "Thank you for giving me useful feedback and three pieces of advice.",
      reasonZh: "feedback 和 advice 均不可数，不能加 a 也不直接加 -s。",
    },
    questions: [
      {
        id: "gqa-1",
        prompt: "How much ___ are we allowed to bring into the cabin without an extra fee?",
        zh: "不用额外付费的话，我们可以带多少手提行李进客舱？",
        options: ["luggages", "baggage", "bags pieces", "suitcases much"],
        answer: 1,
        explainZh: "how much 后面接不可数名词 baggage，而 suitcases 需用 how many。",
      },
      {
        id: "gqa-2",
        prompt:
          "That emergency dentist offered ___ practical advice about post-procedure swelling.",
        zh: "那位急诊牙医针对术后肿胀提供了非常实用的建议。",
        options: ["a", "an", "some", "many"],
        answer: 2,
        explainZh: "advice 不可数，可用 some / a piece of，不能用 a / many。",
      },
      {
        id: "gqa-3",
        prompt: "___ hospital down Oak Street has a 24-hour urgent pharmacy inside.",
        zh: "橡树街尽头那家医院里面设有 24 小时急诊药房。",
        options: ["A", "The", "An", "—"],
        answer: 1,
        explainZh: "有后置地点限定 down Oak Street 特指那一家具体医院，加定冠词 The。",
      },
    ],
  },
  {
    id: "gr-prepositions-precision",
    level: "B1",
    titleZh: "职场与制度高频介词精准搭配：in charge of / responsible for / due to / prior to",
    corePattern:
      "prior to + 名词/动名词  |  subject to + 名词  |  responsible for  |  eligible for",
    painPointZh:
      "英文合同、说明书、租约里大量出现 prior to / subject to / eligible for，看字面容易误解。",
    formulaZh:
      "prior to = before（在……之前）；subject to = 取决于/受……约束；eligible for = 有资格享受。",
    examples: [
      {
        en: "Bookings canceled at least 48 hours prior to arrival remain eligible for a full refund.",
        zh: "至少在入住前 48 小时取消的订单仍享有全额退款资格。",
      },
      {
        en: "Free courier pickup is subject to regional postcode availability.",
        zh: "免费上门取件取决于当地邮编服务覆盖情况。",
      },
    ],
    chinglishFix: {
      bad: "Who is responsible to handle refund tickets this week?",
      good: "Who is responsible for handling refund tickets this week?",
      reasonZh: "responsible 后固定搭配介词 for + 名词 / V-ing，不是 to do。",
    },
    questions: [
      {
        id: "gpre-1",
        prompt: "Any structural modifications to the apartment remain ___ prior written consent.",
        zh: "对公寓所作的任何结构性改动均需事先获得书面同意。",
        options: ["subject to", "responsible for", "despite of", "according with"],
        answer: 0,
        explainZh: "合同常用固定表达 subject to prior written consent（以事先书面许可为准）。",
      },
      {
        id: "gpre-2",
        prompt:
          "Flights delayed over three hours under EU rules may be eligible ___ statutory compensation.",
        zh: "按欧盟规定，延误超三小时的航班可能有权申请法定赔偿。",
        options: ["to", "for", "with", "in"],
        answer: 1,
        explainZh: "be eligible for + 名词权益/补助/退款。",
      },
      {
        id: "gpre-3",
        prompt: "Please notify our clinic ___ any known seafood allergies before imaging begins.",
        zh: "在影像检查开始前，请将任何已知的海鲜过敏情况告知我们诊所。",
        options: ["about with", "of", "for", "at"],
        answer: 1,
        explainZh: "notify somebody of something 为标准正式告知搭配。",
      },
    ],
  },
  {
    id: "gr-tense-consistency",
    level: "B2",
    titleZh: "复合句时态协同与过去将来：讲述经过与复盘不穿帮",
    corePattern: "was doing when did  |  had done before did  |  said ... would ...",
    painPointZh:
      "一口气讲完一件复杂的经历（例如遭遇机场故障或网络诈骗全过程）时，常常前半句过去式、后半句滑回现在式。",
    formulaZh:
      "选定主视角锚点（过去发生的故事统一锚定过去时间轴），更早发生的背景用 had done，正进行中被打断用 was/were V-ing when V-ed。",
    examples: [
      {
        en: "I was boarding the shuttle bus when the app pushed an unexpected gate change.",
        zh: "我正准备登上摆渡车时，手机端突然推送了登机口变更。",
      },
      {
        en: "By the time maintenance arrived, the leak had already soaked two storage boxes.",
        zh: "等维修工赶到时，漏水已经把两个储物箱泡透了。",
      },
    ],
    chinglishFix: {
      bad: "When I got home, I find that the package is wet.",
      good: "When I got home, I found that the package was wet.",
      reasonZh: "整件事发生于过去，主句动词和从句状态须保持过去时态一致（got -> found -> was）。",
    },
    questions: [
      {
        id: "gtc-1",
        prompt:
          "By the time the night auditor logged in, the customer ___ the duplicate fee twice.",
        zh: "等夜班核数员登录系统时，那位顾客已被重复扣款两次了。",
        options: ["was charged", "had been charged", "is charged", "has charged"],
        answer: 1,
        explainZh:
          "By the time + 过去式标志动作已在之前完成且是被扣款，用过去完成被动 had been charged。",
      },
      {
        id: "gtc-2",
        prompt:
          "We ___ the lease terms in the lobby when the broker texted the updated parking fee.",
        zh: "我们正在大堂核对租约条款时，中介发短信说停车费调了。",
        options: ["reviewed", "were reviewing", "had review", "are reviewing"],
        answer: 1,
        explainZh: "正进行中的过去动作被突然打断：were reviewing ... when texted。",
      },
      {
        id: "gtc-3",
        prompt: "The product manager warned that rushing UI QA ___ trigger customer churn.",
        zh: "产品经理警告说如果草率跳过界面质检将会引发用户流失。",
        options: ["will", "would", "shall", "is"],
        answer: 1,
        explainZh: "主句 warned 为过去式，从句表达当时预测“将会”，用过去将来时 would。",
      },
    ],
  },
  {
    id: "gr-word-order-questions",
    level: "B1",
    titleZh: "礼貌嵌入问句语序：Do you know where... / Could you tell me if...",
    corePattern: "Could you tell me + 疑问词 + 主语 + 谓语?（不倒装！）",
    painPointZh:
      "开口向客服或海关问路、查信息时，总忍不住脱口而出 Could you tell me where IS the desk。",
    formulaZh:
      "只要前面加了 Could you tell me / Do you know / I wonder，后面的疑问部分一律恢复正常陈述语序（先主后谓）！",
    examples: [
      {
        en: "Could you let me know how long standard delivery usually takes?",
        zh: "请问您能告知标准快递通常需要几天吗？",
      },
      {
        en: "I am calling to check whether my blood test results have come back.",
        zh: "我打电话来确认一下我的验血报告出来没有。",
      },
    ],
    chinglishFix: {
      bad: "Do you know when does the museum close today?",
      good: "Do you know when the museum closes today?",
      reasonZh:
        "Do you know 已经是疑问外壳，后面的 when 从句不再用助动词 does 倒装，改为陈述语序 closes。",
    },
    questions: [
      {
        id: "gwo-1",
        prompt: "Could you tell me what time ___ tonight?",
        zh: "能告诉我药房今晚几点关门吗？",
        options: [
          "does the pharmacy close",
          "the pharmacy closes",
          "closes the pharmacy",
          "is the pharmacy close",
        ],
        answer: 1,
        explainZh: "嵌入在 Could you tell me 后的宾语从句使用正常陈述语序 the pharmacy closes。",
      },
      {
        id: "gwo-2",
        prompt: "I was wondering ___ to waive the late transfer fee this once.",
        zh: "我想问问这次是否可能免除一次逾期手续费。",
        options: ["is it possible", "if it is possible", "can it possible", "that is it possible"],
        answer: 1,
        explainZh: "I was wondering 后接 if/whether + 陈述语序。",
      },
      {
        id: "gwo-3",
        prompt: "Nobody in reception knew ___ the repair crew would arrive.",
        zh: "前台没人知道维修队究竟什么时间能到。",
        options: ["when did", "at what time did", "when", "what time will"],
        answer: 2,
        explainZh: "直接用疑问词 when + 主语 + would arrive 陈述语序。",
      },
    ],
  },
  {
    id: "gr-b2-clause-reading",
    level: "B2",
    titleZh: "长难句拆解总法：三步剥洋葱法读透 35 词合同与外刊长句",
    corePattern:
      "1. 划掉括号/介词插入语  →  2. 锁定真主语与核心谓语动词  →  3. 还原从句/分词修饰箭头",
    painPointZh:
      "读租赁合同、科普论文或英文新闻时，一句 30–40 个词经常读到末尾忘了前面主语在说什么。",
    formulaZh:
      "遇到双逗号之间（—, ... ,—）或长串介词短语（in accordance with / on behalf of）先整块括起跳过；只抓谁做了什么（S-V-O），再把条件与让步挂回主干。",
    examples: [
      {
        en: "Tenants who report pipe leaks promptly—even on public holidays—will not be held liable for secondary floor damage.",
        zh: "及时上报管道漏水的租客（即便在节假日），无需对二次地板受损承担赔偿责任。",
      },
      {
        en: "Designed originally for emergency rooms, portable triage cards now streamline multilingual clinic check-ins.",
        zh: "这套原本为急诊室设计的便携分诊卡，如今让多语言门诊挂号更加顺畅。",
      },
    ],
    chinglishFix: {
      bad: "The rule makes people who want return items within seven days must keep tags.",
      good: "Under the policy, customers returning items within seven days must keep the original tags attached.",
      reasonZh:
        "避免两个谓语动词硬顶（makes ... must keep），用 Under + 名词作条件背景，主句只保留唯一谓语 must keep。",
    },
    questions: [
      {
        id: "gbr-1",
        prompt:
          'Identify the core verb of: "Applicants submitting incomplete bank records after Friday will lose priority processing."',
        zh: "找出该长句的核心谓语动词：",
        options: ["submitting", "incomplete", "will lose", "processing"],
        answer: 2,
        explainZh:
          "submitting ... after Friday 是修饰 Applicants 的现在分词定语，真正的核心谓语是 will lose。",
      },
      {
        id: "gbr-2",
        prompt:
          'In "Approved by the board, the grant funds rural clinics," who approves the grant?',
        zh: "在这句话里，资助拨款是谁批准的？",
        options: ["the rural clinics", "the board", "the patients", "nobody"],
        answer: 1,
        explainZh:
          "过去分词被动结构 Approved by the board 表明动作发出者是 by 后面的 the board（董事会）。",
      },
      {
        id: "gbr-3",
        prompt:
          'Read carefully: "Unlike earlier batteries, which degraded rapidly in winter, solid-state cells retain charge below zero." Which retains charge?',
        zh: "哪一种电池能在零下保持电量？",
        options: ["earlier batteries", "winter sensors", "solid-state cells", "both models"],
        answer: 2,
        explainZh:
          "Unlike ... in winter 整段为对比让步，逗号后的真正主语是 solid-state cells（固态电芯）。",
      },
    ],
  },
];

export const ALL_GRAMMAR_LESSONS: GrammarLesson[] = [
  ...GRAMMAR_LESSONS_1,
  ...GRAMMAR_LESSONS_2,
  ...GRAMMAR_LESSONS_3,
];
