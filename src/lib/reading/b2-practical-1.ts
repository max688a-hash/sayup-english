export type PracticalQuestion = {
  q: string;
  zh: string;
  options: [string, string, string];
  answer: number;
  explainZh: string;
};

export type PracticalDoc = {
  id: string;
  categoryZh: string;
  title: string;
  titleZh: string;
  level: "B1" | "B2";
  paragraphs: { label: string; en: string; zh: string }[];
  keyTerms: { term: string; zh: string }[];
  questions: PracticalQuestion[];
};

export const B2_PRACTICAL_DOCS_1: PracticalDoc[] = [
  {
    id: "prac-lease-addendum",
    categoryZh: "租房协议",
    title: "Residential Lease Addendum: Maintenance & Deposit",
    titleZh: "住宅租约补充条款：维修归属与押金退还",
    level: "B2",
    paragraphs: [
      {
        label: "Section 1 · Ordinary Wear",
        en: "Upon vacating the premises, tenants shall not be charged for ordinary wear and tear resulting from reasonable daily habitation. Minor picture-hook marks, slight carpet flattening beneath furniture, and normal paint fading due to sunlight are explicitly excluded from repair deductions.",
        zh: "退租搬离房屋时，因合理日常居住产生的正常损耗不得向租客收取费用。墙面微小挂钩印、家具压出的轻微地毯压痕以及日照造成的正常漆面褪色，明确不列入维修扣款范围。",
      },
      {
        label: "Section 2 · Urgent Repairs",
        en: "Should an essential appliance—including the refrigerator, heating boiler, or primary plumbing valve—fail through no fault of the tenant, Management agrees to dispatch a licensed technician within forty-eight hours of written notice. Delay beyond seventy-two hours entitles the tenant to submit an itemized emergency receipt for rent credit.",
        zh: "若冰箱、供暖锅炉或主给水阀门等关键设施并非因租客过错发生故障，管理方同意在收到书面通知后 48 小时内安排持证维修工上门。延误超过 72 小时的，租客有权凭逐项明细急修发票申请抵扣租金。",
      },
      {
        label: "Section 3 · Itemized Accounting",
        en: "Within fourteen calendar days of key handover, Management shall transfer the remaining security deposit together with receipts for any permitted deduction. Unverified lump-sum estimates without contractor invoices are void.",
        zh: "在交还钥匙后 14 个自然日内，管理方应退还剩余押金，并附上任何获准扣款的原始收据。缺乏维修方正式发票的笼统预估扣款均属无效。",
      },
    ],
    keyTerms: [
      { term: "ordinary wear and tear", zh: "正常居住磨损" },
      { term: "itemized receipt", zh: "逐项明细收据" },
      { term: "security deposit", zh: "租房押金" },
    ],
    questions: [
      {
        q: "Which condition protects a tenant from paying for minor carpet flattening?",
        zh: "以下哪种情形使租客免于为轻微地毯压痕付费？",
        options: [
          "It falls under ordinary wear and tear",
          "The tenant stayed over five years",
          "Management forgot to inspect the room",
        ],
        answer: 0,
        explainZh: "第 1 条明确将轻微压痕归入 ordinary wear and tear，不得扣款。",
      },
      {
        q: "What is Management required to attach if it deducts any deposit money?",
        zh: "若管理方要扣除部分押金，必须随附什么文件？",
        options: [
          "Contractor invoices and itemized receipts",
          "An internal email memo only",
          "A verbal phone estimate",
        ],
        answer: 0,
        explainZh: "第 3 条规定无维修方发票的笼统预估扣款无效。",
      },
    ],
  },
  {
    id: "prac-appliance-warranty",
    categoryZh: "消费维权",
    title: "Limited Manufacturer Warranty & Transit Damage Policy",
    titleZh: "电器原厂有限质保与运输破损退换政策",
    level: "B2",
    paragraphs: [
      {
        label: "Coverage Scope",
        en: "This product carries a twenty-four-month limited warranty covering internal motor defects, battery capacity dropping below seventy percent within year one, and faulty thermal sensors under household use.",
        zh: "本产品享有 24 个月有限质保，涵盖家用场景下的内部电机故障、首年电池容量跌破 70% 以及温控传感器失灵。",
      },
      {
        label: "Transit Claims",
        en: "Customers who receive cracked outer casings or missing accessories must report the shipment within seven days of carrier delivery with clear parcel photos. For verified transit defects, the company provides a prepaid return shipping label and ships a replacement unit prior to charging any restocking fee.",
        zh: "收到外壳开裂或配件缺失的买家须在快递签收后 7 日内提交清晰包裹照片反馈。经核实属运输损坏的，本公司提供免邮预付退货面单并先行补发全新机器，不收取任何退货手续费。",
      },
    ],
    keyTerms: [
      { term: "prepaid return shipping label", zh: "预付免邮退货单" },
      { term: "restocking fee", zh: "退货上架手续费" },
      { term: "thermal sensor", zh: "温度传感器" },
    ],
    questions: [
      {
        q: "When can a customer receive a prepaid return shipping label?",
        zh: "顾客在什么情况下可获得免邮预付退货单？",
        options: [
          "Transit damage reported within seven days with photos",
          "After dropping the appliance outdoors",
          "Simply changing mind after three months",
        ],
        answer: 0,
        explainZh: "第 2 段明确 7 日内拍照上报且核实为运输破损时提供预付免邮面单。",
      },
      {
        q: "Does first-year warranty cover battery degradation below seventy percent?",
        zh: "首年电池容量降至 70% 以下是否在质保范围内？",
        options: [
          "Yes, under household use",
          "No, batteries are always excluded",
          "Only with paid extension",
        ],
        answer: 0,
        explainZh: "第 1 段写明首年电量跌破 70% 属于有限质保范围。",
      },
    ],
  },
  {
    id: "prac-bank-fraud-notice",
    categoryZh: "银行合规",
    title: "Unauthorized Card Charge Dispute Procedure",
    titleZh: "银行卡未授权盗刷争议与临时挂账指南",
    level: "B2",
    paragraphs: [
      {
        label: "Immediate Steps",
        en: "Cardholders who detect unfamiliar cross-border transactions must lock the compromised card inside the mobile banking vault and file a fraud dispute within sixty calendar days of the statement date.",
        zh: "持卡人若发现陌生跨境交易，应立即在手机银行安全锁冻结问题卡片，并在账单日起 60 个自然日内提交欺诈争议申诉。",
      },
      {
        label: "Provisional Credit",
        en: "Provided the physical chip card remained in the holder’s possession and one-time passcodes were never shared with third parties, the issuing bank restores a provisional credit within five business days while merchant clearing records undergo formal audit.",
        zh: "只要实体芯片卡一直在持卡人本人手中且一次性验证码未泄露给第三方，发卡行将在 5 个工作日内先行恢复临时挂账额度，同时对商户清算记录展开正式核查。",
      },
    ],
    keyTerms: [
      { term: "provisional credit", zh: "临时挂账赔付额度" },
      { term: "cardholder", zh: "持卡人" },
      { term: "issuing bank", zh: "发卡行" },
    ],
    questions: [
      {
        q: "How many calendar days does a cardholder have to file a dispute from the statement date?",
        zh: "持卡人需在账单日起多少个自然日内提交争议申诉？",
        options: ["Sixty calendar days", "Five business days", "Fourteen calendar days"],
        answer: 0,
        explainZh: "第 1 段明确规定在账单日起 sixty calendar days 内申诉。",
      },
      {
        q: "What cancels eligibility for a provisional credit?",
        zh: "什么情形会导致失去临时挂账资格？",
        options: [
          "Sharing one-time passcodes with others",
          "Buying overseas snacks",
          "Requesting a paper statement",
        ],
        answer: 0,
        explainZh: "条件前提是未向第三方分享过一次性验证码且实体卡未离身。",
      },
    ],
  },
  {
    id: "prac-clinic-intake",
    categoryZh: "医疗就医",
    title: "Urgent Care Intake & Medication Allergy Disclosure",
    titleZh: "急诊就诊告知与药物过敏安全须知",
    level: "B1",
    paragraphs: [
      {
        label: "Clinical Triage",
        en: "To avoid delayed treatment or hazardous drug interactions, every walk-in patient must list chronic prescriptions, herbal supplements, and prior adverse reactions to antibiotics such as penicillin or sulfa compounds before entering the exam room.",
        zh: "为避免延误救治或发生危险药物相互作用，每位急诊患者在进入诊室前须列明长期处方药、草本补剂以及既往对青霉素或磺胺类等抗生素的不良反应。",
      },
      {
        label: "Urgency & Follow-Up",
        en: "Chest tightness, facial swelling, or progressive shortness of breath triggers immediate priority elevation regardless of arrival order. Routine lab results post to the patient portal within twenty-four hours.",
        zh: "无论挂号先后顺序，一旦出现胸闷、面部肿胀或进行性呼吸困难将立即触发最高优先分级。常规化验结果会在 24 小时内同步至患者线上报告端。",
      },
    ],
    keyTerms: [
      { term: "adverse reaction", zh: "药物不良反应" },
      { term: "shortness of breath", zh: "呼吸急促/气短" },
      { term: "priority elevation", zh: "优先分级提升" },
    ],
    questions: [
      {
        q: "Which symptom overrides normal arrival order in urgent care?",
        zh: "出现哪种症状会越过普通排队顺序获得最高优先级？",
        options: [
          "Facial swelling or tight breathing",
          "Asking for a receipt copy",
          "Mild dry skin",
        ],
        answer: 0,
        explainZh: "第 2 段写明面部肿胀、胸闷或呼吸困难立即提级优先。",
      },
      {
        q: "Besides antibiotics, what else should patients disclose before the exam?",
        zh: "除抗生素过敏外，患者还应提前列出什么？",
        options: [
          "Chronic prescriptions and supplements",
          "Previous airline trips",
          "Grocery receipts",
        ],
        answer: 0,
        explainZh: "第 1 段要求列明长期处方药与草本补剂。",
      },
    ],
  },
  {
    id: "prac-flight-eu",
    categoryZh: "航司维权",
    title: "Airline Passenger Rights: Delays & Meal Vouchers",
    titleZh: "航班大面积延误旅客食宿与赔偿权益说明",
    level: "B2",
    paragraphs: [
      {
        label: "Duty of Care",
        en: "Whenever a scheduled departure slips more than two hours due to carrier operations—such as crew rotation gaps or unscheduled mechanical servicing—airlines must issue meal vouchers proportional to waiting time and arrange overnight lodging plus shuttle transport if departure moves to the following calendar day.",
        zh: "凡因航司运营原因（如机组轮班空档或计划外机械检修）导致计划起飞延误超两小时的，航司须按等候时长发放餐券；若延误至次日，还须安排过夜住宿及往返接驳交通。",
      },
      {
        label: "Extraordinary Circumstances",
        en: "Severe coastal storms and air-traffic control strikes relieve carriers of lump-sum cash payouts, yet duty of care for food and hotel remains mandatory while passengers stay in transit.",
        zh: "恶劣沿海风暴或空管罢工虽可免除航司的现金赔付责任，但旅客在中转滞留期间的餐饮与基本住宿保障依然属于强制义务。",
      },
    ],
    keyTerms: [
      { term: "duty of care", zh: "承运人基本照料义务" },
      { term: "mechanical servicing", zh: "机械检修" },
      { term: "unscheduled", zh: "计划外的/临时的" },
    ],
    questions: [
      {
        q: "Under severe storms, what duty does the airline still owe stranded passengers?",
        zh: "遭遇恶劣天气时，航司对滞留旅客仍负有什么义务？",
        options: [
          "Meals and basic overnight care",
          "Automatic first-class upgrades",
          "Free annual lounge membership",
        ],
        answer: 0,
        explainZh: "第 2 段强调即便免除现金赔偿，餐饮和住宿照料义务（duty of care）依然强制存在。",
      },
      {
        q: "Is crew scheduling considered a carrier operational delay?",
        zh: "机组轮班缺口是否属于航司运营自身原因延误？",
        options: [
          "Yes, unlike severe coastal storms",
          "No, never counted",
          "Only on international flights",
        ],
        answer: 0,
        explainZh: "第 1 段把 crew rotation gaps 明确归类为航司运营延误原因。",
      },
    ],
  },
  {
    id: "prac-work-memo",
    categoryZh: "职场邮件",
    title: "Engineering Roadmap Memo: Q3 Scope Freeze",
    titleZh: "团队备忘录：三季度上线前需求冻结与回归方案",
    level: "B2",
    paragraphs: [
      {
        label: "Background",
        en: "Following last month’s mobile checkout regression, Engineering and Product agreed to lock all public-facing UI layouts seventy-two hours prior to Monday releases. Adding last-minute export widgets without automated schema tests introduces unnecessary production risk.",
        zh: "鉴于上月移动端结账页曾出现功能回退，工程与产品团队一致决定在每周一发布前 72 小时锁定所有对外界面布局。在缺少自动化契约测试的情况下临时塞入导出组件会带来不必要风险。",
      },
      {
        label: "Recommended Trade-off",
        en: "Rather than delaying the core billing fix, we propose shipping standard CSV export Friday afternoon and scheduling the remaining PDF templates into next Tuesday’s sprint once monitoring confirms zero payment errors.",
        zh: "与其拖延核心计费修复，我们建议本周五先交付标准 CSV 导出，待监控确认零支付报错后，将剩余 PDF 模板安排进下周二迭代。",
      },
    ],
    keyTerms: [
      { term: "scope freeze", zh: "需求范围冻结" },
      { term: "regression", zh: "功能回退故障" },
      { term: "phased rollout", zh: "分阶段上线" },
    ],
    questions: [
      {
        q: "Why does Engineering oppose shipping three unverified export layouts at once?",
        zh: "工程团队为何反对一次强行上线三个未充分测试的导出模板？",
        options: [
          "Without automated schema tests it threatens checkout reliability",
          "Nobody wants CSV files",
          "Mondays are company holidays",
        ],
        answer: 0,
        explainZh: "第 1 段指出缺乏自动化契约测试会带来线上风险。",
      },
      {
        q: "What compromise does the memo propose?",
        zh: "备忘录提出了什么折中替代方案？",
        options: [
          "Ship CSV Friday and move extra PDF formats to next sprint",
          "Cancel the entire Q3 release",
          "Ask customers to write code",
        ],
        answer: 0,
        explainZh: "第 2 段建议周五先发标准 CSV，后续模板放入下个迭代。",
      },
    ],
  },
];
