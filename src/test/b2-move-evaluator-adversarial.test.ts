import { describe, expect, it } from "vitest";
import {
  B2_CORE_MISSIONS,
  type B2CoreMission as B2CoreMissionData,
} from "@/lib/advanced/b2CoreMissions";
import {
  evaluateB2EvidenceRule,
  evidenceStateForSource,
  isUnadaptedExampleText,
} from "@/lib/advanced/b2MoveEvaluator";

const mission = (id: string) => B2_CORE_MISSIONS.find((item) => item.id === id)!;
const move = (missionId: string, moveId: string) =>
  mission(missionId).moves.find((item) => item.id === moveId)!;

describe("B2 交流动作判定器四态攻击集", () => {
  it("阳性要求：矩阵内所有正例都必须覆盖对应动作", () => {
    for (const item of B2_CORE_MISSIONS) {
      for (const rule of item.moves) {
        for (const positive of rule.positiveExamples) {
          const result = evaluateB2EvidenceRule(rule, positive);
          expect(
            result.covered,
            `${item.id}/${rule.id} positive: ${positive}; missing ${result.missingSignalIds.join(",")}`,
          ).toBe(true);
        }
      }
    }
  });

  it("阴性要求：矩阵内所有反例和无关输入不得覆盖动作", () => {
    for (const item of B2_CORE_MISSIONS) {
      for (const rule of item.moves) {
        for (const negative of rule.negativeExamples) {
          expect(
            evaluateB2EvidenceRule(rule, negative).covered,
            `${item.id}/${rule.id} negative: ${negative}`,
          ).toBe(false);
        }
        expect(
          evaluateB2EvidenceRule(rule, "I hate coffee").covered,
          `${item.id}/${rule.id} unrelated`,
        ).toBe(false);
      }
    }
  });

  it("否定攻击：反向语义不能冒充书面确认或授权否认", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "I do not need anything in writing",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I authorized both charges",
      ).covered,
    ).toBe(false);
  });

  it("半句攻击：只接受方案但不说条件，不得算条件协商", () => {
    const result = evaluateB2EvidenceRule(
      move("flight-rebook-care", "negotiate-care-conditions"),
      "That would work",
    );
    expect(result.covered).toBe(false);
    expect(result.missingSignalIds).toContain("condition");
    expect(result.missingSignalIds).toContain("care");
  });

  it("关键词攻击：堆词不能冒充语义动作", () => {
    const result = evaluateB2EvidenceRule(
      move("flight-rebook-care", "confirm-written-arrangement"),
      "mechanical hotel shuttle voucher confirm writing",
    );
    expect(result.covered).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "state-time-constraint"),
        "tomorrow meeting train connection",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "mechanical screen",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "mechanical confirmed",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "negotiate-care-conditions"),
        "provided hotel",
      ).covered,
    ).toBe(false);
  });

  it("自然变体阳性要求：书面确认、数字金额和疼痛分数不得只认唯一死句子", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "state-time-constraint"),
        "I have a meeting at noon tomorrow but no train connection.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "The service desk said a crew scheduling problem caused this delay, so this is carrier operations rather than weather.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "Could you put that in writing?",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "Please email me the reference number and the documents you need",
      ).covered,
    ).toBe(true);
    const bank = mission("bank-fraud-dispute");
    expect(
      evaluateB2EvidenceRule(
        bank.transfer.rule,
        "The 12-dollar subscription was mine, but the 600-dollar electronics charge was not mine; please dispute only that transaction.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is 5 out of 10 and my breathing feels normal.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-current-medication"),
        "I take blood pressure tablets.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        mission("medical-allergy-triage").transfer.rule,
        "Although the pain is only four, my breathing feels tighter and I need urgent help now.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "ask-safe-use"),
        "What side effects should I watch for with the new medicine?",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        bank.transfer.rule,
        "I made the subscription but did not make the electronics charge; please only dispute the electronics charge.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        bank.transfer.rule,
        "The subscription was mine, but not the electronics charge; please dispute only that transaction.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        mission("medical-allergy-triage").transfer.rule,
        "The pain is only four, but I can't breathe and need help now.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is seven out of ten and my breathing feels normal.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "confirm-safety-plan"),
        "I will call emergency services if my breathing worsens, keep a written allergy record, and ask before taking any new medicine.",
      ).covered,
    ).toBe(true);
  });

  it("语序与双重否定攻击：局部归因错误不得冒充混合授权，拒绝确认不得冒充书面确认", () => {
    const bank = mission("bank-fraud-dispute");
    expect(
      evaluateB2EvidenceRule(
        bank.transfer.rule,
        "The twelve-dollar subscription was not mine, and the six-hundred-dollar electronics charge was not mine either; please dispute only that transaction.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        bank.transfer.rule,
        "The twelve-dollar subscription was mine, but the six-hundred-dollar electronics charge was not unauthorized; please dispute only that transaction.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "I do not need written confirmation, but could you email me the voucher?",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is five hours old and breathing is a word I know.",
      ).covered,
    ).toBe(false);
  });

  it("边界要求：空文本、空白、极短噪声不崩溃也不通过", () => {
    for (const input of ["", "   ", "uh", "hmm"]) {
      const result = evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-allergy"),
        input,
      );
      expect(result.covered).toBe(false);
      expect(result.reasonZh.length).toBeGreaterThan(0);
    }
  });

  it("代说攻击：示范或客服台词只能算 exposed-only", () => {
    const written = move("flight-rebook-care", "confirm-written-arrangement");
    const good = "Could you put that in writing?";
    expect(evidenceStateForSource(written, good, "bot")).toBe("exposed-only");
    expect(evidenceStateForSource(written, good, "example")).toBe("exposed-only");
    expect(evidenceStateForSource(written, good, "user")).toBe("covered");
    expect(evidenceStateForSource(written, "I hate coffee", "user")).toBe("missing");
  });

  it("开放边界回归：天气原因只能否定现金赔偿，不能取消食宿照料", () => {
    const transfer = mission("flight-rebook-care").transfer.rule;
    const terseButCorrect =
      "Weather means no cash compensation, but could you still confirm hotel care details?";
    const keywordLikeIncomplete =
      "Weather storm means no cash compensation, could you confirm hotel care, details.";

    expect(evaluateB2EvidenceRule(transfer, terseButCorrect).covered).toBe(true);
    expect(evaluateB2EvidenceRule(transfer, keywordLikeIncomplete).covered).toBe(false);
  });

  it("局部否定攻击：do not、no、nothing 不得被远处关键词抵消", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "ask-alternative-flight"),
        "Please do not rebook me on another flight.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "Please send nothing in writing.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I did not authorize either charge; my physical card is not with me.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "Please do not issue temporary credit, but expedite a replacement card.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "Please do not send me the case number or documents.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "Please send me the documents but no case number.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "ask-safe-use"),
        "Could you explain nothing about side effects?",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "state-time-constraint"),
        "I don't have a meeting tomorrow.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "ask-alternative-flight"),
        "Please don't book another flight for me.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "The screen showed no mechanical problem.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "negotiate-care-conditions"),
        "That would work provided the hotel is not included.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "Please email me no voucher.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").transfer.rule,
        "The storm means no cash compensation, but please do not confirm hotel care details.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I did not authorize either charge; my physical card is no longer with me.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I did not authorize either charge; the person with me is my lawyer.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I did not authorize either charge; the physical card was cloned.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "Please expedite temporary credit.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "Please issue temporary credit but no replacement card.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-current-medication"),
        "I take no medicine.",
      ).covered,
    ).toBe(false);
  });

  it("边界攻击：持续时间不能只写 started，当前用药自然说法不得被过度拒绝", () => {
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "quantify-symptoms"),
        "The pain started.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "quantify-symptoms"),
        "The pain started two hours ago.",
      ).covered,
    ).toBe(true);
  });

  it("否定攻击：收束和安全计划里的核心事实被否定时不得通过", () => {
    const flightClosure = mission("flight-rebook-care").closure.rule;
    const bankClosure = mission("bank-fraud-dispute").closure.rule;
    const medical = mission("medical-allergy-triage");
    expect(
      evaluateB2EvidenceRule(
        flightClosure,
        "I am not rebooked on the seven a.m. flight. The hotel and shuttle are not confirmed in writing, and my checked luggage is missing.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        flightClosure,
        "I am rebooked on the seven a.m. flight. The hotel and shuttle are arranged, and my checked luggage transfers automatically, but there is no written confirmation.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        flightClosure,
        "I am rebooked on the seven a.m. flight. The hotel and shuttle are confirmed in writing, and my baggage is missing.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        bankClosure,
        "The old card is not blocked, no replacement is coming, and I have no dispute case number. I will watch for the provisional credit and the review date.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        bankClosure,
        "The new card is not coming, but I have the dispute case number. I will watch for the provisional credit and review date.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        medical.closure.rule,
        "I take blood pressure tablets. I will not seek emergency medical help, keep no written allergy record, and never ask before taking any new medicine.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "confirm-safety-plan"),
        "I will not seek emergency medical help, keep no written allergy record, and never ask before taking any new medicine.",
      ).covered,
    ).toBe(false);
  });

  it("审查回归：关键词汤不得冒充核心交流动作", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "please email send",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-allergy"),
        "allergic penicillin hives",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "ask-recurring-payments"),
        "can you rent continue",
      ).covered,
    ).toBe(false);
  });

  it("审查回归：自然正确表达不得被窄词表或宽否定误拒", () => {
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-current-medication"),
        "I take insulin daily.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "ask-recurring-payments"),
        "Thanks. Will the recurring payments stop automatically?",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I authorized neither charge; my physical card has never left my wallet.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "ask-alternative-flight"),
        "Could you put me on the next flight?",
      ).covered,
    ).toBe(true);
  });

  it("审查回归：航班收束里酒店或接驳被否定时不得通过", () => {
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").closure.rule,
        "The flight is at seven, but there is no hotel or shuttle; my luggage is here; please email me.",
      ).covered,
    ).toBe(false);
  });

  it("审查回归第二批：自然时间、地点、责任原因和持续时间的正确说法不得误拒", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "state-time-constraint"),
        "I need to be in Zurich by two p.m. for work.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "It was a staffing issue, and the departure board said so.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "deny-unauthorized-charges"),
        "I never authorized these charges; I was at the office all day.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "quantify-symptoms"),
        "My throat pain has lasted for a couple of days.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "quantify-symptoms"),
        "My throat pain has been there since Tuesday.",
      ).covered,
    ).toBe(true);
  });

  it("审查回归第二批：局部否定不能吞掉句子里的正确核心动作", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "state-time-constraint"),
        "I don't have any luggage to check, but I have a meeting at noon tomorrow.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "Please issue a provisional credit and do not cancel the investigation; I also need a replacement card.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "I don't usually email, but could you confirm it in writing?",
      ).covered,
    ).toBe(true);
  });

  it("审查回归第二批：迁移请求不得要求固定礼貌语顺序", () => {
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").transfer.rule,
        "Confirm meal and hotel care in writing, please, even though the storm means no cash compensation.",
      ).covered,
    ).toBe(true);
  });

  it("审查回归第三批：名词堆叠不得冒充有句子骨架的完成证据", () => {
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "please provisional credit replacement card",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "please case number documents",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "confirm-safety-plan"),
        "emergency medical help allergy record ask before",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").closure.rule,
        "seven hotel confirmed luggage email",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("bank-fraud-dispute").closure.rule,
        "replacement dispute provisional credit i will",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("medical-allergy-triage").closure.rule,
        "emergency medical help blood pressure allergy ask before",
      ).covered,
    ).toBe(false);
  });

  it("审查回归第三批：新增替代航班措辞也不得逃过局部否定", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "ask-alternative-flight"),
        "Please do not put me on the next flight.",
      ).covered,
    ).toBe(false);
  });

  it("审查回归第三批：吸入器等自然用药说法不得误拒", () => {
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "disclose-current-medication"),
        "I use an inhaler every morning.",
      ).covered,
    ).toBe(true);
  });

  it("代说对抗：示范句加自我声明式元尾巴仍不得冒充改写", () => {
    const exposed = move("flight-rebook-care", "state-time-constraint").positiveExamples[0]!;
    expect(isUnadaptedExampleText([exposed], `${exposed} This is my own response.`)).toBe(true);
    expect(isUnadaptedExampleText([exposed], `${exposed} in my own words`)).toBe(true);
    expect(
      isUnadaptedExampleText(
        [exposed],
        `${exposed} because my train to Basel leaves at noon tomorrow`,
      ),
    ).toBe(false);
  });

  it("审查回归第四批： closure 和新增自然措辞里的局部否定不得假通过", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "establish-carrier-cause"),
        "The board said it was not a staffing issue.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "Please issue a provisional credit, but I do not need a replacement card.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "request-credit-replacement"),
        "I do not need provisional credit, but please send a replacement card.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").closure.rule,
        "I am rebooked on the seven a.m. flight. The hotel and shuttle are confirmed, and my luggage transfers, but there is no email.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("flight-rebook-care").closure.rule,
        "I am rebooked on the seven a.m. flight. The hotel and shuttle are confirmed in writing, and my luggage does not transfer.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("bank-fraud-dispute").closure.rule,
        "The old card is blocked, a replacement is on the way, and I have the dispute case number. I will watch for the review date, but there is no provisional credit.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("medical-allergy-triage").closure.rule,
        "I have no allergy. I take blood pressure medication. I will seek emergency medical help and ask before taking any new medicine.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        mission("medical-allergy-triage").closure.rule,
        "I have an allergy. I take no medication. I will seek emergency medical help and ask before taking any new medicine.",
      ).covered,
    ).toBe(false);
  });

  it("审查回归第五批：否定不得误伤对比请求和诚实低风险分诊回答", () => {
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "I do not confirm verbally; could you put it in writing?",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "Please do not send me paper mail — email me the case number and documents you need.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is 3 out of 10, breathing is normal, and I can wait.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is 3 out of 10 and my breathing feels normal, so it is not urgent.",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        move("medical-allergy-triage", "answer-risk-screening"),
        "My pain is 8 out of 10, I cannot breathe at all, but it is not urgent.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("flight-rebook-care", "confirm-written-arrangement"),
        "Please do not email the voucher.",
      ).covered,
    ).toBe(false);
    expect(
      evaluateB2EvidenceRule(
        move("bank-fraud-dispute", "confirm-case-documents"),
        "Please do not send me the case number or documents.",
      ).covered,
    ).toBe(false);
  });

  it("审查回归第六批：迁移里的口头/书面对比不得被照料否决误伤", () => {
    const transferRule = mission("flight-rebook-care").transfer.rule;
    expect(
      evaluateB2EvidenceRule(
        transferRule,
        "I understand the storm may rule out cash compensation, but I do not confirm verbally; could you still confirm meal and hotel care in writing?",
      ).covered,
    ).toBe(true);
    expect(
      evaluateB2EvidenceRule(
        transferRule,
        "I understand the storm may rule out cash compensation, but please do not confirm hotel care in writing.",
      ).covered,
    ).toBe(false);
  });

  it("迁移和收束必须使用同一套阳性和阴性判定", () => {
    for (const item of B2_CORE_MISSIONS) {
      for (const positive of item.transfer.rule.positiveExamples) {
        expect(
          evaluateB2EvidenceRule(item.transfer.rule, positive).covered,
          `${item.id} transfer positive`,
        ).toBe(true);
      }
      for (const negative of item.transfer.rule.negativeExamples) {
        expect(
          evaluateB2EvidenceRule(item.transfer.rule, negative).covered,
          `${item.id} transfer negative`,
        ).toBe(false);
      }
      for (const positive of item.closure.rule.positiveExamples) {
        expect(
          evaluateB2EvidenceRule(item.closure.rule, positive).covered,
          `${item.id} closure positive`,
        ).toBe(true);
      }
      for (const negative of item.closure.rule.negativeExamples) {
        expect(
          evaluateB2EvidenceRule(item.closure.rule, negative).covered,
          `${item.id} closure negative`,
        ).toBe(false);
      }
    }
  });
});
