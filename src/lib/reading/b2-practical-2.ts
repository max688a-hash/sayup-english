import { B2_PRACTICAL_DOCS_1, type PracticalDoc } from "@/lib/reading/b2-practical-1";
export type { PracticalDoc };

export const B2_PRACTICAL_DOCS_2: PracticalDoc[] = [
  {
    id: "prac-insurance-exclusion",
    categoryZh: "保险申诉",
    title: "Travel Health Policy: Emergency vs Routine Exclusions",
    titleZh: "旅行医疗保单：急诊报销与常规体检免责区分",
    level: "B2",
    paragraphs: [
      {
        label: "Covered Urgent Care",
        en: "Outpatient visits resulting from sudden injury, high fever, or acute bacterial infection during covered trip dates qualify for reimbursement up to two thousand dollars per incident after a fifty-dollar deductible.",
        zh: "保障出行日期内因突发外伤、高热或急性细菌感染引发的门诊就诊，在扣除 50 美元免赔额后，单次最高可报销 2,000 美元。",
      },
      {
        label: "Appeal Right",
        en: "Claims initially flagged as preventive check-ups may be reopened within thirty days if the attending physician submits corrected ICD billing codes confirming acute onset symptoms.",
        zh: "若初审被误归类为常规预防性体检而遭拒赔，只要接诊医生在 30 日内提交更正后的急性发作诊断编码即可重启重审。",
      },
    ],
    keyTerms: [
      { term: "deductible", zh: "免赔额（自付起付线）" },
      { term: "acute onset", zh: "急性突发" },
      { term: "re-adjudicate", zh: "重新裁定/重审" },
    ],
    questions: [
      {
        q: "How can a misclassified emergency claim be reopened?",
        zh: "被误归类为常规体检的急诊理赔该如何重启重审？",
        options: [
          "Submit corrected physician ICD codes within 30 days",
          "Wait six months automatically",
          "Call the airport luggage desk",
        ],
        answer: 0,
        explainZh: "第 2 段说明在 30 日内由医生提供更正后的急性诊断编码即可重启核赔。",
      },
      {
        q: "What amount is deducted before reimbursement begins per incident?",
        zh: "每次有效理赔开始赔付前需先扣除多少免赔额？",
        options: ["Fifty dollars", "Two thousand dollars", "Zero dollars"],
        answer: 0,
        explainZh: "第 1 段写明 after a fifty-dollar deductible。",
      },
    ],
  },
  {
    id: "prac-car-rental",
    categoryZh: "海外租车",
    title: "Vehicle Return Protocol & Pre-Existing Damage Proof",
    titleZh: "租车还车验车规程与取车旧伤免责举证",
    level: "B1",
    paragraphs: [
      {
        label: "Walk-Around Inspection",
        en: "Before exiting the rental garage, drivers should record a slow, well-lit smartphone video circling all four bumpers, alloy wheels, and windshield edges so timestamped metadata protects them at return.",
        zh: "驶出租车车库前，驾驶人应在光线充足处用手机绕车慢速拍一圈视频，清晰拍下前后保险杠、轮毂和风挡边缘，保留带时间戳的元数据以便还车自证。",
      },
      {
        label: "Disputing Excess Charges",
        en: "If a return agent flags a scuff omitted from the paper departure diagram, renters may request an immediate supervisor review using original geolocation and clock metadata before signing the final damage release.",
        zh: "若还车员指出一道提车纸质单未圈注的旧划痕，在签最终定损单前，租客有权出示带原始定位与时间戳的视频要求主管当场复核撤销扣费。",
      },
    ],
    keyTerms: [
      { term: "timestamped metadata", zh: "时间戳元数据" },
      { term: "excess deposit", zh: "车损免赔押金" },
      { term: "scuff", zh: "轻微擦痕" },
    ],
    questions: [
      {
        q: "Why should drivers avoid signing the final damage slip immediately if a dispute arises?",
        zh: "发生旧伤争议时为何不宜匆忙签最终定损单？",
        options: [
          "Request a supervisor review with pickup video metadata first",
          "Never return the keys",
          "Wash the bumper first",
        ],
        answer: 0,
        explainZh: "第 2 段建议先提交取车定位时间视频申请主管复核再签字。",
      },
      {
        q: "What three areas should the pickup inspection video clearly capture?",
        zh: "取车视频应重点拍清哪三处？",
        options: [
          "Bumpers, alloy wheels, and windshield edges",
          "Only the radio screen",
          "The highway toll booth",
        ],
        answer: 0,
        explainZh: "第 1 段建议覆盖前后杠、轮毂及前风挡边缘。",
      },
    ],
  },
  {
    id: "prac-oped-transit",
    categoryZh: "时政评论",
    title: "Op-Ed: Why Reliable Night Buses Matter More Than Flashy Apps",
    titleZh: "报刊评论：为何准点夜班公交比花哨应用更重要",
    level: "B2",
    paragraphs: [
      {
        label: "The Commuter Reality",
        en: "Cities often celebrate sleek transit apps predicting arrival times to the second, yet hospital nurses and bakery staff finishing shifts after midnight care far less about animations than whether a bus actually leaves on schedule.",
        zh: "城市常常热衷于宣传把到站时间精确到秒的精美公交应用，然而凌晨下班的医院护士和面包房员工在意的绝非界面动画，而是末班车究竟会不会准点发车。",
      },
      {
        label: "Policy Priority",
        en: "Dedicated night bus lanes and predictable fifteen-minute headways reduce late-hour taxi stress without pricing essential workers out of outer neighborhoods.",
        zh: "专用夜间公交道与稳定可预期的 15 分钟发车间隔，既减轻深夜打车焦虑，又不至于让一线民生岗从业者因交通成本被迫搬离外围社区。",
      },
    ],
    keyTerms: [
      { term: "headway", zh: "发车间隔时间" },
      { term: "essential workers", zh: "一线民生保障从业者" },
      { term: "price someone out of", zh: "高成本把人挤出某区域" },
    ],
    questions: [
      {
        q: "What is the writer’s main criticism of city transit spending?",
        zh: "作者对当前部分城市交通投入的主要批评是什么？",
        options: [
          "Focusing on sleek software while neglecting dependable off-peak service",
          "Buses run too quietly",
          "Apps are completely free",
        ],
        answer: 0,
        explainZh: "评论批评重应用界面轻准点班次，真正重要是可预期的夜班运力。",
      },
      {
        q: "Who benefits directly from predictable fifteen-minute night headways?",
        zh: "稳定的 15 分钟夜间发车间隔最直接惠及哪些人群？",
        options: [
          "Late-shift nurses and bakery staff in outer areas",
          "Sports stadium VIP guests",
          "Airline pilots only",
        ],
        answer: 0,
        explainZh: "第 1、2 段指向凌晨下班的医护与社区餐饮服务人员。",
      },
    ],
  },
  {
    id: "prac-remote-sop",
    categoryZh: "职场制度",
    title: "Cross-Timezone Async Communication Charter",
    titleZh: "跨时区异步沟通宪章（设计规范）",
    level: "B2",
    paragraphs: [
      {
        label: "Writing Self-Contained Updates",
        en: 'When colleagues sit twelve time zones apart, vague messages like "Can you check this?" burn an entire business day waiting for context. Always include direct links, expected behavior, and deadline urgency in the opening paragraph.',
        zh: "当同事相隔十二个时区时，“能帮看下这个吗？”这类含糊留言会白白浪费一整个工作日等待背景追问。务必在首段附上直达链接、预期表现和截止紧急度。",
      },
      {
        label: "Single Source of Truth",
        en: "Decisions settled on quick audio calls remain unofficial until posted as bulleted notes inside the shared project record, preventing quiet wiki drift across regional squads.",
        zh: "快速语音通话达成的决定在整理成条目笔记并写入共享项目文档前均不视为正式定案，以免跨区域小组各自遵循过时旧文档。",
      },
    ],
    keyTerms: [
      { term: "async communication", zh: "异步沟通（非实时）" },
      { term: "single source of truth", zh: "唯一真实数据源" },
      { term: "wiki drift", zh: "知识库文档失真脱节" },
    ],
    questions: [
      {
        q: "What causes a wasted business day in cross-timezone chats?",
        zh: "跨时区协作中什么做法最容易白白拖垮一整天？",
        options: [
          "Sending vague requests missing links and context",
          "Attaching short screenshots",
          "Listing deadlines clearly",
        ],
        answer: 0,
        explainZh: "第 1 段指出缺乏背景链接的含糊提问会白白耗费一个工作日。",
      },
      {
        q: "When does a voice-call decision become official?",
        zh: "语音会议里口头商定的事项何时才正式生效？",
        options: [
          "Once summarized as bullet notes in the shared record",
          "Right as the call drops",
          "Never",
        ],
        answer: 0,
        explainZh: "第 2 段明确写入共享项目文档条目后才生效，防信息脱节。",
      },
    ],
  },
  {
    id: "prac-hotel-billing",
    categoryZh: "商旅结算",
    title: "Corporate Lodging Invoice & Resort Fee Audit",
    titleZh: "差旅酒店明细发票与强制度假村费核对指引",
    level: "B1",
    paragraphs: [
      {
        label: "Tax & Itemization Rules",
        en: "Company accounting teams reject summary credit card slips lacking nightly room breakdowns, local occupancy tax lines, and the corporate taxpayer registration number printed at the top.",
        zh: "公司财务审核会退回缺少每晚房费拆解、城市住宿税分项及顶栏公司纳税人识别号的汇总刷卡小票。",
      },
      {
        label: "Challenging Duplicate Fees",
        en: "If a hotel front desk auto-applies duplicate minibar charges or mandatory gym fees waived under your corporate travel tier, ask for an adjusted folio before checkout rather than waiting weeks afterward.",
        zh: "若酒店前台自动计入重复小冰箱消费或按协议已免除的健身附加费，应在退房离开前当场要求重打修改版账单，而非几周后跨国追讨。",
      },
    ],
    keyTerms: [
      { term: "adjusted folio", zh: "修正后的酒店账单明细" },
      { term: "occupancy tax", zh: "城市住宿税" },
      { term: "taxpayer number", zh: "公司税号/开票抬头编码" },
    ],
    questions: [
      {
        q: "Why might company accounting reject a hotel credit card slip?",
        zh: "公司财务为何可能退回普通酒店刷卡凭条？",
        options: [
          "It lacks nightly breakdown and company tax ID",
          "It was printed on blue paper",
          "The room included breakfast",
        ],
        answer: 0,
        explainZh: "第 1 段指出缺少每晚明细与公司税号的汇总单会被拒报。",
      },
      {
        q: "When is the best moment to correct a wrong hotel charge?",
        zh: "发现酒店误加费用时最佳修改时机是什么时候？",
        options: [
          "At the front desk before checking out",
          "Two quarters later by letter",
          "Never mention it",
        ],
        answer: 0,
        explainZh: "第 2 段建议退房前当场让前台修改账单最有效。",
      },
    ],
  },
  {
    id: "prac-utility-notice",
    categoryZh: "社区生活",
    title: "Municipal Time-of-Use Electricity Billing Notice",
    titleZh: "市政分时电价调整通告与错峰省钱实务",
    level: "B2",
    paragraphs: [
      {
        label: "Peak Window Shift",
        en: "Starting October 1, residential smart meters transition to seasonal winter tiers. Electricity consumed between 4:00 p.m. and 9:00 p.m. carries the highest peak surcharge to balance regional heating demand.",
        zh: "自 10 月 1 日起，住宅智能电表将切换至冬季阶梯费率。每日 16:00 至 21:00 期间用电将适用最高峰值电价，以平衡区域供暖负荷。",
      },
      {
        label: "Low-Effort Savings",
        en: "Scheduling dishwashers, clothes dryers, and electric vehicle chargers to launch after 9:15 p.m. can trim monthly household power bills by roughly eighteen percent without sacrificing indoor warmth.",
        zh: "把洗碗机、烘干机及电动车预约充电设置在 21:15 之后启动，可在不牺牲室内温暖的前提下把家庭月电费拉低约 18%。",
      },
    ],
    keyTerms: [
      { term: "peak surcharge", zh: "高峰时段附加电价" },
      { term: "smart meter", zh: "智能电表" },
      { term: "off-peak", zh: "非高峰谷时段" },
    ],
    questions: [
      {
        q: "During which hours is electricity most expensive under the winter tier?",
        zh: "冬季分时费率中哪一时间段电价最高？",
        options: [
          "Between 4:00 p.m. and 9:00 p.m.",
          "Between midnight and 5:00 a.m.",
          "Every Sunday morning",
        ],
        answer: 0,
        explainZh: "第 1 段标明峰值时段为下午 4 点至晚上 9 点。",
      },
      {
        q: "How can residents trim roughly 18% off power bills easily?",
        zh: "居民如何轻松省下约 18% 的电费？",
        options: [
          "Run dryers and EV chargers after 9:15 p.m.",
          "Turn off the fridge every evening",
          "Unplug smoke detectors",
        ],
        answer: 0,
        explainZh: "第 2 段建议将高耗电家电定时在晚 9:15 之后启动。",
      },
    ],
  },
];

export const ALL_PRACTICAL_DOCS: PracticalDoc[] = [...B2_PRACTICAL_DOCS_1, ...B2_PRACTICAL_DOCS_2];
