import {
  LISTENING_B2_NATURAL_1,
  type NaturalListeningItem,
} from "@/lib/advanced/listeningB2Natural-1";
export type { NaturalListeningItem };

export const LISTENING_B2_NATURAL_2: NaturalListeningItem[] = [
  {
    id: "nat-b2-insurance-icd",
    title: "Reopening an Outpatient Medical Insurance Claim",
    titleZh: "保险理赔误归类常规体检后的电话申诉",
    topicZh: "保险医疗理赔",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Claims Appeals Unit, Emma speaking. I pulled up Claim 408 for your August clinic bill, Andrew.",
        zh: "理赔申诉科 Emma 您好。我调出了 Andrew 您八月诊所账单的 408 号理赔申请。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Hi Emma—my portal rejected the whole two-hundred-dollar charge under routine check-up exclusions, even though I went for sudden severe fever.",
        zh: "您好 Emma——门户系统以“常规体检免责”拒赔了整张两百美元账单，可我当时是突发高烧急诊去看的。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Let me inspect the clinic line code… yes, their front desk uploaded a general adult check code instead of an acute strep diagnosis.",
        zh: "我查一下诊所上传的项目编码……没错，他们前台错填了常规成人检查码，没填急性链球菌感染编码。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Doctor Chen gave me a stamped clinic discharge sheet showing acute pharyngitis and rapid lab swabs. Where should I upload that correction?",
        zh: "Chen 医生给我开了带章的急诊病历单，写着急性咽炎和快速化验。这份更正凭证我应该传到哪？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: 'Select Document Type "Clinical Appeal" inside your claim drawer. Once uploaded, re-adjudication normally releases payment minus the fifty-dollar deductible within three business days.',
        zh: "在理赔详情里选凭证类型“临床申诉”上传即可。上传后会在三个工作日内重审，扣除五十美元免赔额后打款。",
      },
    ],
    keyPhrases: [
      { en: "routine check-up exclusion", zh: "常规体检免责条款" },
      { en: "clinical appeal re-adjudication", zh: "临床凭证重审" },
    ],
    questions: [
      {
        id: "nic-1",
        prompt: "What caused Claim 408 to fail initial automated screening?",
        promptZh: "408 号理赔初审被拒的技术原因是什么？",
        options: [
          "Clinic front desk uploaded a routine check code by mistake",
          "The insurance card expired",
          "Fever is never covered",
        ],
        answer: 0,
        explainZh: "诊所前台错传了常规成人检查编码。",
      },
      {
        id: "nic-2",
        prompt:
          "How many business days does re-adjudication take once the corrected note is uploaded?",
        promptZh: "上传更正病历后重审需要几个工作日？",
        options: ["Three business days", "Thirty business days", "One afternoon"],
        answer: 0,
        explainZh: "Emma 说明三个工作日内完成重审打款。",
      },
    ],
  },
  {
    id: "nat-b2-retro-api",
    title: "Post-Incident Blameless Engineering Retrospective",
    titleZh: "跨国研发团队线上中断无指责复盘会议",
    topicZh: "技术团队沟通",
    level: "B2",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Thanks for dialing in across London and Singapore. Let us trace why mobile checkout stalled for two hours Tuesday morning.",
        zh: "感谢伦敦和新加坡同事连线。咱们排查一下周二上午移动端结账卡死两小时的根因。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Looking through our deployment logs, Singapore updated tax rounding fields properly, whereas the London staging wiki still linked last month’s draft JSON payload.",
        zh: "看部署日志，新加坡这边税率取整字段更新得没问题，只是伦敦这边的测试环境维基文档还挂着上个月的旧版报文草稿。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Notice nobody cut corners intentionally—copying payloads by hand across two regional wikis practically invited schema drift.",
        zh: "大家看，没有谁故意偷工减料——靠人工在两个区知识库之间复制报文早晚会出现结构漂移。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Right. Instead of chasing individual mistakes, let us generate API contract tests directly from one shared repository so mismatched payloads block merges before production.",
        zh: "确实。与其追究个人疏忽，不如直接从唯一代码库生成接口契约测试，只要报文对不上就直接卡住合并，绝不流进线上。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Agreed. Emma, will you draft the CI schema check PR tomorrow while I retire both outdated wiki links?",
        zh: "完全同意。Emma 明天来起草 CI 结构校验合并请求，我去把那两处旧维基链接下线清理。",
      },
    ],
    keyPhrases: [
      { en: "invite schema drift", zh: "极易诱发接口结构脱节" },
      { en: "block merges before production", zh: "上线前拦截不匹配变更" },
    ],
    questions: [
      {
        id: "nra-1",
        prompt: "What triggered the Tuesday mobile checkout failure?",
        promptZh: "周二移动端结账故障的根源是什么？",
        options: [
          "An outdated staging wiki pointed to an old payment payload",
          "Laptop batteries died",
          "Bank holidays closed servers",
        ],
        answer: 0,
        explainZh: "旧维基页面仍指向过时旧版报文结构。",
      },
      {
        id: "nra-2",
        prompt: "What preventive fix did Andrew and Emma agree on?",
        promptZh: "两人商定了什么长效预防机制？",
        options: [
          "Enforce automated contract checks before code merges and remove duplicate wikis",
          "Email spreadsheets weekly",
          "Ban Friday calls",
        ],
        answer: 0,
        explainZh: "统一单源契约校验阻止不兼容合并并下线冗余旧文档。",
      },
    ],
  },
  {
    id: "nat-b2-restaurant-audit",
    title: "Politely Correcting an Itemized Group Restaurant Bill",
    titleZh: "聚餐买单冷静核对误加酒水与团体服务费",
    topicZh: "餐饮消费核对",
    level: "B1",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Excuse me—could I double-check two items on Table 9’s bill before tapping my card?",
        zh: "不好意思——刷卡前能核对一下 9 号桌账单上的两项费用吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Of course! Let me grab a pen. Which lines look unfamiliar?",
        zh: "当然可以！我拿支笔过来。哪几行看起来有出入？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "First, it lists two bottles of imported sparkling water, though only one chilled bottle reached our table. Second, an 18% party gratuity kicked in even though we are a table of five.",
        zh: "第一，上面写了两大瓶进口气泡水，可我们桌上其实只上了一瓶冰镇的。第二，系统收了 18% 团体服务费，可我们一共才五个人。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "My apologies! Six guests is our threshold for automatic gratuity, and the kitchen canceled that second bottle when stock ran low. Give me one minute to void both.",
        zh: "非常抱歉！我们满六位才自动加收团体费，而且第二瓶水缺货时厨房其实退单了。请稍等一分钟我马上冲销这两项。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Thanks for fixing that smoothly—I am happy to leave a standard tip manually once the corrected total prints.",
        zh: "谢谢这么爽快帮改好——新账单打出来后我会手动另留标准小费。",
      },
    ],
    keyPhrases: [
      { en: "threshold for automatic gratuity", zh: "自动加收小费的人数门槛" },
      { en: "void an incorrect charge", zh: "冲销一笔错误收费" },
    ],
    questions: [
      {
        id: "nrb-1",
        prompt: "Why should the 18% automatic gratuity NOT apply to Andrew’s table?",
        promptZh: "为什么不该向 Andrew 这桌自动加收 18% 团体费？",
        options: [
          "They had five guests whereas the threshold is six",
          "They ordered takeout bread",
          "They paid in cash",
        ],
        answer: 0,
        explainZh: "满六位才收团体费，他们一共五人。",
      },
      {
        id: "nrb-2",
        prompt: "What happened to the second bottle of sparkling water?",
        promptZh: "第二瓶气泡水实际上怎么了？",
        options: [
          "Kitchen canceled it due to low stock",
          "They drank it outside",
          "It spilled on arrival",
        ],
        answer: 0,
        explainZh: "库存不足厨房早已取消但账单漏冲销。",
      },
    ],
  },
  {
    id: "nat-b2-neighbor-noise",
    title: "Resolving Late-Night Hardwood Floor Noise Peacefully",
    titleZh: "深夜邻里沟通：木地板低音传声协商边界",
    topicZh: "社区日常协商",
    level: "B1",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Oh, Andrew! Come in for a second—did our stereo sound loud downstairs last night?",
        zh: "哎，Andrew！快请进——昨晚我们屋里音响楼下听着吵吗？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Thanks for asking, Emma. The talking itself was completely fine, though deep speaker bass traveled right through the wood floor past eleven.",
        zh: "谢谢你问起，Emma。说话声其实完全不吵，只是十一点以后音响低频震动顺着木地板直接传到我卧室了。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Oof, I moved the subwoofer onto the bare floorboards near the radiator last week! I had no idea vibrations carried that clearly.",
        zh: "哎呀，我上周正好把低音炮挪到了暖气旁光秃秃的地板上！真没想到震动传得这么清楚。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Since my morning hospital shift starts at six, could we set an eleven o’clock quiet cut-off on work nights and keep weekends flexible?",
        zh: "因为我早上六点就要赶医院早班，咱们能不能约定工作日晚上十一点调低音量，周末再宽松点？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "More than fair. I will buy foam isolation pads tomorrow and turn off the bass switch automatically at ten-thirty.",
        zh: "太合理了。明天我就买隔音防震垫，而且设置十点半自动关低音炮。",
      },
    ],
    keyPhrases: [
      { en: "vibrations carry clearly", zh: "震动穿透传导得很明显" },
      { en: "set a quiet cut-off", zh: "约定夜间静音截止时间" },
    ],
    questions: [
      {
        id: "nnn-1",
        prompt: "What specifically disturbed Andrew downstairs after 11 p.m.?",
        promptZh: "十一点后具体是什么声音打扰到楼下休息？",
        options: [
          "Deep speaker bass vibrating through bare wood floorboards",
          "Kitchen blender noise",
          "Street garbage trucks",
        ],
        answer: 0,
        explainZh: "放在光面木地板上的低音炮震动传声。",
      },
      {
        id: "nnn-2",
        prompt: "What physical fix did Emma promise in addition to turning bass off early?",
        promptZh: "除了提前关低音外，Emma 还答应买什么来隔音？",
        options: [
          "Foam isolation pads under the subwoofer",
          "Thick bedroom drapes",
          "New kitchen tiles",
        ],
        answer: 0,
        explainZh: "购置泡沫防震隔音垫垫在音箱下。",
      },
    ],
  },
  {
    id: "nat-b2-hotel-overbooked",
    title: "Handling a Suite Downgrade at Late Hotel Check-In",
    titleZh: "酒店超售房型降级谈判：免差价加双早与静区换房",
    topicZh: "商旅酒店协商",
    level: "B2",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Welcome to Harborview. I am very sorry, Andrew—a tenth-floor valve leak flooded the quiet king suite you booked, leaving only a street-facing twin tonight.",
        zh: "欢迎来到海景酒店。实在抱歉 Andrew——十楼阀门漏水泡了您订的安静大床套房，今晚只剩临街双床房。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I booked three weeks ahead specifically for quiet rest before an eight a.m. board briefing. Can you waive tonight’s full rate or check sister hotels nearby?",
        zh: "我特意提前三周预订就是为了明早八点董事会前安安静静休息。请问能免除今晚房费或帮忙调剂附近姐妹酒店吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Sister hotels downtown are sold out for the tech summit, yet I can cut tonight’s room rate by half, include breakfast, and lock your quiet tenth-floor suite for tomorrow afternoon.",
        zh: "市区姐妹酒店因科技峰会全满了，但我能给您免掉今晚一半房费、加赠免费双早，并确保明天下午第一时间搬进修复好的十楼安静套房。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "I appreciate that compromise. Just make sure tonight’s twin sits away from the elevator lobby so hallway traffic stays quiet.",
        zh: "感谢这个折中安排。只麻烦帮我挑一间离电梯厅远一点的双床房，减少走廊脚步声。",
      },
    ],
    keyPhrases: [
      { en: "sister hotels nearby", zh: "附近同集团姐妹酒店" },
      { en: "sit away from the elevator lobby", zh: "远离电梯间避免噪音" },
    ],
    questions: [
      {
        id: "nho-1",
        prompt: "Why could Emma not transfer Andrew to a nearby sister hotel?",
        promptZh: "为什么无法协调到附近同集团酒店？",
        options: [
          "A city tech summit booked every downtown room full",
          "Buses stopped running",
          "Pools were under repair",
        ],
        answer: 0,
        explainZh: "科技峰会期间市区姐妹酒店全部满房。",
      },
      {
        id: "nho-2",
        prompt: "What extra detail did Andrew ask for in tonight’s temporary twin room?",
        promptZh: "对于今晚过渡的双床房，Andrew 追加了什么细节要求？",
        options: [
          "Assign a room far from the noisy elevator lobby",
          "Add extra microwave",
          "Provide gym shoes",
        ],
        answer: 0,
        explainZh: "请求安排远离电梯厅的房间保证睡眠。",
      },
    ],
  },
  {
    id: "nat-b2-sleep-podcast",
    title: "Science Talk: Why Afternoon Naps Outperform Extra Coffee",
    titleZh: "科普对谈：为什么二十分钟午休胜过第三杯咖啡",
    topicZh: "生活健康科普",
    level: "B2",
    turns: [
      {
        speaker: "M",
        name: "Andrew",
        en: "Emma, half our studio reaches for a four p.m. espresso to survive project deadlines, then complains about staring at the ceiling past midnight.",
        zh: "Emma，我们工作室一半人下午四点靠浓咖啡硬扛死线，结果半夜睁着眼失眠到两点。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Biochemically, that checks out. Caffeine stays in bloodstream circulation for six hours, blocking sleep-pressure adenosine receptors long after workday stress ends.",
        zh: "从生化机理上说得通。咖啡因在血液循环中停留约六小时，下班很久了它依然霸占着困意腺苷受体。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Yet whenever I nap past forty minutes, I wake up groggy and unable to type coherent emails.",
        zh: "可只要我午睡超过四十分钟，醒来反而浑身昏沉发懵，邮件都写不利索。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "That heavy fog is sleep inertia from dropping into slow-wave deep sleep. Setting an eighteen-minute timer clears mental clutter without triggering deep-sleep slowdown.",
        zh: "那种沉重脑雾叫睡眠惰性，因为你已经滑进了慢波深睡期。把闹钟定在十八分钟刚好清走疲惫又不进深睡泥潭。",
      },
    ],
    keyPhrases: [
      { en: "adenosine receptors", zh: "腺苷（困意）受体" },
      { en: "sleep inertia", zh: "睡眠惰性（醒后昏沉感）" },
    ],
    questions: [
      {
        id: "nsp-1",
        prompt: "Why does a 4 p.m. espresso disturb sleep after midnight?",
        promptZh: "为何下午四点的咖啡会在半夜引发失眠？",
        options: [
          "Caffeine circulates for hours blocking adenosine signals",
          "Espresso raises room humidity",
          "Cups stay warm",
        ],
        answer: 0,
        explainZh: "咖啡因在血液停留数小时阻断困意信号。",
      },
      {
        id: "nsp-2",
        prompt: "How long should a sharp midday rest stay to dodge groggy sleep inertia?",
        promptZh: "为避开睡眠惰性脑雾，高效午休控制在多长时间最佳？",
        options: [
          "Around eighteen minutes before deep slow-wave sleep begins",
          "Ninety minutes straight",
          "Three full hours",
        ],
        answer: 0,
        explainZh: "控制在 18 分钟左右，赶在深睡眠前清醒。",
      },
    ],
  },
  {
    id: "nat-b2-power-peak",
    title: "Cutting Household Power Bills Under Time-of-Use Meters",
    titleZh: "实务对谈：冬季分时电价上线后如何错峰省电",
    topicZh: "家庭财务节能",
    level: "B1",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: "Did you open the municipal utility letter, Andrew? Starting October 1, running appliances between four and nine p.m. triples per-kilowatt cost.",
        zh: "Andrew，你拆开市政电力局的信了吗？十月一日起，下午四点到晚上九点开高功率电器电费涨三倍。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Oof—that explains our neighborhood flyer. Wait: does cooking dinner slowly cost a fortune under the new smart meter?",
        zh: "哎哟——难怪社区传单都在提。等等，那晚上回家慢炖做晚饭不是要贵死？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Induction stoves run quick enough to skip huge damage, whereas three-hour clothes dryers, dishwashers, and EV chargers should shift past 9:15 p.m.",
        zh: "电磁炉炒菜时间短还好说，真正吃电大户是三小时的烘干机、洗碗机和电动车桩，最好定到晚 9:15 后启动。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Smart delay buttons already sit right on our washer dial. Just flipping two timers should shave nearly twenty percent off monthly bills.",
        zh: "咱们洗衣机旋钮上本来就有预约延时键。调两个定时键每个月就能省下近两成电费。",
      },
    ],
    keyPhrases: [
      { en: "time-of-use meters", zh: "分时阶梯智能电表" },
      { en: "smart delay buttons", zh: "预约延时启动功能" },
    ],
    questions: [
      {
        id: "npp-1",
        prompt: "Which heavy-load appliances should households shift after 9:15 p.m.?",
        promptZh: "家庭最该把哪些耗电大户推迟到晚 9:15 以后运行？",
        options: [
          "Clothes dryers, dishwashers, and EV chargers",
          "Smoke detectors and hall bulbs",
          "Refrigerators overnight",
        ],
        answer: 0,
        explainZh: "烘干机、洗碗机与电动车充电桩属于长时大功率设备。",
      },
      {
        id: "npp-2",
        prompt: "How much monthly savings does Andrew estimate from shifting timers?",
        promptZh: "Andrew 预估仅仅调整定时大概能省多少月电费？",
        options: ["Nearly twenty percent", "One hundred percent", "Two cents"],
        answer: 0,
        explainZh: "Andrew 提及 shave nearly twenty percent off monthly bills。",
      },
    ],
  },
  {
    id: "nat-b2-customs-arrival",
    title: "Declaring Packaged Gifts Smoothly at International Customs",
    titleZh: "国际机场入境申报：如实说明密封茶礼避免滞留罚单",
    topicZh: "出境通关对话",
    level: "B1",
    turns: [
      {
        speaker: "F",
        name: "Emma",
        en: 'Welcome to Vancouver Customs. You marked "Yes" beside Food Products on your landing card—what is packed in your blue carry-on?',
        zh: "欢迎来到温哥华海关。您在入境卡食物栏勾选了“是”——蓝色随身箱里带了什么？",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Two factory-sealed tins of dried oolong tea leaves and one box of commercially wrapped mooncakes without egg yolks, all meant as gifts.",
        zh: "两罐原厂密封乌龙干茶叶，外加一盒商超独立塑封的无蛋黄月饼，全是送朋友的礼物。",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "Thank you for declaring them upfront. Dried commercial tea leaves and meat-free baked goods clear agriculture checks right away.",
        zh: "谢谢主动如实申报。商业密封干茶叶和无肉蛋烘焙糕点能直接通过农检放行。",
      },
      {
        speaker: "M",
        name: "Andrew",
        en: "Glad I checked instead of guessing—do you need to scan the outer barcode or peek inside the gift bag?",
        zh: "还好提前确认没瞎蒙——您需要扫一下外盒条形码或打开礼品袋查验吗？",
      },
      {
        speaker: "F",
        name: "Emma",
        en: "I can verify the seals straight through the top zipper—all good, stamped clear! Have a pleasant stay.",
        zh: "拉开顶层拉链我看一眼封口就够了——全合规，盖章放行！祝您旅途愉快。",
      },
    ],
    keyPhrases: [
      { en: "factory-sealed tins", zh: "原厂完整密封铁罐" },
      { en: "clear agriculture checks", zh: "通过入境农牧检疫放行" },
    ],
    questions: [
      {
        id: "nca-1",
        prompt: "Why did Andrew pass agriculture screening immediately?",
        promptZh: "为什么 Andrew 的礼品几乎零耽搁就通过了农检？",
        options: [
          "He declared commercial sealed dried tea and meat-free baked goods honestly",
          "Officers skipped reading forms",
          "Fresh apples passed freely",
        ],
        answer: 0,
        explainZh: "主动如实申报且所带茶礼糕点符合密封无肉蛋标准。",
      },
      {
        id: "nca-2",
        prompt: "What should travelers check regarding mooncakes before flying abroad?",
        promptZh: "携带月饼等烘焙礼盒入境应特别留意不含什么成分？",
        options: ["Meat or preserved egg yolks", "Paper gift ribbons", "Sugar glazing"],
        answer: 0,
        explainZh: "对话提及 without egg yolks / meat-free baked goods 才顺利合规过关。",
      },
    ],
  },
];

export const ALL_NATURAL_B2_LISTENING: NaturalListeningItem[] = [
  ...LISTENING_B2_NATURAL_1,
  ...LISTENING_B2_NATURAL_2,
];
