export type NaturalTurn = {
  speaker: "M" | "F";
  name: string;
  en: string;
  zh: string;
};

export type NaturalListeningItem = {
  id: string;
  title: string;
  titleZh: string;
  topicZh: string;
  level: "B1" | "B2";
  turns: NaturalTurn[];
  keyPhrases: { en: string; zh: string }[];
  questions: {
    id: string;
    prompt: string;
    promptZh: string;
    options: [string, string, string];
    answer: number;
    explainZh: string;
  }[];
};

export const LISTENING_B2_NATURAL_1: NaturalListeningItem[] = [
  {
    id: "nat-b2-flight-rebook",
    title: "Negotiating a Rebooked Flight at Midnight",
    titleZh: "深夜值机柜台协商航班改签与食宿",
    topicZh: "机场跨城出行",
    level: "B2",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Good evening. The board says our flight to Zurich is delayed again. I may miss my train in Basel.",
        zh: "晚上好。屏幕显示我们飞苏黎世的航班再次延误，我可能赶不上巴塞尔的火车。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "I am sorry. A crew scheduling problem caused this delay, and your current connection looks uncertain.",
        zh: "很抱歉。此次延误是机组排班问题造成的，您目前的换乘可能赶不上。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Is there another flight that would get me there tomorrow morning? I have a meeting at noon.",
        zh: "有没有明天早上能到的其他航班？我中午有个会议。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "There is a nonstop at seven. I can check whether a seat is available and whether a change fee applies.",
        zh: "早上七点有一班直飞。我可以查一下有没有座位，以及是否需要改签费。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Thank you. Since I may need to stay overnight, could you also check what assistance your policy offers?",
        zh: "谢谢。因为我可能需要过夜，您能否也查查航司政策提供什么帮助？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "For this booking, I can offer a hotel voucher and a meal allowance. The voucher includes a shuttle from Door 4.",
        zh: "根据这张订单的情况，我可以提供酒店券和餐饮补助。酒店券包含从四号门出发的接驳车。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "That helps. Could you tell me how often the shuttle runs and whether breakfast is included?",
        zh: "这很有帮助。接驳车多久一班，早餐包含在内吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "It runs every twenty minutes. The voucher does not mention breakfast, so please ask the hotel before ordering.",
        zh: "每二十分钟一班。凭证没有提到早餐，请在点餐前向酒店确认。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "What happens to my checked suitcase? I need to know whether to collect it tonight.",
        zh: "我的托运行李怎么办？我需要知道今晚是否要取出来。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "I have checked: it will be transferred to the new flight. Please confirm the bag tag at the boarding desk.",
        zh: "我查过了：行李会转到新航班。请在登机柜台确认行李牌号。",
      },
    ],
    keyPhrases: [
      { en: "check whether a change fee applies", zh: "确认是否收取改签费" },
      { en: "confirm the bag tag", zh: "核对行李牌号" },
    ],
    questions: [
      {
        id: "nfr-1",
        prompt: "Why does Andrew ask about an alternative flight?",
        promptZh: "Andrew 为什么询问其他航班？",
        options: [
          "He wants to avoid a missed connection before a meeting",
          "He wants to travel to a different city",
          "His luggage has been lost",
        ],
        answer: 0,
        explainZh: "他可能赶不上换乘，而且中午有会议。",
      },
      {
        id: "nfr-2",
        prompt: "Which detail is still uncertain after Emma checks the voucher?",
        promptZh: "Emma 查看凭证后，哪个细节仍不确定？",
        options: [
          "The shuttle pickup door",
          "Whether breakfast is included",
          "Whether a hotel voucher is offered",
        ],
        answer: 1,
        explainZh: "凭证没有说明是否包含早餐，需要询问酒店。",
      },
      {
        id: "nfr-3",
        prompt: "What should Andrew do about his checked bag?",
        promptZh: "Andrew 应如何处理托运行李？",
        options: [
          "Collect it immediately",
          "Buy a new suitcase",
          "Confirm its tag at the boarding desk",
        ],
        answer: 2,
        explainZh: "客服说行李会转运，登机时核对行李牌。",
      },
    ],
  },
  {
    id: "nat-b2-lease-walkthrough",
    title: "Pre-Move-Out Inspection with the Property Manager",
    titleZh: "退租前核对房屋情况与押金",
    topicZh: "海外租房交接",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Thanks for meeting me. I noticed faint marks near the window and a little grease on the kitchen filter.",
        zh: "谢谢你来现场。我注意到窗边有浅痕，厨房滤网上还有一点油污。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I have photos from when I moved in. Could we compare the marks with the original checklist?",
        zh: "我有入住时的照片。我们能把这些痕迹与原始验房清单比较一下吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Certainly. The checklist shows similar marks near the window, though we should check the dates carefully.",
        zh: "当然。清单显示窗边有类似痕迹，不过我们应该仔细核对日期。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I understand. I also cleaned the filter twice, but I could not remove the last ring of grease.",
        zh: "我明白。我也清洗了滤网两次，但最后一圈油污没能去掉。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "We could ask a cleaner for an estimate before deciding whether any charge is justified.",
        zh: "我们可以先请清洁人员估价，再决定是否有理由扣费。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Would you send me an itemized estimate and explain how it relates to our lease?",
        zh: "你能把逐项估价发给我，并说明它与我们的租约有什么关系吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Yes. The lease and applicable local rules determine how wear and deductions are assessed; I will review both.",
        zh: "可以。租约和适用的当地规定决定如何评估正常损耗及扣款；我会把两者都核实一下。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "That seems fair. Please do not treat the small holes as damage without considering the evidence.",
        zh: "这样比较公平。请在考虑证据前，不要直接把小孔认定为损坏。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Agreed. I will document the condition and send you the proposed breakdown before any deduction.",
        zh: "同意。我会记录房屋状况，并在扣款前把拟议明细发给你。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Thank you. Once we have reviewed it, please confirm the remaining deposit and the return date in writing.",
        zh: "谢谢。等我们核对完，请以书面形式确认剩余押金和返还日期。",
      },
    ],
    keyPhrases: [
      { en: "itemized estimate", zh: "逐项估价" },
      { en: "ordinary wear and tear", zh: "正常居住损耗" },
    ],
    questions: [
      {
        id: "nlw-1",
        prompt: "What evidence does Andrew offer about the window marks?",
        promptZh: "Andrew 就窗边痕迹提供了什么证据？",
        options: [
          "A cleaner’s invoice",
          "His move-in photos and checklist",
          "A new lease from another apartment",
        ],
        answer: 1,
        explainZh: "他提出比较入住照片与验房清单。",
      },
      {
        id: "nlw-2",
        prompt: "What will Emma do before deciding on a cleaning charge?",
        promptZh: "决定清洁扣款之前 Emma 会做什么？",
        options: [
          "Ask for an estimate and review the lease",
          "Deduct the entire deposit immediately",
          "Replace the kitchen floor",
        ],
        answer: 0,
        explainZh: "她提出先估价并核对租约与适用规定。",
      },
      {
        id: "nlw-3",
        prompt: "Why is the treatment of small holes not settled immediately?",
        promptZh: "为什么小孔是否扣款没有马上确定？",
        options: [
          "Andrew has already paid for them",
          "The filter is new",
          "The evidence, lease and local rules still need review",
        ],
        answer: 2,
        explainZh: "证据、租约和当地规定都需要进一步核实。",
      },
    ],
  },
  {
    id: "nat-b2-clinic-pharmacy",
    title: "Discussing a Prescription After an Allergy Alert",
    titleZh: "过敏提示后的处方核对",
    topicZh: "海外看病取药",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Before dispensing this prescription, our record shows a reaction to amoxicillin. Could you tell me what happened?",
        zh: "配发这张处方前，我看到记录显示你对阿莫西林有过反应。能描述一下当时的情况吗？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I developed hives and some lip swelling about two hours after taking it. My doctor recorded the reaction.",
        zh: "服药约两小时后我起了荨麻疹，嘴唇也有些肿。医生记录了这次反应。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Thank you for explaining. I will make sure the prescriber knows those details before we proceed.",
        zh: "谢谢你说明。在继续之前，我会确保开药医生了解这些细节。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "The doctor mentioned a different antibiotic. Does that mean there is no chance of another reaction?",
        zh: "医生提到了一种不同的抗生素。这是否意味着绝对不会再过敏？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "No medicine is entirely risk-free. I will check that this prescription is appropriate for you and discuss possible reactions.",
        zh: "没有哪种药完全没有风险。我会核对这张处方是否适合你，并说明可能出现的反应。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Could you also explain how I should take it and what to do if I experience a side effect?",
        zh: "你也能解释一下我应该怎么服用，以及出现副作用时该怎么办吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Please follow your prescription and the label. Contact the prescriber or pharmacist if you have concerns or side effects.",
        zh: "请遵循你的处方和药品标签。如果有疑问或出现副作用，请联系开药医生或药师。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "What if I have trouble breathing or my lips swell again?",
        zh: "如果我呼吸困难或嘴唇再次肿胀怎么办？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Those can be signs of a serious reaction. Seek emergency medical help immediately rather than waiting for a routine appointment.",
        zh: "那可能是严重反应的迹象。应立即寻求急救医疗帮助，不要等普通门诊预约。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I understand. I will keep a written record of the allergy and ask before taking any new medicine.",
        zh: "明白。我会保留过敏情况的书面记录，并在使用任何新药之前询问。",
      },
    ],
    keyPhrases: [
      { en: "documented reaction", zh: "有记录的不良反应" },
      { en: "prescriber", zh: "开药医生或其他处方者" },
    ],
    questions: [
      {
        id: "ncp-1",
        prompt: "Why does Emma want to contact the prescriber?",
        promptZh: "Emma 为什么要联系开药医生？",
        options: [
          "To make sure the allergy details are considered",
          "To change the patient’s appointment time",
          "To confirm the patient has no medical history",
        ],
        answer: 0,
        explainZh: "她要确保开药者了解荨麻疹和嘴唇肿胀等反应。",
      },
      {
        id: "ncp-2",
        prompt: "What does Emma say about the new medicine?",
        promptZh: "Emma 对新药说了什么？",
        options: [
          "It is guaranteed to be completely safe",
          "It requires no further checks",
          "No medicine is entirely risk-free",
        ],
        answer: 2,
        explainZh: "药师指出没有药物完全没有风险，会进一步核对处方。",
      },
      {
        id: "ncp-3",
        prompt: "What should Andrew do if he has trouble breathing?",
        promptZh: "Andrew 如果呼吸困难，应该怎么办？",
        options: [
          "Wait for a routine appointment",
          "Seek emergency medical help immediately",
          "Continue silently and ask next week",
        ],
        answer: 1,
        explainZh: "呼吸困难可能是严重反应，需立即寻求急救帮助。",
      },
    ],
  },
  {
    id: "nat-b2-bank-freeze",
    title: "Handling Overseas Card Alerts and a Dispute",
    titleZh: "银行卡异常交易与争议申请",
    topicZh: "银行金融维权",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Fraud support. I see two unfamiliar charges in Lisbon. Did you authorize either transaction?",
        zh: "反欺诈客服。系统显示里斯本有两笔可疑交易。您授权过其中任何一笔吗？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "No. I am in Toronto, and my physical card is still with me. I did not authorize those purchases.",
        zh: "没有。我在多伦多，实体卡还在身边。我没有授权这些消费。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Thank you. A card can still be misused remotely, so I will help you block it and open a dispute.",
        zh: "谢谢。卡片仍可能被远程盗用，我会协助您冻结卡片并提交争议。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Will blocking the card automatically stop every recurring payment linked to it?",
        zh: "冻结卡片会自动停止所有关联的周期性付款吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Not necessarily. Please review your subscriptions with us and contact merchants where needed.",
        zh: "不一定。请和我们核查订阅项目，并在需要时联系商家。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I also have rent due on Friday. Is temporary credit available while the investigation is underway?",
        zh: "我周五还要交房租。调查期间可以申请临时入账吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "I can submit your request, but eligibility and timing depend on the account, the investigation and applicable rules.",
        zh: "我可以提交申请，但是否符合条件以及何时入账取决于账户、调查和适用规定。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Could you send me the case number and explain which documents you need?",
        zh: "能把案件编号发给我，并说明需要哪些材料吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Yes. I will send a secure message with the case number, next steps and an estimated review date.",
        zh: "可以。我会通过安全消息发送案件编号、后续步骤和预计审核日期。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Thank you. I will check my statements and contact you if I find any other transactions I do not recognize.",
        zh: "谢谢。我会检查账单，若发现其他不认识的交易再联系你们。",
      },
    ],
    keyPhrases: [
      { en: "open a dispute", zh: "提交交易争议" },
      { en: "temporary credit", zh: "临时入账" },
    ],
    questions: [
      {
        id: "nbf-1",
        prompt: "Why can Andrew dispute the charges even though he has the card?",
        promptZh: "Andrew 持有实体卡，为什么仍可以对交易提出争议？",
        options: [
          "Remote misuse can still occur",
          "A physical card prevents all fraud",
          "Every foreign charge is automatically a mistake",
        ],
        answer: 0,
        explainZh: "实体卡在身边不排除远程盗用。",
      },
      {
        id: "nbf-2",
        prompt: "What does Emma say about recurring payments?",
        promptZh: "Emma 对周期性付款说了什么？",
        options: [
          "All are guaranteed to stop",
          "They always continue unchanged",
          "Some may need to be reviewed with the bank or merchant",
        ],
        answer: 2,
        explainZh: "冻结卡片不一定停止所有周期性付款，应进一步核查。",
      },
      {
        id: "nbf-3",
        prompt: "Is temporary credit guaranteed by Friday?",
        promptZh: "周五之前临时入账是否有保证？",
        options: [
          "Yes, in every case",
          "No; eligibility and timing depend on the circumstances",
          "Yes, because the physical card is present",
        ],
        answer: 1,
        explainZh: "是否能临时入账以及时间均取决于具体情况和适用规则。",
      },
    ],
  },
  {
    id: "nat-b2-team-sprint",
    title: "Prioritizing Stability Over Last-Minute Features",
    titleZh: "产品与研发评审会：守住上线稳定红线",
    topicZh: "职场方案取舍",
    level: "B2",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Sales just asked whether we can slip two unreviewed PDF tax layouts into Friday’s mobile build ahead of Monday’s client demo.",
        zh: "销售部刚问周五大客户端包里能不能塞进两套还没评审的 PDF 税务导出模版，好赶周一客户演示。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Remember Tuesday’s incident—rushing untested templates straight past schema checks cost us two hours of broken checkout logs.",
        zh: "想想周二那次事故——把没跑契约测试的模板强塞进去，害我们结账链路中断了两小时。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "True, though flatly refusing sales might put Q4 renewal talks under awkward pressure.",
        zh: "话是这么说，但生硬拒绝销售团队可能会让四季度续约谈判很难看。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "What if we frame a clean compromise: ship CSV export with full automated tests this Friday, and lock the two PDF designs into Tuesday’s sprint once billing telemetry stays green?",
        zh: "不如这么折中：这周五交付通过全套自动化测试的 CSV 导出，只要计费监控全绿，周二迭代紧接着上那两张 PDF？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "That protects reliability while giving the client something tangible Friday afternoon. I will align with sales before three.",
        zh: "既保住系统稳定性，又让客户周五下午就能看到实质成果。我三点前去和销售对齐。",
      },
    ],
    keyPhrases: [
      { en: "frame a clean compromise", zh: "提出体面清晰的折中方案" },
      { en: "billing telemetry stays green", zh: "计费监控指标维持正常" },
    ],
    questions: [
      {
        id: "nts-1",
        prompt: "What trade-off satisfies both client schedule and app reliability?",
        promptZh: "什么折中方案同时保住稳定和客户进展？",
        options: [
          "Deliver tested CSV Friday and move custom PDFs to Tuesday",
          "Cancel automated tests",
          "Skip Monday’s client call",
        ],
        answer: 0,
        explainZh: "周五发已测好的 CSV，周二监控稳定后发 PDF。",
      },
      {
        id: "nts-2",
        prompt: "Why did Emma push back against adding Friday PDF templates?",
        promptZh: "Emma 为何坚决不建议周五仓促加上 PDF 模版？",
        options: [
          "Bypassing schema checks previously broke checkout",
          "Printers ran out of ink",
          "CSV is outdated",
        ],
        answer: 0,
        explainZh: "避免重演跳过契约测试导致结账故障。",
      },
    ],
  },
  {
    id: "nat-b2-news-transit",
    title: "Radio Debate: Night Bus Reliability vs Smart Kiosks",
    titleZh: "广播时政对谈：夜班公交准点率 vs 街头触屏站牌",
    topicZh: "城市公共政策",
    level: "B2",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Welcome back to Metro Focus. Emma, council spent four million upgrading glowing route kiosks, yet night-shift workers say buses still bunch unpredictably.",
        zh: "欢迎回到城市焦点。Emma，议会花了四百万升级发光路线屏，可夜班工人反映车还是扎堆误点。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Exactly. Sleek glass screens look impressive in press photos, whereas cleaners and nurses waiting at midnight simply need buses every fifteen minutes.",
        zh: "说得太对了。炫酷玻璃屏拍新闻照片很好看，可午夜等车的保洁和护士需要的只是稳稳当当每十五分钟来一班车。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Supporters argue live countdown data lowers waiting stress because riders know whether a coach is eight minutes out.",
        zh: "支持者反驳说实时倒计时牌能减轻候车焦虑，乘客知道车还有八分钟到。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Data helps only when coaches actually leave the depot on time. Dedicated peak curb lanes and realistic driver turnarounds cost less and solve the real delay.",
        zh: "数据只在车辆真按点从场站开出时才有用。画专用路边公交道、给司机留足合理折返时间既省钱又能治本。",
      },
    ],
    keyPhrases: [
      { en: "buses bunch unpredictably", zh: "公交车毫无规律扎堆误点" },
      { en: "solve the real bottleneck", zh: "解决真正的瓶颈问题" },
    ],
    questions: [
      {
        id: "nnt-1",
        prompt: "According to Emma, what fixes night commuter reliability best?",
        promptZh: "在 Emma 看来什么举措最能真正改善夜班公交准点？",
        options: [
          "Dedicated curb lanes and realistic driver turnarounds",
          "Larger glass countdown screens",
          "Banning bus tickets",
        ],
        answer: 0,
        explainZh: "专注专用道与合理调度折返时间。",
      },
      {
        id: "nnt-2",
        prompt: "When do live countdown screens fail to satisfy riders?",
        promptZh: "实时倒计时在什么情况下依然无法安抚乘客？",
        options: [
          "When buses still leave late or bunch up",
          "During sunny afternoons",
          "On subway escalators",
        ],
        answer: 0,
        explainZh: "车本身没按时发车或扎堆时，倒计时治标不治本。",
      },
    ],
  },
  {
    id: "nat-b2-ecommerce-return",
    title: "Disputing Return Postage on a Cracked Grinder",
    titleZh: "售后维权沟通：拒付破损电器退货邮费",
    topicZh: "网购消费维权",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Customer Care speaking. I opened your grinder ticket, Andrew. Normally, cross-border returns carry a fifteen-dollar shipping deduction.",
        zh: "客服您好。我看到了您的磨豆机工单，Andrew。按惯例跨境退货会扣除十五美元运费。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Wait—that fee makes sense for change-of-mind returns, not when an appliance arrives cracked inside unbroken outer foam.",
        zh: "等一下——那种扣除适用于买家后悔无理由退货，而不是内部防震泡沫完好、机器却开裂的出厂/运输瑕疵品。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Do your unboxing pictures clearly show the shipping label alongside the cracked motor frame?",
        zh: "您的开箱照片能清楚拍到快递面单和开裂的电机外壳吗？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Yes, uploaded in JPEG with original timestamps—and I would prefer a full refund or zero-cost replacement rather than store vouchers.",
        zh: "能的，原图带时间戳传到附件里了——我希望原路全额退款或零费用补发新机，不接受商城代金券。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Seeing those clear timestamped photos, I have waived the return fee completely and sent a prepaid courier barcode to your inbox.",
        zh: "看到这组清晰的原图，我已为您全额免除退货运费，并把预付快递面单二维码发进您的邮箱了。",
      },
    ],
    keyPhrases: [
      { en: "change-of-mind return", zh: "非质量问题的个人反悔退货" },
      { en: "prepaid courier barcode", zh: "免邮预付快递取件码" },
    ],
    questions: [
      {
        id: "ner-1",
        prompt: "Why did Andrew reject paying the fifteen-dollar return deduction?",
        promptZh: "Andrew 为何拒绝承担 15 美元退货运费？",
        options: [
          "The unit arrived defective rather than a personal change of mind",
          "He lost the box",
          "Mail offices closed",
        ],
        answer: 0,
        explainZh: "货物到手即破损且有开箱时间戳证据。",
      },
      {
        id: "ner-2",
        prompt: "What solution did Emma issue after verifying the photos?",
        promptZh: "核实照片后 Emma 最终给出什么方案？",
        options: [
          "Waived the postage fee and sent a prepaid return barcode",
          "Issued only ten dollars in points",
          "Requested hand delivery",
        ],
        answer: 0,
        explainZh: "免除退邮费并发送预付快递二维码。",
      },
    ],
  },
  {
    id: "nat-b2-rental-scuff",
    title: "Clearing an Unjustified Car Return Damage Charge",
    titleZh: "租车还车现场出示取车视频撤销免赔扣款",
    topicZh: "自驾维权实景",
    level: "B1",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Wait a minute—before I sign this tablet, why did you circle that hairline scratch near the left taillight?",
        zh: "等一下——签这个平板前请问一下，您怎么把左尾灯旁那条细微划痕圈出来了？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "It is missing from our Monday pickup sheet, so our system automatically places a three-hundred-dollar repair hold on your deposit.",
        zh: "周一提车单纸质草图上没有画这道痕，系统会自动先在押金里冻结三百美元定损款。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Hold that charge please—let me show you the forty-second walk-around clip I filmed in Bay 12 on Monday at 8:15 a.m.",
        zh: "先别点扣费——我给您看周一早 8:15 在你们 12 号取车位拍的 40 秒绕车视频。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Let me pause right at twenty-two seconds… oh, yes, the bright overhead garage strip clearly reflects that exact same pale line.",
        zh: "我暂停在第 22 秒……哦，确实，车库顶部强灯照出来的就是一模一样那条浅印子。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Great—could you clear the damage marker on your handheld screen and print a zero-balance return receipt?",
        zh: "太好了——麻烦您现在就在手持设备上撤销定损标记并打一张零扣费还车凭证给我。",
      },
    ],
    keyPhrases: [
      { en: "repair hold on your deposit", zh: "在押金中预授权冻结修车款" },
      { en: "zero-balance return receipt", zh: "零扣款结清还车回执" },
    ],
    questions: [
      {
        id: "nrs-1",
        prompt: "What evidence cleared Andrew of the three-hundred-dollar scratch fee?",
        promptZh: "什么证据帮 Andrew 免除了 300 美元车损费？",
        options: [
          "His timestamped walk-around pickup video from Bay 12",
          "A handwritten cousin letter",
          "Cash payment",
        ],
        answer: 0,
        explainZh: "提车车库现场带时间水印的绕车视频清晰录下了该旧划痕。",
      },
      {
        id: "nrs-2",
        prompt: "What paper did Andrew ask for before leaving the lot?",
        promptZh: "离开车场前 Andrew 坚持索要什么凭证？",
        options: [
          "A printed zero-balance return receipt",
          "An oil change coupon",
          "A spare license plate",
        ],
        answer: 0,
        explainZh: "确保书面零扣费结清回执到手。",
      },
    ],
  },
];
