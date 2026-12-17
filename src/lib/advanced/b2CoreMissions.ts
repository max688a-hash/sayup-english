export type B2Signal = {
  id: string;
  zh: string;
  patterns: RegExp[];
};

export type B2EvidenceRule = {
  id: string;
  zh: string;
  actionZh: string;
  signals: B2Signal[];
  negativePatterns: RegExp[];
  positiveExamples: string[];
  negativeExamples: string[];
};

export type B2ChoiceCheck = {
  id: string;
  type: "choice";
  focus: "gist" | "detail" | "stance" | "implied-condition" | "next-step";
  prompt: string;
  promptZh: string;
  options: string[];
  answer: number;
  explainZh: string;
};

export type B2MultiCheck = Omit<B2ChoiceCheck, "type" | "answer"> & {
  type: "multi";
  answers: number[];
};

export type B2ComprehensionCheck = B2ChoiceCheck | B2MultiCheck;

export type B2GuidedRound = {
  id: string;
  promptEn: string;
  promptZh: string;
  moveId: string;
  coachZh: string;
  retryHintZh: string;
  voiceTargets: string[];
  successEn: string;
  successZh: string;
};

export type B2CoreMission = {
  id: string;
  domain: string;
  domainZh: string;
  titleZh: string;
  outcomeZh: string;
  frictionZh: string;
  inputRefs: {
    listeningId: string;
    practicalDocId: string;
    pressureSceneId: string;
    bridgePackIds: string[];
    imageKeys: string[];
  };
  comprehensionChecks: B2ComprehensionCheck[];
  moves: B2EvidenceRule[];
  practice: {
    openingEn: string;
    openingZh: string;
    rounds: B2GuidedRound[];
    closingEn: string;
    closingZh: string;
  };
  transfer: {
    id: string;
    changeZh: string;
    bot: string;
    botZh: string;
    promptZh: string;
    rule: B2EvidenceRule;
    successBot: string;
    successBotZh: string;
    retryHintZh: string;
  };
  closure: {
    id: string;
    promptEn: string;
    promptZh: string;
    rule: B2EvidenceRule;
  };
  supportRefs: {
    grammarLessonIds: string[];
  };
};

export const B2_DIFFICULTY_LABEL = "B2 待测";
export const B2_CORE_REVISION = "r20261216a";

const sig = (id: string, zh: string, patterns: RegExp[]): B2Signal => ({
  id,
  zh,
  patterns,
});

const rule = (
  id: string,
  zh: string,
  actionZh: string,
  signals: B2Signal[],
  negativePatterns: RegExp[],
  positiveExamples: string[],
  negativeExamples: string[],
): B2EvidenceRule => ({
  id,
  zh,
  actionZh,
  signals,
  negativePatterns,
  positiveExamples,
  negativeExamples,
});

const guidedRound = (
  id: string,
  promptEn: string,
  promptZh: string,
  move: B2EvidenceRule,
  coachZh: string,
  retryHintZh: string,
  successEn: string,
  successZh: string,
): B2GuidedRound => ({
  id,
  promptEn,
  promptZh,
  moveId: move.id,
  coachZh,
  retryHintZh,
  voiceTargets: [...move.positiveExamples],
  successEn,
  successZh,
});

