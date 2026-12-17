export type PressureTurn = {
  bot: string;
  botZh: string;
  suggestedB2: string;
  b2Note: string;
  keywords: string[];
};

export type B2PressureScene = {
  id: string;
  titleZh: string;
  roleZh: string;
  goalZh: string;
  level: "B1" | "B2";
  opening: string;
  openingZh: string;
  turns: PressureTurn[];
  closing: string;
  closingZh: string;
};

export const B2_PRESSURE_SCENES: B2PressureScene[] = [
  {
    id: "flight-compensation",
    titleZh: "航班延误改签与食宿赔偿",
    roleZh: "滞留旅客 vs 航司柜台主管",
    goalZh: "争取免费改签下一班并拿到餐券或过夜住宿补偿",
    level: "B2",
    opening:
      "I understand your flight to Zurich was delayed four hours, but our standby list is nearly full. How can I help you tonight?",
    openingZh: "我理解您飞往苏黎世的航班延误了四小时，但候补名单快满了。今晚我能怎么帮您？",
    turns: [
      {
        bot: "The next direct seat is tomorrow morning at seven. If it was weather-related, we normally do not cover hotels.",
        botZh: "下一班直飞座位是明早七点。如果是天气原因，我们通常不包酒店住宿。",
        suggestedB2:
          "I appreciate your help, yet the gate screen showed mechanical inspection rather than weather, so could you check meal and hotel vouchers?",
        b2Note:
          "用 appreciate ... yet ... 转折表达礼貌而坚定，并用 mechanical inspection 锁定航司责任。",
        keywords: ["seat", "early", "rebook", "next", "direct", "miss", "connection", "morning"],
      },
      {
        bot: "Let me look at the internal dispatch code. It was indeed an aircraft maintenance hold. I can put you in a partner hotel ten minutes away.",
        botZh: "我查一下内部调度代码。确实是飞机检修延误。我可以为您安排十分钟车程的合作酒店。",
        suggestedB2:
          "That would work, provided shuttle transport and a confirmed seat on the seven a.m. flight are included on the voucher.",
        b2Note: "使用 provided + 条件从句锁定班车与确认座位，避免口头承诺落空。",
        keywords: ["hotel", "voucher", "mechanical", "maintenance", "meal", "shuttle", "cover"],
      },
      {
        bot: "Done. Both the boarding pass and the hotel voucher are printed. Is there anything else regarding your checked baggage?",
        botZh: "办好了，登机牌和酒店券都已打印。关于托运行李您还有其他需要确认的吗？",
        suggestedB2:
          "Could you verify in writing whether my checked luggage transfers automatically or if I should collect it tonight?",
        b2Note: "verify in writing + whether ... or ... 高阶商务/出行核对句式。",
        keywords: ["baggage", "luggage", "confirm", "thank", "receipt", "transfer", "write"],
      },
    ],
    closing:
      "I have added a priority tag and noted everything on your itinerary. Have a smoother trip tomorrow morning.",
    closingZh: "我已加急标记并把所有信息写进您的行程单。祝明早出行顺利。",
  },
  {
    id: "landlord-deposit",
    titleZh: "退租押金扣除争议谈判",
    roleZh: "租客 vs 房东/物业经理",
    goalZh: "据理力争区分“正常损耗”与“人为损坏”，拿回全额押金",
    level: "B2",
    opening:
      "Thanks for dropping off the keys. After walking through the apartment, I plan to deduct four hundred dollars for carpet cleaning and wall paint.",
    openingZh: "谢谢送回钥匙。巡检完公寓后，我打算扣四百美元用于地毯清洗和墙面刷漆。",
    turns: [
      {
        bot: "Well, the living room carpet looks slightly faded near the sofa, and there are tiny picture-hook marks.",
        botZh: "嗯，客厅沙发附近的地毯看起来有点褪色，墙上还有几个小挂钩孔。",
        suggestedB2:
          "According to our move-in checklist and local tenant law, light fading and small pinholes count as ordinary wear and tear rather than damage.",
        b2Note:
          "wear and tear（正常磨损）与 move-in checklist（入住验收单）是海外租房维权核心术语。",
        keywords: ["wear", "tear", "normal", "photo", "checklist", "move", "law", "deposit"],
      },
      {
        bot: "You do have timestamped photos from last April. What about the kitchen oven? It still needs deep degreasing.",
        botZh: "你确实有去年四月带时间戳的照片。那厨房烤箱怎么算？它还是得深度除油。",
        suggestedB2:
          "I am happy to cover a reasonable thirty-dollar oven clean if you send an itemized receipt, while refunding the remaining deposit this week.",
        b2Note: "让步换取全盘解决（if you send an itemized receipt），理性专业且守住底线。",
        keywords: ["receipt", "itemized", "oven", "invoice", "clean", "refund", "reasonable"],
      },
    ],
    closing:
      "Fair enough. I will e-transfer the balance minus that single cleaning invoice by Friday afternoon.",
    closingZh: "有道理。我会在周五下午前把扣除单项清洁发票后的余额转账给你。",
  },
  {
    id: "bank-fraud-dispute",
    titleZh: "银行卡盗刷冻结与拒付申诉",
    roleZh: "持卡人 vs 银行反欺诈专员",
    goalZh: "冻结旧卡、核对异常流水、发起正式拒付（chargeback）",
    level: "B2",
    opening:
      "Good afternoon, Fraud Prevention Desk. I see you flagged two unfamiliar overseas transactions from last night. Can you verify your current location?",
    openingZh:
      "下午好，这里是反欺诈中心。我看到您标记了两笔昨晚的异常境外交易。您能核实一下目前所在位置吗？",
    turns: [
      {
        bot: "Both charges went through an online electronics store in Madrid for a total of six hundred eighty dollars. Did you authorize either one?",
        botZh: "两笔消费都通过马德里一家线上电器店划扣，总计 680 美元。您授权过其中任何一笔吗？",
        suggestedB2:
          "Neither charge was authorized by me; my physical card has never left my wallet and I have been at home all week.",
        b2Note: "Neither ... was authorized（倒装/正式被动）清晰撇清责任，强调实体卡未离身。",
        keywords: ["no", "never", "freeze", "cancel", "stolen", "unauthorized", "home"],
      },
      {
        bot: "Understood. I have permanently blocked that card. It takes five business days to investigate the dispute. How would you like us to proceed?",
        botZh: "明白。我已永久冻结旧卡。争议调查需要五个工作日。请问您希望如何继续处理？",
        suggestedB2:
          "Please issue a provisional credit during the investigation and expedite a replacement card to my verified billing address.",
        b2Note: "provisional credit（临时挂账额度）和 expedite（加急寄送）是金融维权精准高频词。",
        keywords: ["credit", "temporary", "replace", "new", "address", "dispute", "email"],
      },
    ],
    closing:
      "Both the replacement card and your provisional credit reference number have been sent to your email.",
    closingZh: "新卡物流和临时挂账查询编号都已发到您的邮箱。",
  },
  {
    id: "medical-allergy-triage",
    titleZh: "急诊分诊与药物过敏沟通",
    roleZh: "患者 vs 急诊分诊护士",
    goalZh: "准确说明突发症状时长、过敏史与目前用药",
    level: "B2",
    opening:
      "Come on in. Before the doctor sees you, tell me what brought you to urgent care today and how long it has been going on.",
    openingZh: "请进。医生看诊前，先跟我说说今天是什么不适来急诊，持续多久了？",
    turns: [
      {
        bot: "That sounds uncomfortable. Are you currently taking any daily medication or allergic to any antibiotics like penicillin?",
        botZh: "听起来确实很难受。您目前每天有吃什么药吗？对青霉素之类的抗生素过敏吗？",
        suggestedB2:
          "I have a documented allergy to penicillin—it triggers hives—and I take blood pressure tablets every morning.",
        b2Note:
          "documented allergy（有病历记录的过敏）+ triggers hives（诱发荨麻疹）在医疗沟通中极其关键。",
        keywords: ["allergy", "allergic", "penicillin", "medicine", "reaction", "rash", "pain"],
      },
      {
        bot: "Noted in red on your chart. Would you rate the pain above six out of ten, or has your breathing felt tight at all?",
        botZh: "已在您的病历上标红注明。疼痛按十分制有超过六分吗？或者有没有觉得呼吸发紧？",
        suggestedB2:
          "The pain sits around five, and my breathing is steady, though swallowing water still feels noticeably sharp.",
        b2Note: "精确量化疼痛等级与伴随症状，避免模糊表述延误诊断。",
        keywords: ["breathing", "fine", "pain", "fever", "swallow", "doctor", "hours"],
      },
    ],
    closing:
      "Thank you for being so clear. Please wait in Exam Room 3; the doctor will review a safe alternative treatment right away.",
    closingZh: "谢谢您说得这么清楚。请在 3 号诊室稍候，医生马上为您评估安全的替代用药。",
  },
  {
    id: "work-deadline-negotiation",
    titleZh: "职场高压力需求排期谈判",
    roleZh: "项目负责人 vs 业务总监",
    goalZh: "在人手有限时有理有据重排优先级，不盲目硬扛加班",
    level: "B2",
    opening:
      "Hey, I know the Q3 analytics dashboard launches Monday, but the client just asked for three custom export formats by Friday.",
    openingZh: "嗨，我知道三季度分析看板下周一上线，但客户刚要求周五前多加三个定制导出格式。",
    turns: [
      {
        bot: "They are a key renewal account, so simply saying no might hurt the contract. How could we handle the risk?",
        botZh: "他们是关键续约客户，直接拒绝可能影响合同。你觉得这个风险怎么控？",
        suggestedB2:
          "Rather than rushing untested code, we can deliver the CSV export Friday and phase the remaining two formats into next week’s sprint.",
        b2Note:
          "Rather than ..., we can ... + phase ... into（分阶段交付）体现 B2 职场协商成熟度。",
        keywords: ["priority", "scope", "phase", "friday", "quality", "test", "compromise"],
      },
      {
        bot: "That phased plan sounds safer, as long as I can brief the client cleanly today. What do you need from me right now?",
        botZh: "只要我今天能体面地向客户同步方案，这个分阶段计划更稳妥。你现在需要我配合什么？",
        suggestedB2:
          "Could you confirm their top-priority format by three p.m. and hold off on any extra layout tweaks until Monday’s release stabilizes?",
        b2Note: "hold off on（暂缓）+ stabilizes（稳定上线）精准锁定保护边界。",
        keywords: ["confirm", "email", "client", "freeze", "support", "agree"],
      },
    ],
    closing:
      "Deal. Let me write that alignment email to the client now and lock your current sprint scope.",
    closingZh: "成交。我现在就给客户发对齐邮件，帮你把当前迭代范围锁住。",
  },
  {
    id: "hotel-overbooking",
    titleZh: "酒店超售房间降级沟通与补偿",
    roleZh: "住客 vs 酒店夜班值班经理",
    goalZh: "拒绝无赔偿降级，争取升级房型或全额差价+免费早餐",
    level: "B2",
    opening:
      "Welcome to Harborview Hotel. I apologize—due to a maintenance leak on the tenth floor, the quiet king suite you booked is unavailable tonight.",
    openingZh: "欢迎来到海景酒店。非常抱歉——十楼维修漏水，您预订的安静大床套房今晚无法提供。",
    turns: [
      {
        bot: "We currently only have a standard twin room facing the main street left. Would you like me to check you into that?",
        botZh: "目前只剩面向主干道的标准双床房。您看现在给您办理那间可以吗？",
        suggestedB2:
          "I specifically reserved a quiet suite for early meetings tomorrow, so a street-facing twin would only work if upgraded tomorrow plus tonight’s rate waived.",
        b2Note: "用 specifically reserved 说明损失，再用 only work if ... 提出清晰合理诉求。",
        keywords: ["quiet", "upgrade", "refund", "noise", "discount", "breakfast", "different"],
      },
      {
        bot: "I completely understand. If you take the twin just for tonight, I will waive half the rate, add complimentary breakfast, and move you to a penthouse suite tomorrow.",
        botZh:
          "我完全理解。如果您今晚先住一晚双床，我为您免除一半房费、赠送双早，明天直接升到顶层套房。",
        suggestedB2:
          "I appreciate that offer—could you also assign a room away from the elevator and confirm tomorrow’s move before ten a.m.?",
        b2Note: "顺势落定折中方案，并追加细节保障（away from the elevator）。",
        keywords: ["thank", "confirm", "quiet", "morning", "deal", "breakfast"],
      },
    ],
    closing:
      "Done—Room 412 is at the far end of the hall, and your breakfast and suite transfer are marked in the system.",
    closingZh: "已办妥——412 房在走廊最里侧，明天早餐和换套房都在系统备注好了。",
  },
  {
    id: "ecommerce-damaged-claim",
    titleZh: "海淘贵重物品破损与运费争议",
    roleZh: "买家 vs 电商售后专员",
    goalZh: "免退货运费换新或部分赔偿，拒绝“仅退代金券”条款",
    level: "B2",
    opening:
      "Hi there, thanks for reaching out to Customer Care. I reviewed the photos of your espresso grinder—it looks like the outer casing cracked in transit.",
    openingZh: "您好，感谢联系客服。我看了您发的磨豆机照片——外壳确实在运输途中开裂了。",
    turns: [
      {
        bot: "Our automated policy normally issues a twenty-dollar store credit or requires customers to pay return postage on international orders.",
        botZh: "按系统常规政策，通常只赔二十美元代金券，或者跨境退货需买家垫付运费。",
        suggestedB2:
          "Since the item arrived defective with clear unboxing photos, store credit is insufficient; I expect a prepaid return label and a full replacement.",
        b2Note:
          "Since ... insufficient; I expect ... 不卑不亢，引用开箱视频/照片证据拒绝敷衍代金券。",
        keywords: ["label", "damaged", "refund", "replace", "free", "shipping", "store credit"],
      },
    ],
    closing:
      "Given your unboxing evidence, I have overridden the rule—check your inbox for the prepaid return label and expedited replacement order.",
    closingZh: "考虑到您的开箱证据确凿，我已特批破例——请查收免运费退货单与加急补发订单。",
  },
  {
    id: "car-rental-inspection",
    titleZh: "还车刮擦责任界定与免赔沟通",
    roleZh: "租车人 vs 门店验车员",
    goalZh: "出示取车视频排除旧伤责任，避免高额账单",
    level: "B2",
    opening:
      "Hold on before signing the return slip—there is a three-inch scuff on the rear bumper that is not circled on my handheld tablet.",
    openingZh: "签还车单前请等一下——后保险杠这里有道三英寸擦痕，我平板电脑记录里没有圈出来。",
    turns: [
      {
        bot: "Without an agent signature on departure, our branch typically charges the renter’s excess deposit right away.",
        botZh: "如果出车单上没有门店人员签字标注，我们网点通常会直接先从押金扣免赔额。",
        suggestedB2:
          "Before any charge is processed, look at my walk-around video from pickup—the metadata shows that exact scuff already existed in your garage.",
        b2Note: "walk-around video（绕车查验视频）+ metadata（拍摄时间位置元数据）是强力物证表达。",
        keywords: ["video", "photo", "before", "time", "pickup", "deposit", "already"],
      },
    ],
    closing:
      "You are right, the garage lighting angle matches your pickup timestamp. I am clearing the damage flag and releasing your full deposit.",
    closingZh: "您说得对，车库光线角度与取车时间戳吻合。我这就撤销车损标记并退还全额押金。",
  },
  {
    id: "insurance-claim-appeal",
    titleZh: "保险拒赔通知书面复议沟通",
    roleZh: "投保人 vs 理赔审核专员",
    goalZh: "追问具体拒赔条款并提交补充证明重启理赔",
    level: "B2",
    opening:
      "Claims Department speaking. I see you called regarding Claim #408, which was declined under our non-urgent clinic exclusion.",
    openingZh: "理赔部您好。看到您来电询问 408 号理赔申请，该单因属于“非紧急门诊免责项”被拒。",
    turns: [
      {
        bot: "Our automated review flagged the receipt as a routine check-up rather than an emergency visit.",
        botZh: "系统自动初审把那张收据归类成了常规体检，而非急诊就诊。",
        suggestedB2:
          "That coding was misclassified: the attending physician’s note proves it was an acute infection requiring same-day labs. Where can I upload the updated code?",
        b2Note:
          "misclassified（归类错误）+ attending physician’s note（接诊医生诊断说明）精准切中申诉要点。",
        keywords: ["doctor", "note", "emergency", "appeal", "upload", "clause", "mistake"],
      },
    ],
    closing:
      "Please upload the physician’s note through your portal under Document Type: Clinical Appeal, and we will re-adjudicate within 72 hours.",
    closingZh: "请在账号中心按“临床复议凭证”类型上传医生诊断书，我们会在 72 小时内重审理赔。",
  },
  {
    id: "cross-timezone-retro",
    titleZh: "跨国团队线上复盘沟通分歧",
    roleZh: "产品经理 vs 海外研发组长",
    goalZh: "对事不对人厘清接口文档漏传原因并制定防呆机制",
    level: "B2",
    opening:
      "Glad everyone across London and Singapore could join. Let us unpack why Tuesday’s API release broke mobile checkout for two hours.",
    openingZh:
      "很高兴伦敦和新加坡同事都能上线。咱们复盘一下为什么周二的接口发布导致移动端结账中断两小时。",
    turns: [
      {
        bot: "From our end, we followed the wiki page, though maybe the staging link pointed to last month’s schema.",
        botZh: "我们这边是按维基文档做的，不过测试环境链接可能还指向了上个月的旧结构。",
        suggestedB2:
          "Rather than assigning blame, how can we add an automated schema check before deployment so stale wiki links never reach production?",
        b2Note:
          "Rather than assigning blame（不追究个人责任，聚焦系统防呆机制）是顶流工程团队话术。",
        keywords: ["blame", "check", "automate", "process", "test", "future", "prevent"],
      },
    ],
    closing:
      "Great mindset. Let us wire a pre-merge contract test into CI this week so both teams share one source of truth.",
    closingZh: "好思路。这周咱们就把合并前契约测试接进流水线，让两边共用唯一真实基线。",
  },
  {
    id: "restaurant-bill-audit",
    titleZh: "餐厅团体聚餐误收费核对",
    roleZh: "买单顾客 vs 餐厅值班经理",
    goalZh: "核对漏取消的酒水与重复服务费，得体修正账单",
    level: "B2",
    opening:
      "Here is the itemized bill for Table 9. Wait—did you notice something off with the wine pairing or service charge?",
    openingZh: "这是 9 号桌的明细账单。您看——红酒搭配和服务费那边是不是有什么不太对？",
    turns: [
      {
        bot: "Oh, our system automatically adds an 18% group gratuity for tables of six, and shows two bottles of sparkling water.",
        botZh: "哦，系统满六位自动加收 18% 团体服务费，另外单子上显示两瓶气泡水。",
        suggestedB2:
          "We were a party of five tonight, and only one bottle arrived; could you adjust the bill and keep an accurate receipt?",
        b2Note: "简明给出事实数字（party of five, only one bottle），礼貌核减误计项目。",
        keywords: ["five", "service", "wrong", "charge", "adjust", "bill", "one"],
      },
    ],
    closing: "My apologies for the mix-up! Here is the corrected receipt with both items removed.",
    closingZh: "不好意思搞混了！这是已经扣除这两项的正确账单。",
  },
  {
    id: "neighbor-noise-boundary",
    titleZh: "深夜噪音礼貌而坚定的邻里沟通",
    roleZh: "住户 vs 楼上邻居",
    goalZh: "维持邻里和气的同时明确 23 点后安静约定",
    level: "B2",
    opening:
      "Oh hey! Sorry if our music was carrying downstairs—we had a couple of friends over for dinner.",
    openingZh: "嗨你好！不好意思如果刚才音乐吵到楼下了——我们今晚留了几个朋友在家吃晚饭。",
    turns: [
      {
        bot: "I thought the hardwood floors blocked most of the bass. Was it really loud around midnight?",
        botZh: "我以为木地板能隔掉大部分低音呢。昨晚半夜真有那么响吗？",
        suggestedB2:
          "I appreciate your hosting friends, yet the bass vibrations carry right into my bedroom past eleven—could we agree on lowering volume after eleven on weeknights?",
        b2Note:
          "先共情认可对方社交需求（appreciate），再用具体的客观物理现象和清晰时间线建立边界。",
        keywords: ["eleven", "bedroom", "bass", "sleep", "work", "quiet", "agree"],
      },
    ],
    closing:
      "Totally fair—I will put felt pads under the speakers tomorrow and keep things quiet after eleven. Thanks for mentioning it nicely!",
    closingZh: "完全合理——明天我就给音箱垫上隔音垫，十一点后一定调安静。谢谢你这么友善地跟我说！",
  },
];