const flightStateRule = rule(
  "state-time-constraint",
  "只说“很着急”不足以保护关键期限，必须说清时间点和会失去什么。",
  "说明时间约束和影响",
  [
    sig("time", "时间约束", [
      /\b(tomorrow|tonight|noon|seven(?:\s+a\s*m)?|morning)\b/,
      /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})\s*(?:a\s*m|p\s*m)\b/,
    ]),
    sig("impact", "具体影响", [
      /\b(miss(?:ing)?\s+(?:my\s+)?(?:train|connection|flight|appointment)|(?:have|got)\s+(?:an?\s+)?(?:meeting|appointment)|(?:meeting|appointment)\s+(?:is\s+)?at|connection\s+(?:in|at)|train\s+(?:in|at))\b/,
      /\b(?:need|have)\s+to\s+be\s+[\s\S]{0,60}\bfor\s+work\b/,
    ]),
  ],
  [
    /\b(?:do not|don't) have any\s+(?:meetings?|appointments?|trains?|connections?)\b/,
    /\b(?:do not|don't) have (?:an?\s+)?(?:meeting|appointment)\b/,
    /\bno (meeting|appointment)\b/,
    /\bno (train|connection) to catch\b/,
  ],
  ["I may miss my train in Basel and I have a meeting at noon tomorrow."],
  ["I do not have any meeting or connection to catch."],
);

const flightAlternativeRule = rule(
  "ask-alternative-flight",
  "不主动追问替代方案，就只能被动接受对方给出的第一个时间。",
  "追问替代航班或改签方案",
  [
    sig("request", "明确提问或请求", [
      /\b(is there|are there|could you|can you|do you have|please|would you)\b/,
    ]),
    sig("alternative", "替代航班或改签方案", [
      /\b((?:another|alternative|earlier|different|next|other|later)\s+(?:available\s+)?(?:flight|connection)|rebook(?:ing)?)\b/,
    ]),
  ],
  [
    /\b(do not|don't) want (?:another|alternative) flight\b/,
    /\b(?:do not|don't)\s+rebook\b/,
    /\b(?:do not|don't)\s+(?:book|find|choose|take|put me on)\s+(?:the\s+)?(?:another|alternative|next|other|later)\s+(?:flight|connection)\b/,
    /\bno (?:another|alternative) flight\b/,
  ],
  ["Is there another flight that would get me there tomorrow morning?"],
  ["I do not want another flight."],
);

const flightCauseRule = rule(
  "establish-carrier-cause",
  "责任原因决定食宿补偿，必须用可核验证据挑战“天气原因”标签。",
  "锁定航司责任原因和证据",
  [
    sig("cause", "航司责任原因", [
      /\b(mechanical|maintenance|crew scheduling|carrier operations|aircraft maintenance|staffing|operational)\b/,
    ]),
    sig("evidence", "可核验证据", [
      /\b(dispatch code|(?:screen|board)\s+(?:showed|shows|said|says)|(?:service desk|agent|staff|airline)\s+(?:said|told|confirmed)|booking notes?|confirmation\s+(?:showed|shows|said|says))\b/,
    ]),
  ],
  [
    /\b(not|no|wasn't|was not)\s+(?:a\s+)?(?:mechanical|staffing|operational)\b/,
    /\bjust bad weather\b/,
  ],
  [
    "The service desk said a crew scheduling problem caused this delay, so this is carrier operations rather than weather.",
  ],
  ["It was just bad weather, so the airline owes me a hotel."],
);

const flightCareRule = rule(
  "negotiate-care-conditions",
  "接受方案时必须同步锁定条件，否则住宿、接驳或座位仍可能落空。",
  "协商食宿接驳和座位条件",
  [
    sig("condition", "条件句", [
      /\b(provided\s+(?:that\s+)?[\s\S]{0,90}(?:included?|confirmed?)|as long as|on condition|if\s+(?:you|the)\s+(?:can|could|include|confirm|provide))\b/,
    ]),
    sig("care", "食宿、接驳或座位照料", [
      /\b(hotel|meals?|shuttle|confirmed seat|voucher|transport)\b/,
    ]),
  ],
  [
    /\b(do not|don't) accept\b/,
    /\bno (hotel|meal|shuttle|voucher)\b/,
    /\b(?:hotel|shuttle|transport|voucher|meals?|confirmed seat)\s+(?:is|was|are)?\s*(?:not|isn't|aren't)\s+included\b/,
  ],
  [
    "That would work, provided shuttle transport and a confirmed seat on the seven a.m. flight are included.",
  ],
  ["That would work.", "I do not accept the hotel voucher."],
);

const flightWrittenRule = rule(
  "confirm-written-arrangement",
  "口头承诺容易事后争议，最终安排必须留下书面凭证。",
  "要求书面确认最终安排",
  [
    sig("request", "明确提问或请求", [/\b(could you|can you|please|would you|i would like)\b/]),
    sig("writing", "书面形式", [/\b(in writing|written confirmation|email\s+(?:me|us)|voucher)\b/]),
    sig("confirm", "确认对象", [
      /\b(verify|confirm|put\s+(?:that|it)|send\s+(?:me|us)|check|email\s+(?:me|us))\b/,
    ]),
  ],
  [
    /\b(do not|don't) need (anything )?in writing\b/,
    /\b(do not|don't) need (any )?written confirmation\b/,
    /\bno written confirmation\b/,
    /\b(?:do not|don't)\s+(?:email|send|provide|put|confirm|verify)\s+(?:me\s+)?(?:the\s+)?(?:voucher|written confirmation|confirmation|arrangement|it|that)\b(?!\s+verbally)/,
    /\bnothing in writing\b/,
    /\b(?:send|email)\s+me\s+no\s+(?:voucher|written confirmation|email)\b/,
    /\b(?:do not|don't) need (?:a\s+)?voucher\b/,
  ],
  [
    "Could you verify in writing whether my checked luggage transfers automatically?",
    "Could you put that in writing?",
  ],
  [
    "I do not need anything in writing.",
    "I do not need written confirmation, but could you email me the voucher?",
    "Please do not email the voucher.",
  ],
);

const bankDenyRule = rule(
  "deny-unauthorized-charges",
  "模糊的“不是我”不够，必须明确否认交易并给出卡片未离身等证据。",
  "明确否认未授权交易",
  [
    sig("denial", "否认授权", [
      /\b(neither charge|did not authorize|didn't authorize|not authorized|never authorized)\b/,
    ]),
    sig("evidence", "持卡或位置证据", [
      /\b(physical card\s+(?:is|was|has)?\s*(?:with me|in my wallet|never left my wallet)|never left my wallet|at home|in toronto|at the office|at work)\b/,
    ]),
  ],
  [
    /\bi authorized\s+(?:the|both|these|it|them)\b/,
    /\bboth charges were mine\b/,
    /\bphysical card (?:is|was)?\s*not with me\b/,
    /\bnot in my wallet\b/,
    /\bcard (?:is|was)?\s*(?:lost|stolen|missing)\b/,
    /\bno longer (?:with me|in my wallet)\b/,
  ],
  [
    "Neither charge was authorized by me; my physical card has never left my wallet and I have been at home all week.",
  ],
  ["I authorized both charges."],
);

const bankCreditRule = rule(
  "request-credit-replacement",
  "只冻结旧卡会影响生活，必须同时要求临时入账和安全补卡。",
  "要求临时入账和补卡",
  [
    sig("request", "明确请求", [/\b(please|could you|can you|i would like|i'd like)\b/]),
    sig("credit", "临时入账", [
      /\b(?:issue|provide|give me|approve|receive|get|need)\s+(?:a\s+)?(?:provisional|temporary) credit\b/,
    ]),
    sig("replacement", "补卡或换新卡", [
      /\b(?:expedite|send|order|issue|get|need)\s+(?:me\s+)?(?:a\s+)?(?:replacement|new) card\b/,
    ]),
  ],
  [
    /\bkeep the old card active\b/,
    /^(?:please\s+)?cancel the investigation\b/,
    /\b(?:but|and|then|so|you should|i want you to)\s+cancel the investigation\b/,
    /\b(?:do not|don't)\s+(?:issue|provide|give me)\s+(?:a\s+)?(?:temporary|provisional) credit\b/,
    /\b(?:do not|don't)\s+need\s+(?:a\s+)?(?:temporary|provisional) credit\b/,
    /\bno replacement card\b/,
    /\b(?:do not|don't)\s+need\s+(?:a\s+)?(?:replacement|new) card\b/,
    /\b(?:do not|don't)\s+(?:send|order|issue)\s+(?:me\s+)?(?:a\s+)?(?:replacement|new) card\b/,
  ],
  [
    "Please issue a provisional credit during the investigation and expedite a replacement card to my verified billing address.",
  ],
  ["Please cancel the investigation and keep the old card active."],
);

const bankRecurringRule = rule(
  "ask-recurring-payments",
  "换卡不等于自动付款都会正确处理，必须问清订阅和周期付款影响。",
  "追问周期付款影响",
  [
    sig("question", "疑问句形式", [/\b(will|would|could|does|is there|can you)\b/]),
    sig("recurring", "周期付款或订阅", [
      /\b(recurring payments?|subscriptions?|automatic payments?|rent\s+(?:payment|charge))\b/,
    ]),
    sig("effect", "影响追问", [/\b(stop|affect|continue|linked|cancel)\b/]),
  ],
  [/\bi am sure\b/, /\bguaranteed to stop\b/],
  ["Will blocking the card automatically stop every recurring payment linked to it?"],
  ["I am sure every recurring payment will stop automatically."],
);

const bankCaseRule = rule(
  "confirm-case-documents",
  "没有案件号和材料清单，后续举证和追踪都会失焦。",
  "确认案件号和所需材料",
  [
    sig("request", "明确请求", [/\b(could you|can you|please|send me|email me)\b/]),
    sig("case", "案件或参考号", [
      /\b(?:send|email|give|provide|confirm)\s+(?:me\s+)?(?:the\s+)?(?:case|reference) number\b/,
    ]),
    sig("documents", "所需材料", [
      /\b(?:documents?|statements?|receipts?)\s+(?:you need|needed|required)\b/,
      /\b(?:send|email|provide|upload|explain)\b[\s\S]{0,40}\b(?:documents?|statements?|receipts?|secure message)\b/,
    ]),
  ],
  [
    /\b(do not|don't) need (a )?(case|reference) number\b/,
    /\b(?:do not|don't)\s+(?:send|email|provide|give me)\s+(?:me\s+)?(?:the\s+)?(?:case number|reference number|documents?|statements?|receipts?)\b/,
    /\bno (case number|reference number|documents)\b/,
  ],
  [
    "Could you send me the case number and explain which documents you need?",
    "Please email me the reference number and the documents you need.",
  ],
  ["I do not need a case number."],
);

const medSymptomsRule = rule(
  "quantify-symptoms",
  "症状和持续时间决定分诊优先级，不能只说自己不舒服。",
  "量化症状和持续时间",
  [
    sig("symptom", "症状", [/\b(pain|fever|swallowing|throat|hives|swelling)\b/]),
    sig("duration-or-score", "持续时间或疼痛分数", [
      /\b(?:started\s+(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:minutes?|hours?|days?)\s+ago|for\s+(?:a\s+couple\s+of|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(?:minutes?|hours?|days?)|since\s+(?:yesterday|this morning|last night|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|out of ten|around\s+(?:one|two|three|four|five|six|seven|\d+))\b/,
    ]),
  ],
  [/\bfeel fine\b/, /\bnothing hurts\b/],
  ["The throat pain started two hours ago, and swallowing water feels sharp."],
  ["I feel fine and nothing hurts."],
);

const medAllergyRule = rule(
  "disclose-allergy",
  "过敏史必须连同药物和具体反应一起说，否则仍可能用错药。",
  "披露药物过敏史和反应",
  [
    sig("allergy", "过敏史", [
      /\b(?:i have|i've|i am|i'm|my|documented|known)\b[\s\S]{0,45}\b(?:allergy|allergic)\b/,
      /\b(?:allergy|allergic)\s+to\b/,
    ]),
    sig("drug", "相关药物", [/\b(penicillin|amoxicillin|antibiotics?)\b/]),
    sig("reaction", "具体反应", [/\b(hives|lip swelling|rash|swelling)\b/]),
  ],
  [/\bnot allergic\b/, /\bno allergy\b/],
  ["I have a documented allergy to penicillin; it triggers hives and lip swelling."],
  ["I am not allergic to any antibiotics."],
);

const medMedicationRule = rule(
  "disclose-current-medication",
  "当前用药会影响相互作用判断，漏报可能带来用药风险。",
  "披露当前用药",
  [
    sig("medication", "当前用药或补剂", [
      /\b(blood pressure tablets?|medication|medicine|supplements?|tablets?)\b/,
      /\b(?:i take|i am taking|i'm taking|i use|am on)\s+[a-z][a-z0-9-]*\b/,
    ]),
    sig("frequency", "服用频率", [
      /\b(every morning|daily|every day|currently take|i take|i am taking|am on)\b/,
    ]),
  ],
  [
    /\bnever take\b/,
    /\bno (medication|medicine|medications|tablets?|supplements?)\b/,
    /\b(?:do not|don't) take (?:any\s+)?(?:medication|medicine|medications|tablets?|supplements?)\b/,
  ],
  ["I take blood pressure tablets every morning."],
  ["I never take any medicine, including the blood pressure tablets I was prescribed."],
);

const medRiskRule = rule(
  "answer-risk-screening",
  "疼痛分数低不等于安全，必须准确回答呼吸等危险信号。",
  "回答分诊风险筛查",
  [
    sig("pain-score", "疼痛分数", [
      /\b(pain\s+(?:is|sits|feels)?\s*(?:around|at)?\s*(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9])(?!\s+(?:minutes?|hours?|days?))|(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9])\s+out of\s+(?:ten|10))\b/,
    ]),
    sig("breathing", "呼吸状态", [
      /\b(breathing\s*(?:is|feels|seems)?\s*(?:steady|normal|fine|clear|okay|ok|tight|difficult|hard)|trouble breathing|shortness of breath|can(?:not|'t)\s+breathe|breathe\s+(?:normally|fine|easily))\b/,
    ]),
  ],
  [
    /\b(?:cannot|can't)\s+breathe\b[\s\S]{0,80}\b(?:not urgent|can wait)\b/,
    /\b(?:trouble breathing|shortness of breath)\b[\s\S]{0,80}\b(?:not urgent|can wait)\b/,
    /\bbreathing\s*(?:is|feels|seems)\s*(?:tight|difficult|hard)\b[\s\S]{0,80}\b(?:not urgent|can wait)\b/,
  ],
  [
    "The pain sits around five, and my breathing is steady, though swallowing water still feels sharp.",
    "My pain is 5 out of 10 and my breathing feels normal.",
  ],
  [
    "I cannot breathe at all, but it is not urgent.",
    "My pain is five hours old and breathing is a word I know.",
  ],
);

const medSafeUseRule = rule(
  "ask-safe-use",
  "拿到药不等于会安全使用，必须问清用法、副作用和急救边界。",
  "追问安全用药方法",
  [
    sig("question", "安全提问", [
      /\b(could you explain|what should i do|how should i take|when should|can you explain|what side effects|what happens if)\b/,
    ]),
    sig("safety", "用药安全、副作用或急救", [
      /\b(side effects?|reaction|trouble breathing|emergency|new medicine|take it)\b/,
    ]),
  ],
  [/\bwhatever antibiotic\b/, /\bno questions\b/, /\bnothing about\b/],
  [
    "Could you explain how I should take it and what to do if I experience a side effect?",
    "What side effects should I watch for with the new medicine?",
  ],
  ["I will just take whatever antibiotic is easiest."],
);

const medSafetyPlanRule = rule(
  "confirm-safety-plan",
  "离院前必须复述安全计划，确认过敏记录、急救信号和新药确认步骤。",
  "确认用药安全计划",
  [
    sig("emergency", "急救行动", [
      /\b(?:i will|i should|i need to)\s+(?:seek|call|get|go to)\b[\s\S]{0,50}\b(?:emergency|ambulance)\b/,
      /\b(?:seek emergency medical help|call emergency services|call an ambulance|go to the emergency room)\b/,
    ]),
    sig("record", "过敏记录", [
      /\b(?:keep|maintain|carry|update)\s+(?:a\s+)?(?:written record|written allergy record|record of the allergy|allergy record)\b/,
    ]),
    sig("check-first", "用新药前先确认", [
      /\b(?:ask|check)\s+before\s+(?:taking|trying|using)\s+(?:any\s+)?(?:new\s+)?(?:medicine|medication)\b/,
      /\bbefore taking any new medicine\b/,
    ]),
  ],
  [
    /\bwait for a routine appointment\b/,
    /\bnot seek emergency\b/,
    /\bnever ask before\b/,
    /\bdo not ask before\b/,
    /\bno written (?:allergy )?record\b/,
  ],
  [
    "I will seek emergency medical help if my lips swell or breathing becomes difficult, keep a written allergy record, and ask before taking any new medicine.",
  ],
  ["If my lips swell, I will wait for a routine appointment."],
);

const flightTransferRule = rule(
  "weather-duty-of-care",
  "天气可能排除现金赔偿，但不等于取消过夜食宿照料责任。",
  "区分现金赔偿与基本照料",
  [
    sig("weather-or-storm", "天气或风暴原因", [/\b(weather|storm|wind|snow)\b/]),
    sig("limits-cash-compensation", "现金赔偿受限", [
      /\b(?:may\s+)?(?:rule out|exclude|mean no|means no)\s+cash compensation\b/,
    ]),
    sig("care-continues", "转折或持续责任", [/\b(?:but|yet|still|even though|remains|must)\b/]),
    sig("request-care", "继续要求基本照料", [
      /\b(?:could you|can you|please)\b[\s\S]*\b(?:confirm|provide|cover)\b[\s\S]*\b(?:meal|hotel|shuttle|care|accommodation)\b/,
      /\b(?:confirm|provide|cover)\b[\s\S]{0,80}\b(?:meal|hotel|shuttle|care|accommodation)\b[\s\S]{0,80}\b(?:could you|can you|please)\b/,
    ]),
    sig("written-or-details", "书面或细节确认", [/\b(in writing|written|email|details)\b/]),
  ],
  [
    /\byou owe me cash compensation\b/,
    /\b(?:do not|don't)\s+(?:confirm|provide|cover)\s+(?:the\s+)?(?:meal|hotel|shuttle|care|accommodation)\b(?!\s+(?:care\s+)?verbally)/,
  ],
  [
    "I understand the storm may rule out cash compensation, but since we are stuck overnight, could you still confirm meal and hotel care in writing?",
  ],
  ["Because it was mechanical, you owe me cash compensation."],
);

const flightClosureRule = rule(
  "flight-rebook-care-closure-rule",
  "最终复述必须锁住时间、照料、行李和书面凭证。",
  "复述最终出行安排",
  [
    sig("flight-time", "航班时间", [/\b(seven(?:\s+a\s*m)?|7(?:\s*a\s*m)?)\b/]),
    sig("hotel-or-shuttle", "酒店或接驳", [
      /\b(?:hotel|shuttle)\b[\s\S]{0,45}\b(?:confirmed|included|covered|arranged|booked)\b/,
      /\b(?:confirmed|included|covered|arranged|booked)\b[\s\S]{0,45}\b(?:hotel|shuttle)\b/,
      /\b(?:have|got)\s+(?:a\s+)?(?:hotel|shuttle)\b/,
    ]),
    sig("luggage", "行李转运", [
      /\b(?:luggage|baggage|suitcase|bag)\b[\s\S]{0,40}\b(?:transfers?|transferred|checked through|moves?)\b/,
      /\b(?:transfers?|transferred|checked through)\b[\s\S]{0,40}\b(?:luggage|baggage|suitcase|bag)\b/,
    ]),
    sig("written", "书面确认", [/\b(in writing|written|email|voucher)\b/]),
  ],
  [
    /\bnot rebooked\b/,
    /\bnot confirmed\b/,
    /\bno (hotel|shuttle)\b/,
    /\b(?:hotel|shuttle)\s+(?:is|was|are)?\s*(?:not|isn't|aren't)\s+(?:confirmed|included|covered|arranged|booked)\b/,
    /\b(?:luggage|baggage|suitcase|bag) is missing\b/,
    /\b(?:luggage|baggage|suitcase|bag)\s+(?:does not|did not|will not|won't)\s+(?:transfer|transfers|be transferred|check through)\b/,
    /\bno written confirmation\b/,
    /\bno (email|voucher)\b/,
    /\bnothing in writing\b/,
  ],
  [
    "I am rebooked on the seven a.m. flight. The hotel and shuttle are confirmed in writing, and my checked luggage transfers automatically.",
  ],
  ["I am rebooked tomorrow. Everything else is fine."],
);

const bankTransferRule = rule(
  "mixed-authorization",
  "授权交易和未授权交易必须分开处理，不能为了省事全部否认。",
  "区分授权与未授权交易",
  [
    sig("authorized-part", "本人授权交易", [
      /\b(?:the\s+)?(?:(?:twelve|12)[ -]dollar\s+)?subscription\s+(?:was|is)\s+(?:mine|authorized)\b/,
      /\bi (?:made|authorized)\s+(?:the\s+)?subscription\b/,
    ]),
    sig("unauthorized-part", "未授权交易", [
      /\b(?:the\s+)?(?:(?:six hundred|600)[ -]dollar\s+)?electronics charge\s+(?:was|is)\s+(?:not mine|unauthorized|not authorized)\b/,
      /\bi (?:did not|didn't)\s+(?:make|authorize)\s+(?:the\s+)?electronics charge\b/,
      /\b(?:but\s+)?(?:did not|didn't)\s+(?:make|authorize)\s+(?:the\s+)?electronics charge\b/,
      /\b(?:but\s+)?not\s+(?:the\s+)?electronics charge\b/,
    ]),
    sig("dispute-only-unknown", "只争议未授权交易", [
      /\b(?:dispute\s+(?:only|just)|only\s+dispute)\b/,
    ]),
  ],
  [
    /\bnever made any of these charges\b/,
    /\ball charges were unauthorized\b/,
    /\bsubscription\s+(?:was|is)\s+(?:not mine|unauthorized|not authorized)\b/,
    /\belectronics charge\s+(?:was|is)\s+not unauthorized\b/,
  ],
  [
    "The twelve-dollar subscription was mine, but the six-hundred-dollar electronics charge was not mine; please dispute only that transaction.",
    "The 12-dollar subscription was mine, but the 600-dollar electronics charge was not mine; please dispute only that transaction.",
  ],
  [
    "I never made any of these charges, including the subscription.",
    "The twelve-dollar subscription was not mine, and the six-hundred-dollar electronics charge was not mine either; please dispute only that transaction.",
    "The twelve-dollar subscription was mine, but the six-hundred-dollar electronics charge was not unauthorized; please dispute only that transaction.",
  ],
);

const bankClosureRule = rule(
  "bank-fraud-dispute-closure-rule",
  "最终复述必须锁住卡状态、案件号、入账或审核时间和下一步。",
  "复述盗刷争议结果",
  [
    sig("card-blocked-or-replaced", "旧卡冻结或补卡", [
      /\b(?:old card is blocked|replacement is on the way|new card is coming|replacement card is coming)\b/,
    ]),
    sig("dispute-or-case", "争议或案件号", [/\b(dispute|case number)\b/]),
    sig("credit-or-review-date", "临时入账或审核时间", [/\b(provisional credit|review date)\b/]),
    sig("next-step", "下一步行动", [
      /\bi will\s+(?:watch|check|send|upload|call|confirm|monitor)\b/,
      /\b(?:watch for|check|send|upload)\s+(?:the|my|any)\b/,
    ]),
  ],
  [
    /\bnot blocked\b/,
    /\bno replacement\b/,
    /\breplacement is not coming\b/,
    /\bnew card is not coming\b/,
    /\bno dispute\b/,
    /\bno case number\b/,
    /\bno (provisional credit|review date)\b/,
  ],
  [
    "The old card is blocked, a replacement is on the way, and I have the dispute case number. I will watch for the provisional credit and the review date.",
  ],
  ["The card issue is solved."],
);

const medTransferRule = rule(
  "breathing-escalation",
  "低疼痛分数不能掩盖呼吸或肿胀恶化，这类变化必须升级。",
  "升级呼吸或肿胀风险",
  [
    sig("breathing-tight-or-swelling", "呼吸发紧或嘴唇肿胀", [
      /\b(breathing is getting tight|breathing is getting tighter|breathing feels tight|breathing feels tighter|breathing is tight|breathing is becoming tight|trouble breathing|shortness of breath|can(?:not|'t)\s+breathe|lip is swelling|lips swell|lips are swelling)\b/,
    ]),
    sig("urgent-help", "紧急帮助", [
      /\b(urgent help|emergency medical help|seek emergency|call emergency services|call an ambulance|go to the emergency room|need help now|immediately)\b/,
    ]),
    sig("not-routine-wait", "低疼痛与高风险的对比", [/\b(but|although|even though)\b/]),
  ],
  [/\bcan wait for a routine appointment\b/, /\bnot urgent\b/],
  [
    "The pain is only four, but my breathing is getting tight and my lip is swelling, so I need urgent help now.",
  ],
  ["I am fine because the pain is only four; I can wait for a routine appointment."],
);

const medClosureRule = rule(
  "medical-allergy-triage-closure-rule",
  "最终复述必须同时覆盖过敏、当前用药、急救信号和新药确认。",
  "复述用药安全计划",
  [
    sig("allergy", "过敏史", [/\b(allergy|allergic)\b/]),
    sig("medication", "当前用药", [/\b(blood pressure|medication|medicine|tablets?)\b/]),
    sig("emergency-signs", "急救信号", [
      /\b(?:i will|i should|i need to)\s+(?:seek|call|get|go to)\b[\s\S]{0,50}\b(?:emergency|ambulance)\b/,
      /\b(?:seek emergency medical help|call emergency services|call an ambulance|go to the emergency room)\b/,
    ]),
    sig("safe-next-step", "用新药前确认", [
      /\b(?:ask|check)\s+before\s+(?:taking|trying|using)\s+(?:any\s+)?(?:new\s+)?(?:medicine|medication)\b/,
      /\bbefore taking any new medicine\b/,
      /\b(?:keep|maintain|carry|update)\s+(?:a\s+)?(?:written allergy record|written record)\b/,
    ]),
  ],
  [
    /\bnot seek emergency\b/,
    /\bno allergy\b/,
    /\bnot allergic\b/,
    /\bno (medication|medicine|medications|tablets?)\b/,
    /\b(?:do not|don't) take (?:any\s+)?(?:medication|medicine|medications|tablets?)\b/,
    /\bnever ask before\b/,
    /\bdo not ask before\b/,
    /\bno written (?:allergy )?record\b/,
  ],
  [
    "I will seek emergency medical help if my lips swell or breathing becomes difficult, keep a written allergy record, and ask before taking any new medicine.",
  ],
  ["I will ask before taking medicine."],
);

export const flightRebookCare: B2CoreMission = {
  id: "flight-rebook-care",
  domain: "travel",
  domainZh: "出行与住宿变故",
  titleZh: "航班延误改签与食宿补偿",
  outcomeZh: "比较改签、餐券、酒店和行李转运方案，锁定最终安排并要求书面确认。",
  frictionZh: "航司先把原因归为天气，补偿责任、早餐范围和行李转运都存在不确定。",
  inputRefs: {
    listeningId: "nat-b2-flight-rebook",
    practicalDocId: "prac-flight-eu",
    pressureSceneId: "flight-compensation",
    bridgePackIds: ["l-b1-104"],
    imageKeys: ["airport-board", "airport-gate", "airport-suitcase"],
  },
  comprehensionChecks: [
    {
      id: "flight-main-problem",
      type: "choice",
      focus: "gist",
      prompt: "What is the main problem the traveler must solve?",
      promptZh: "旅客必须解决的核心问题是什么？",
      options: [
        "He wants to complain about airport food",
        "A delayed flight puts his connection and noon meeting at risk",
        "He needs help choosing a vacation destination",
      ],
      answer: 1,
      explainZh: "核心问题是延误影响换乘和中午会议。",
    },
    {
      id: "flight-why-alternative",
      type: "choice",
      focus: "detail",
      prompt: "Why does the traveler need an alternative flight?",
      promptZh: "旅客为什么需要寻找替代航班？",
      options: [
        "He wants to change to a different destination.",
        "His checked suitcase has already been lost.",
        "He may miss his train connection and has a meeting at noon.",
      ],
      answer: 2,
      explainZh: "他可能错过换乘，而且中午有会议。",
    },
    {
      id: "flight-uncertain-detail",
      type: "choice",
      focus: "implied-condition",
      prompt: "Which detail is still uncertain after the voucher is checked?",
      promptZh: "查看酒店凭证后，哪个细节仍不确定？",
      options: [
        "Whether breakfast is included",
        "Whether a hotel voucher is offered",
        "Which door the shuttle leaves from",
      ],
      answer: 0,
      explainZh: "凭证没有说明早餐，接驳门已说明。",
    },
    {
      id: "flight-care-factors",
      type: "multi",
      focus: "implied-condition",
      prompt: "Which facts can affect care or accommodation responsibility?",
      promptZh: "哪些事实会影响餐饮、住宿等照料责任？请选择所有正确项。",
      options: [
        "The traveler prefers a window seat",
        "The cause may be carrier operations or maintenance rather than only weather",
        "The delay leaves the traveler stuck overnight",
        "The booking and voucher terms still control what is included",
      ],
      answers: [1, 2, 3],
      explainZh: "责任归属、过夜影响和凭证条款都影响结果，座位偏好不影响。",
    },
    {
      id: "flight-bag-next-step",
      type: "choice",
      focus: "next-step",
      prompt: "What should the traveler do about the checked bag?",
      promptZh: "旅客下一步应如何处理托运行李？",
      options: [
        "Collect the suitcase without asking",
        "Confirm the bag tag at the boarding desk",
        "Buy a new suitcase",
      ],
      answer: 1,
      explainZh: "听力中客服要求在登机柜台核对行李牌。",
    },
  ],
  moves: [
    flightStateRule,
    flightAlternativeRule,
    flightCauseRule,
    flightCareRule,
    flightWrittenRule,
  ],
  practice: {
    openingEn: "Your Zurich flight is delayed four hours, and the service desk is about to close.",
    openingZh: "你飞往苏黎世的航班延误了四小时，服务台马上要下班。",
    rounds: [
      guidedRound(
        "flight-rebook-care-r1",
        "Before I search for options, what deadline matters most tonight?",
        "今晚在查找方案前，哪个截止时间最关键？",
        flightStateRule,
        "先说明具体时间和会失去什么，不要只说“我很着急”。",
        "还缺少时间约束或具体影响。说清是火车、换乘、会议还是其他截止时间。",
        "Thanks. I will prioritize options that protect your noon meeting and Basel connection.",
        "谢谢。我会优先找能保住中午会议和巴塞尔换乘的方案。",
      ),
      guidedRound(
        "flight-rebook-care-r2",
        "The system shows a direct seat tomorrow morning at seven, but I have not checked other connections yet.",
        "系统显示明早七点还有一班直飞座位，但我还没有查其他转机方案。",
        flightAlternativeRule,
        "要用疑问句主动追问替代航班或改签方案，不要只回答“要”或“不要”。",
        "还缺少明确请求或替代航班。可以问是否还有别的航班、转机或更早方案。",
        "I can check the seven a.m. nonstop and any earlier alternative that fits.",
        "我可以查早上七点的直飞，以及任何合适的更早替代方案。",
      ),
      guidedRound(
        "flight-rebook-care-r3",
        "If this was weather-related, we normally do not cover hotels.",
        "如果这是天气原因造成的，我们通常不负责酒店。",
        flightCauseRule,
        "不要直接接受“天气原因”；用屏幕、调度代码或工作人员说法锁定机械、维护或机组调度原因。",
        "还缺少航司责任原因或可核验证据。说明是谁说的、屏幕显示什么或调度代码是什么。",
        "You are right to ask me to verify the cause rather than accept the weather label.",
        "你要求我核实原因而不是直接接受“天气”说法，这是对的。",
      ),
      guidedRound(
        "flight-rebook-care-r4",
        "The booking notes confirm a crew scheduling hold. I can offer a partner hotel ten minutes away.",
        "预订记录确认是机组调度保留。我可以提供十分钟车程外的合作酒店。",
        flightCareRule,
        "可以接受，但必须用条件句把接驳车、餐券或确认座位一起锁住。",
        "还缺少条件句或照料事项。用 provided、as long as 或 if 说清必须包含什么。",
        "Understood. I will note shuttle transport and a confirmed seven a.m. seat as conditions.",
        "明白。我会把接驳车和明早七点确认座位记录为条件。",
      ),
      guidedRound(
        "flight-rebook-care-r5",
        "I can print the boarding pass and hotel voucher now. Is there anything else you want confirmed?",
        "我现在可以打印登机牌和酒店券。你还有什么要确认的吗？",
        flightWrittenRule,
        "最后必须要求书面确认，对象可以是酒店、登机牌、行李转运或最终安排。",
        "还缺少明确请求、书面形式或确认对象。别只堆 voucher、confirm、writing 这些词。",
        "Yes. I will provide written confirmation for the hotel, boarding pass and luggage transfer.",
        "可以。我会提供酒店、登机牌和行李转运的书面确认。",
      ),
    ],
    closingEn:
      "Your seat on the seven a.m. flight is confirmed. The hotel voucher and shuttle details are written on your itinerary, and your checked baggage will transfer automatically.",
    closingZh: "你早上七点航班的座位已确认。酒店券和接驳车细节已写在行程单上，托运行李会自动转运。",
  },
  transfer: {
    id: "flight-rebook-care-transfer",
    changeZh:
      "条件变化：延误原因从机械检修改成严重风暴，现金赔偿可能不适用，但过夜基本照料仍需确认。",
    bot: "Actually, the dispatch notes now say the delay was caused by a severe storm, not maintenance. Cash compensation may not apply.",
    botZh: "实际上，调度记录现在显示延误由严重风暴造成，不是机械维护。现金赔偿可能不适用。",
    promptZh:
      "请调整你的回应：承认恶劣天气可能排除现金赔偿，但仍要求确认餐饮、住宿或接驳等基本照料，并要求书面细节。",
    rule: flightTransferRule,
    successBot:
      "You are right. Duty of care still applies, and I will confirm the meal and hotel arrangements in writing.",
    successBotZh: "你说得对。基本照料责任仍然适用，我会书面确认餐饮和酒店安排。",
    retryHintZh:
      "需要同时提到天气或风暴、现金赔偿受限、基本照料仍然适用、继续要求基本照料、书面或邮件确认。",
  },
  closure: {
    id: "flight-rebook-care-closure",
    promptEn:
      "Summarize your final travel arrangement, including the flight time, care provision, baggage transfer, and written confirmation.",
    promptZh: "请复述最终出行安排，必须包括航班时间、食宿或接驳、行李转运和书面确认。",
    rule: flightClosureRule,
  },
  supportRefs: {
    grammarLessonIds: ["gr-conditionals-b2", "gr-reported-speech", "gr-word-order-questions"],
  },
};

export const bankFraudDispute: B2CoreMission = {
  id: "bank-fraud-dispute",
  domain: "money",
  domainZh: "金钱、账户与消费维权",
  titleZh: "银行卡盗刷冻结与拒付",
  outcomeZh: "冻结旧卡，核对异常交易，发起争议，确认临时入账、补卡和案件号。",
  frictionZh: "持卡在身不等于没有远程盗刷，周期性付款、临时入账资格和审核时间都有条件。",
  inputRefs: {
    listeningId: "nat-b2-bank-freeze",
    practicalDocId: "prac-bank-fraud-notice",
    pressureSceneId: "bank-fraud-dispute",
    bridgePackIds: ["l-b2-105"],
    imageKeys: ["bank-card", "bank-counter", "bank-receipt"],
  },
  comprehensionChecks: [
    {
      id: "bank-main-problem",
      type: "choice",
      focus: "gist",
      prompt: "What is the main problem the cardholder must resolve?",
      promptZh: "持卡人必须解决的核心问题是什么？",
      options: [
        "He forgot his online banking password",
        "He wants investment advice",
        "Two unauthorized overseas charges must be disputed while credit, replacement and next steps are clarified",
      ],
      answer: 2,
      explainZh: "核心问题是未授权交易争议及后续资金安全安排。",
    },
    {
      id: "bank-remote-misuse",
      type: "choice",
      focus: "detail",
      prompt:
        "Why can the cardholder dispute the charges even though the physical card is still with him?",
      promptZh: "实体卡仍在身边，为什么仍可能对交易提出争议？",
      options: [
        "A physical card prevents all fraud",
        "Remote misuse can still occur",
        "Every overseas charge is automatically a mistake",
      ],
      answer: 1,
      explainZh: "实体卡在身边不排除远程盗用。",
    },
    {
      id: "bank-not-guaranteed",
      type: "multi",
      focus: "implied-condition",
      prompt: "Which statements are true about recurring payments and temporary credit?",
      promptZh: "关于周期性付款和临时入账，哪些说法正确？请选择所有正确项。",
      options: [
        "Blocking the card guarantees every recurring payment stops",
        "Some recurring payments may need review with the bank or merchant",
        "Temporary credit is guaranteed before Friday in every case",
        "Temporary credit eligibility and timing depend on the account, investigation and rules",
      ],
      answers: [1, 3],
      explainZh: "两者都不是无条件保证。",
    },
    {
      id: "bank-case-message",
      type: "choice",
      focus: "next-step",
      prompt: "What should the secure message include after the dispute is opened?",
      promptZh: "争议提交后，安全消息里应包括什么？",
      options: [
        "Only a marketing survey",
        "The old card PIN",
        "The case number, next steps and an estimated review date",
      ],
      answer: 2,
      explainZh: "案件号、后续步骤和预计审核日期是必要收束信息。",
    },
    {
      id: "bank-next-actions",
      type: "multi",
      focus: "next-step",
      prompt: "What should the cardholder do next?",
      promptZh: "持卡人接下来应该做什么？请选择所有正确项。",
      options: [
        "Review statements for other unrecognized transactions",
        "Ignore future statements because the card is blocked",
        "Review subscriptions and contact merchants where needed",
        "Keep using the old card online",
      ],
      answers: [0, 2],
      explainZh: "要继续核对账单和订阅，不能因冻结旧卡就放弃后续检查。",
    },
  ],
  moves: [bankDenyRule, bankCreditRule, bankRecurringRule, bankCaseRule],
  practice: {
    openingEn:
      "Good afternoon, Fraud Prevention Desk. I see two unfamiliar overseas transactions from last night.",
    openingZh: "下午好，这里是反欺诈预防中心。我看到昨晚有两笔你不熟悉的境外交易。",
    rounds: [
      guidedRound(
        "bank-fraud-dispute-r1",
        "Can you verify your location and whether you authorized either charge?",
        "你能核实一下自己所在的位置，以及是否授权过其中任何一笔交易吗？",
        bankDenyRule,
        "先明确否认两笔交易，并给出实体卡未离身或本人位置证据；不要只说“我不知道”。",
        "还缺少否认授权或持卡/位置证据。要说清哪笔未授权，以及为什么不是你操作。",
        "Thank you. I will treat both transactions as disputed and note that the physical card stayed with you.",
        "谢谢。我会把两笔交易都按争议处理，并记录实体卡一直在你身边。",
      ),
      guidedRound(
        "bank-fraud-dispute-r2",
        "I have blocked the old card. The investigation takes five business days. How would you like us to proceed?",
        "我已冻结旧卡。调查需要五个工作日。你希望我们接下来怎么处理？",
        bankCreditRule,
        "冻结旧卡后还要继续争取资金可用性：同时要求临时入账和补卡，不要只接受等待。",
        "还缺少明确请求、临时入账或补卡。两个要求都要说出来。",
        "I will submit the temporary credit request and expedite the replacement card to your verified address.",
        "我会提交临时入账申请，并把补卡加急寄到你的验证账单地址。",
      ),
      guidedRound(
        "bank-fraud-dispute-r3",
        "Before we finish, do you have any concern about payments linked to the old card?",
        "结束前，你担心旧卡关联的付款会受到影响吗？",
        bankRecurringRule,
        "这里要追问周期付款或订阅会受什么影响，不要把冻结卡片当成一切自动处理。",
        "还缺少疑问句、周期付款对象或影响追问。问清会不会停止、继续或需要商户处理。",
        "Good question. We will review recurring payments rather than assume they all stop.",
        "问得好。我们会核查周期性付款，而不是假设它们都会自动停止。",
      ),
      guidedRound(
        "bank-fraud-dispute-r4",
        "I can submit the dispute now. What reference details do you need from us?",
        "我现在可以提交争议。你需要我们提供哪些参考信息？",
        bankCaseRule,
        "结束前确认案件号、所需材料、后续步骤和预计审核日期，避免之后无法追踪。",
        "还缺少明确请求、案件/参考号或所需材料。把追踪凭证和补交材料问清楚。",
        "I will send the case number, required documents, next steps and estimated review date.",
        "我会发送案件号、所需材料、后续步骤和预计审核日期。",
      ),
    ],
    closingEn:
      "The replacement card is on its way. Your dispute case number, provisional credit request, and review date have been sent in a secure message.",
    closingZh: "补卡正在寄出。你的争议案件号、临时入账申请和审核日期已发送到安全消息中。",
  },
  transfer: {
    id: "bank-fraud-dispute-transfer",
    changeZh: "条件变化：两笔交易不再都是盗刷；十二美元订阅是本人授权，六百美元电器交易仍未授权。",
    bot: "New information: the twelve-dollar subscription was yours, but the six-hundred-dollar electronics charge still looks unfamiliar.",
    botZh: "新信息：十二美元订阅是你本人的，但六百美元电器交易仍然不熟悉。",
    promptZh: "请区分两笔交易：承认本人订阅，不把授权交易说成盗刷，只要求争议那笔未授权交易。",
    rule: bankTransferRule,
    successBot:
      "Thank you for clarifying. I will dispute only the unauthorized electronics charge and leave your valid subscription untouched.",
    successBotZh: "谢谢你澄清。我只会争议那笔未授权电器交易，不影响你的有效订阅。",
    retryHintZh: "需要分开说哪笔是本人授权、哪笔未授权，并明确只争议未授权交易。",
  },
  closure: {
    id: "bank-fraud-dispute-closure",
    promptEn:
      "Summarize the fraud dispute outcome, including the card status, dispute reference, credit or review timing, and your next step.",
    promptZh:
      "请复述盗刷争议结果，必须包括旧卡或补卡状态、争议/案件号、临时入账或审核时间、你的下一步。",
    rule: bankClosureRule,
  },
  supportRefs: {
    grammarLessonIds: ["gr-passive-reporting", "gr-noun-clauses", "gr-word-order-questions"],
  },
};

export const medicalAllergyTriage: B2CoreMission = {
  id: "medical-allergy-triage",
  domain: "health",
  domainZh: "医疗与保险",
  titleZh: "急诊分诊与药物过敏沟通",
  outcomeZh: "准确说明症状、持续时间、疼痛程度、呼吸情况、过敏史和日常用药，并复述安全注意事项。",
  frictionZh: "过敏史和呼吸风险会改变分诊优先级，模糊表述可能导致错误用药或延误。",
  inputRefs: {
    listeningId: "nat-b2-clinic-pharmacy",
    practicalDocId: "prac-clinic-intake",
    pressureSceneId: "medical-allergy-triage",
    bridgePackIds: ["l-b1-102"],
    imageKeys: ["hospital-reception", "pharmacy-counter", "pharmacy-prescription"],
  },
  comprehensionChecks: [
    {
      id: "med-main-problem",
      type: "choice",
      focus: "gist",
      prompt: "What is the main safety problem in this conversation?",
      promptZh: "这段对话要解决的核心安全问题是什么？",
      options: [
        "The patient wants a receipt copy",
        "A new medicine must be used safely despite a documented antibiotic allergy and other medication factors",
        "The patient needs directions to the pharmacy",
      ],
      answer: 1,
      explainZh: "核心是有过敏史和用药因素时如何安全使用新药。",
    },
    {
      id: "med-why-prescriber",
      type: "choice",
      focus: "detail",
      prompt: "Why does the pharmacist want the prescriber to know the allergy details?",
      promptZh: "药师为什么要让开药者了解过敏细节？",
      options: [
        "To change the appointment time",
        "To confirm the patient has no medical history",
        "To make sure the reaction details are considered before dispensing",
      ],
      answer: 2,
      explainZh: "荨麻疹和嘴唇肿胀会影响安全用药选择。",
    },
    {
      id: "med-no-risk-free",
      type: "choice",
      focus: "stance",
      prompt: "What does the pharmacist say about the replacement medicine?",
      promptZh: "药师对替代药物的风险怎么说？",
      options: [
        "No medicine is entirely risk-free",
        "It is guaranteed to be completely safe",
        "It requires no further checks",
      ],
      answer: 0,
      explainZh: "药师明确说没有药物完全无风险。",
    },
    {
      id: "med-disclose-items",
      type: "multi",
      focus: "detail",
      prompt: "What should the patient disclose before a new medicine is chosen?",
      promptZh: "选择新药前，患者应披露哪些信息？请选择所有正确项。",
      options: [
        "The antibiotic allergy and exact reaction",
        "The patient’s favorite food",
        "Daily prescription medicine such as blood pressure tablets",
        "Supplements or regular over-the-counter products",
      ],
      answers: [0, 2, 3],
      explainZh: "过敏史、长期处方药和补剂都可能影响用药安全。",
    },
    {
      id: "med-triage-priority",
      type: "choice",
      focus: "implied-condition",
      prompt: "Why do breathing tightness or lip swelling change what staff should do?",
      promptZh: "为什么呼吸发紧或嘴唇肿胀会改变医护人员的处理方式？",
      options: [
        "They mean the pain is low, so the patient can wait routinely",
        "They can signal a serious reaction and require urgent escalation",
        "They only affect billing",
      ],
      answer: 1,
      explainZh: "呼吸和肿胀变化可能是严重过敏反应，必须升级处理。",
    },
    {
      id: "med-emergency-signs",
      type: "choice",
      focus: "next-step",
      prompt: "What should the patient do if breathing becomes difficult or lips swell again?",
      promptZh: "如果呼吸困难或嘴唇再次肿胀，患者应该怎么做？",
      options: [
        "Wait for a routine appointment",
        "Stop drinking water and say nothing",
        "Seek emergency medical help immediately",
      ],
      answer: 2,
      explainZh: "这些可能是严重反应迹象，必须立即急救。",
    },
  ],
  moves: [
    medSymptomsRule,
    medAllergyRule,
    medMedicationRule,
    medRiskRule,
    medSafeUseRule,
    medSafetyPlanRule,
  ],
  practice: {
    openingEn: "You are at the urgent care triage desk before the doctor sees you.",
    openingZh: "你正在急诊分诊台，医生看诊前先做登记。",
    rounds: [
      guidedRound(
        "medical-allergy-triage-r1",
        "What brought you to urgent care today, and how long has it been going on?",
        "今天是什么不适让你来急诊？持续多久了？",
        medSymptomsRule,
        "先量化症状和持续时间，例如哪里痛、多久了、吞咽是否加重；不要只说“不舒服”。",
        "还缺少症状或持续时间/程度。至少说清哪里不适，以及开始多久或疼痛分数。",
        "Thank you. The symptom timing is recorded for the clinician.",
        "谢谢。症状持续时间已经记录给临床医生。",
      ),
      guidedRound(
        "medical-allergy-triage-r2",
        "Are you allergic to any antibiotics such as penicillin or amoxicillin?",
        "你对青霉素或阿莫西林这类抗生素过敏吗？",
        medAllergyRule,
        "过敏史必须说清药物和具体反应，不要只说“我过敏”。",
        "还缺少过敏、药物或具体反应。说清是青霉素、阿莫西林或抗生素，以及荨麻疹、皮疹或肿胀。",
        "I have marked the antibiotic allergy and reaction clearly on your chart.",
        "我已经把抗生素过敏和具体反应清楚标注在病历上。",
      ),
      guidedRound(
        "medical-allergy-triage-r3",
        "Are you currently taking any daily medication or supplement?",
        "你目前在服用什么日常药物或补剂吗？",
        medMedicationRule,
        "当前用药会影响相互作用判断。说明日常药物或补剂及服用频率。",
        "还缺少当前用药或频率。说清药名或类别，以及每天、每天早上或正在服用。",
        "Your daily medication is noted so the prescriber can check interactions.",
        "你的日常用药已记录，开药者会核查相互作用。",
      ),
      guidedRound(
        "medical-allergy-triage-r4",
        "Would you rate the pain above six out of ten, or has your breathing felt tight?",
        "疼痛超过十分里的六分吗？呼吸有没有发紧？",
        medRiskRule,
        "如实回答疼痛分数和呼吸状态。疼痛不高也要准确说，不能淡化呼吸风险。",
        "还缺少疼痛分数或呼吸状态。用 out of ten 或 around five 说明分数，并说明呼吸平稳或发紧。",
        "Thank you. Your pain score and breathing status are recorded for triage.",
        "谢谢。你的疼痛分数和呼吸状态已记录用于分诊。",
      ),
      guidedRound(
        "medical-allergy-triage-r5",
        "Before the doctor chooses a safer medicine, what would you like to know about taking it safely?",
        "在医生选择更安全的药之前，你想了解哪些安全用药信息？",
        medSafeUseRule,
        "拿到药前主动问用法、副作用、什么时候急救，以及与其他药物或新药的关系。",
        "还缺少安全提问或用药安全对象。问怎么吃、注意什么副作用、什么时候需要急救。",
        "I will explain the directions, possible reactions and when to seek urgent help.",
        "我会说明服用方法、可能的反应以及何时需要紧急帮助。",
      ),
      guidedRound(
        "medical-allergy-triage-r6",
        "Please repeat the safety plan so I know you understood it.",
        "请复述一下安全计划，让我确认你已经理解。",
        medSafetyPlanRule,
        "最后复述完整安全计划：严重反应怎么做、过敏记录怎么保存、用新药前先问谁。",
        "还缺少急救行动、过敏记录或用新药前确认。三部分都要复述。",
        "That is correct. Please keep the allergy record with you and ask before taking new medicine.",
        "正确。请随身保留过敏记录，并在服用新药前先询问。",
      ),
    ],
    closingEn:
      "The clinician has your allergy and medication details. You know which emergency signs require immediate help and what to check before taking new medicine.",
    closingZh:
      "临床医生已经拿到你的过敏和用药细节。你知道哪些急救信号需要立即求助，也知道服用新药前要确认什么。",
  },
  transfer: {
    id: "medical-allergy-triage-transfer",
    changeZh: "条件变化：疼痛分数不高，但呼吸开始发紧、嘴唇再次肿胀；这不再是普通等待情况。",
    bot: "While you were waiting, your lip started swelling again and your breathing feels tighter, even though the pain is only four out of ten.",
    botZh: "等待期间，你的嘴唇又开始肿胀，呼吸也变得更紧，尽管疼痛只有十分里的四分。",
    promptZh: "请立即调整风险等级：说明呼吸或肿胀变化，要求紧急帮助，不要用疼痛分数低来淡化风险。",
    rule: medTransferRule,
    successBot:
      "I am elevating this now. Breathing tightness and lip swelling can be signs of a serious reaction.",
    successBotZh: "我现在会升级处理。呼吸发紧和嘴唇肿胀可能是严重反应的迹象。",
    retryHintZh: "需要提到呼吸发紧或嘴唇肿胀、明确需要紧急帮助，并体现不能被低疼痛分数延误。",
  },
  closure: {
    id: "medical-allergy-triage-closure",
    promptEn:
      "Summarize the medication safety plan, including allergy, current medication, emergency signs, and what you will ask before new medicine.",
    promptZh: "请复述用药安全计划，必须包括过敏史、当前用药、急救信号和用新药前先确认。",
    rule: medClosureRule,
  },
  supportRefs: {
    grammarLessonIds: ["gr-prepositions-precision", "gr-reported-speech", "gr-hedge-diplomacy"],
  },
};

export const B2_CORE_MISSIONS: B2CoreMission[] = [
  flightRebookCare,
  bankFraudDispute,
  medicalAllergyTriage,
];
