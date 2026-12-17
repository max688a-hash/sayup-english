import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { B2CoreHub } from "@/components/b2-core-hub";
import { B2CoreMission } from "@/components/b2-core-mission";
import { sanitizeB2PracticeRecord } from "@/lib/advanced/b2CorePrivacy";
import {
  B2_CORE_MISSIONS,
  type B2CoreMission as B2CoreMissionData,
} from "@/lib/advanced/b2CoreMissions";
import { pullKeys, pushKey } from "@/lib/cloud-progress";

const authState = vi.hoisted(() => ({ userId: "account-b2" as string | null }));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: authState.userId ? { id: authState.userId } : null, ready: true }),
}));
vi.mock("@/lib/cloud-progress", () => ({ pullKeys: vi.fn(), pushKey: vi.fn() }));
vi.mock("@/components/speech-coach", () => ({
  SpeechCoach: ({
    onPassed,
    target,
    freeResponse,
  }: {
    onPassed: (heard: string) => void;
    target: string;
    freeResponse?: boolean;
  }) => (
    <>
      <button
        type="button"
        data-free-response={freeResponse ? "true" : "false"}
        onClick={() => onPassed(target)}
      >
        mock-voice-pass-exposed
      </button>
      <button type="button" onClick={() => onPassed(`${target} This is my own response.`)}>
        mock-voice-pass-meta-copy
      </button>
      <button
        type="button"
        onClick={() =>
          onPassed(`${target.replace(/[.!?]$/, "")} because the client visit cannot move.`)
        }
      >
        mock-voice-pass-adapted
      </button>
    </>
  ),
}));

const flight = B2_CORE_MISSIONS.find((item) => item.id === "flight-rebook-care")!;
const noopSpeak = vi.fn(() => Promise.resolve(true));
const learnerVariants: Record<string, string> = {
  "state-time-constraint":
    "I may miss my train in Basel and I have a meeting at noon tomorrow because the client visit cannot move.",
  "ask-alternative-flight":
    "Is there another flight that would get me there tomorrow morning, even if it leaves after the first bank of departures?",
  "establish-carrier-cause":
    "The service desk said a crew scheduling problem caused this delay, so this is carrier operations rather than weather, and the gate screen showed the same reason.",
  "negotiate-care-conditions":
    "That would work, provided shuttle transport and a confirmed seat on the seven a.m. flight are included, because I cannot return to the airport before midnight.",
  "deny-unauthorized-charges":
    "Neither charge was authorized by me; my physical card has never left my wallet and I have been at home all week in Toronto.",
  "request-credit-replacement":
    "Please issue a provisional credit during the investigation and expedite a replacement card to my verified billing address because I need it for rent tomorrow.",
  "ask-recurring-payments":
    "Will blocking the card automatically stop every recurring payment linked to it, especially my rent payment?",
  "quantify-symptoms":
    "The throat pain started two hours ago, and swallowing water feels sharp enough that I am avoiding drinks.",
  "disclose-allergy":
    "I have a documented allergy to penicillin; it triggers hives and lip swelling, and the reaction was recorded in hospital.",
  "disclose-current-medication": "I take blood pressure tablets every morning for hypertension.",
  "confirm-safety-plan":
    "I will seek emergency medical help if my lips swell or breathing becomes difficult, keep a written allergy record, and ask before taking any new medicine, and I will carry that record with me.",
};

const adaptedVariant = (rule: { id: string; positiveExamples: string[] }) =>
  learnerVariants[rule.id] ?? rule.positiveExamples[1]!;

async function renderMission(mission: B2CoreMissionData) {
  render(<B2CoreMission mission={mission} speak={noopSpeak} onRecord={vi.fn()} onBack={vi.fn()} />);
  await act(async () => {});
}

async function renderFlight() {
  await renderMission(flight);
}

function answerComprehension(mission: B2CoreMissionData) {
  const enterButton = screen.queryByRole("button", { name: "进入理解检查" });
  if (enterButton) fireEvent.click(enterButton);
  for (const check of mission.comprehensionChecks) {
    const group = screen.getByTestId(`b2-check-${check.id}`);
    if (check.type === "choice") {
      fireEvent.click(within(group).getByRole("button", { name: check.options[check.answer]! }));
    } else {
      for (const answerIndex of check.answers) {
        fireEvent.click(within(group).getByRole("button", { name: check.options[answerIndex]! }));
      }
    }
  }
  fireEvent.click(screen.getByRole("button", { name: "提交理解检查" }));
}

function answerFlightComprehension() {
  answerComprehension(flight);
}

beforeEach(() => {
  localStorage.clear();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
  authState.userId = "account-b2";
  vi.mocked(pullKeys).mockResolvedValue([]);
  vi.mocked(pushKey).mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("B2 单任务闭环 UI", () => {
  it("隐私边界：语音练习记录不得保存原始波形或本地录音对象地址", () => {
    const clean = sanitizeB2PracticeRecord({
      id: "r1",
      target: "target",
      heard: "heard",
      analysis: {
        score: 90,
        verdict: "good",
        summary: "",
        issues: [],
        suggestions: [],
        next_try: "target",
      },
      audioUrl: "blob:local-recording",
      waveform: [0.1, 0.2],
      at: new Date("2026-12-16T00:00:00Z"),
    });
    expect(clean.audioUrl).toBe("");
    expect("waveform" in clean).toBe(false);
  });

  it("首屏要求：展示真实任务目标、诚实难度标签和主行动，不一次性铺开全部阶段", async () => {
    await renderFlight();
    expect(screen.getByTestId("b2-core-mission")).toBeInTheDocument();
    expect(screen.getAllByText("航班延误改签与食宿补偿").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/B2 待测/).length).toBeGreaterThan(0);
    expect(screen.getByText(/比较改签、餐券、酒店和行李转运方案/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "进入理解检查" })).toBeInTheDocument();
    expect(screen.queryByTestId("b2-guided-practice")).not.toBeInTheDocument();
  });

  it("门禁要求：理解题答错不解锁动作库，答对后进入动作库", async () => {
    await renderFlight();
    fireEvent.click(screen.getByRole("button", { name: "进入理解检查" }));
    fireEvent.click(screen.getByRole("button", { name: "提交理解检查" }));
    expect(screen.getByRole("alert")).toHaveTextContent("还没有完成所有理解检查");
    expect(screen.getByTestId(`b2-check-${flight.comprehensionChecks[0]!.id}`)).toHaveTextContent(
      "未作答",
    );
    expect(screen.queryByTestId("b2-move-library")).not.toBeInTheDocument();

    const firstCheck = flight.comprehensionChecks[0]!;
    const wrongIndex =
      firstCheck.type === "choice" ? (firstCheck.answer + 1) % firstCheck.options.length : 0;
    fireEvent.click(
      within(screen.getByTestId(`b2-check-${firstCheck.id}`)).getByRole("button", {
        name: firstCheck.options[wrongIndex]!,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "提交理解检查" }));
    expect(screen.getByTestId(`b2-check-${flight.comprehensionChecks[0]!.id}`)).toHaveTextContent(
      "还不对",
    );
    expect(screen.getByTestId(`b2-check-${flight.comprehensionChecks[0]!.id}`)).toHaveTextContent(
      flight.comprehensionChecks[0]!.explainZh,
    );
    expect(screen.queryByTestId("b2-move-library")).not.toBeInTheDocument();

    answerFlightComprehension();
    expect(screen.getByTestId("b2-move-library")).toBeInTheDocument();
    expect(screen.getByTestId("b2-grammar-support")).toBeInTheDocument();
  });

  it("离线门禁：无关输入不得推进剧情，并指出缺少的交流动作", async () => {
    await renderFlight();
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));
    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("1/5");

    fireEvent.change(screen.getByLabelText("你的英语回应"), { target: { value: "I hate coffee" } });
    fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("1/5");
    expect(screen.getByRole("alert")).toHaveTextContent("还缺少");
  });

  it("代说门禁：点击示范填入只能算 exposed-only，不得写入 move 完成键", async () => {
    await renderFlight();
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));
    fireEvent.click(screen.getByRole("button", { name: "填入示范句" }));
    fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(pushKey).not.toHaveBeenCalledWith(expect.stringContaining(":move:"), "account-b2");

    const firstMove = flight.moves[0]!;
    fireEvent.change(screen.getByLabelText("你的英语回应"), {
      target: { value: `${firstMove.positiveExamples[0]} ` },
    });
    fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(pushKey).not.toHaveBeenCalledWith(expect.stringContaining(":move:"), "account-b2");

    fireEvent.change(screen.getByLabelText("你的英语回应"), { target: { value: "I hate coffee" } });
    fireEvent.change(screen.getByLabelText("你的英语回应"), {
      target: { value: firstMove.positiveExamples[0]! },
    });
    fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(pushKey).not.toHaveBeenCalledWith(expect.stringContaining(":move:"), "account-b2");
  });

  it("代说门禁：示范句只加无意义尾巴不得冒充学习者改写", async () => {
    await renderFlight();
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));

    const firstMove = flight.moves[0]!;
    fireEvent.change(screen.getByLabelText("你的英语回应"), {
      target: { value: `${firstMove.positiveExamples[0]} ok` },
    });
    fireEvent.click(screen.getByRole("button", { name: "提交回应" }));

    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("1/5");
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(pushKey).not.toHaveBeenCalledWith(expect.stringContaining(":move:"), "account-b2");
  });

  it.each(B2_CORE_MISSIONS)(
    "完成门禁：$id 正确完成动作、迁移和收束后才写 complete 键",
    async (mission) => {
      await renderMission(mission);
      answerComprehension(mission);
      fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));

      for (const round of mission.practice.rounds) {
        const move = mission.moves.find((item) => item.id === round.moveId)!;
        fireEvent.change(screen.getByLabelText("你的英语回应"), {
          target: { value: adaptedVariant(move) },
        });
        fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
      }

      expect(screen.getByTestId("b2-transfer")).toBeInTheDocument();
      expect(screen.getByText(mission.practice.closingEn)).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText("你的迁移回应"), {
        target: { value: mission.transfer.rule.positiveExamples[0]! },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交迁移回应" }));

      expect(screen.getByTestId("b2-closure")).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText("你的结果收束"), {
        target: { value: mission.closure.rule.positiveExamples[0]! },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交结果收束" }));

      expect(screen.getByTestId("b2-mission-complete")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "复习变化迁移" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "复习结果收束" })).toBeInTheDocument();
      expect(pushKey).toHaveBeenCalledWith(
        `b2-core:r20261216a:${mission.id}:complete`,
        "account-b2",
      );
    },
  );

  it("任务地图同步：完成当前任务返回后，航班卡立即显示已完成和复习入口", async () => {
    render(<B2CoreHub speak={noopSpeak} onRecord={vi.fn()} onExit={vi.fn()} />);
    await act(async () => {});

    fireEvent.click(screen.getByRole("button", { name: /继续当前任务/ }));
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));

    for (const round of flight.practice.rounds) {
      const move = flight.moves.find((item) => item.id === round.moveId)!;
      fireEvent.change(screen.getByLabelText("你的英语回应"), {
        target: { value: adaptedVariant(move) },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    }
    fireEvent.change(screen.getByLabelText("你的迁移回应"), {
      target: { value: flight.transfer.rule.positiveExamples[0]! },
    });
    fireEvent.click(screen.getByRole("button", { name: "提交迁移回应" }));
    fireEvent.change(screen.getByLabelText("你的结果收束"), {
      target: { value: flight.closure.rule.positiveExamples[0]! },
    });
    fireEvent.click(screen.getByRole("button", { name: "提交结果收束" }));
    expect(screen.getByTestId("b2-mission-complete")).toBeInTheDocument();

    fireEvent.click(
      within(screen.getByTestId("b2-mission-complete")).getByRole("button", {
        name: "返回任务地图",
      }),
    );

    const card = screen
      .getAllByText("航班延误改签与食宿补偿")
      .map((element) => element.closest("article"))
      .find(Boolean);
    expect(card).toBeTruthy();
    expect(card).toHaveTextContent("已完成");
    expect(
      within(card as HTMLElement).getByRole("button", { name: "复习任务" }),
    ).toBeInTheDocument();
  });

  it("语音作答模式：不得把跟读脚本当自由产出；识别文本仍走同一门禁", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn() },
    });
    await renderFlight();
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));
    fireEvent.click(screen.getByRole("button", { name: "改用语音作答" }));

    const exposedVoice = screen.getByRole("button", { name: "mock-voice-pass-exposed" });
    expect(exposedVoice).toHaveAttribute("data-free-response", "true");
    fireEvent.click(exposedVoice);
    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("1/5");
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(
      localStorage.getItem("sayup_b2_core_progress:r20261216a:v1:user:account-b2") ?? "",
    ).not.toContain("flight-rebook-care:move:state-time-constraint");

    fireEvent.click(screen.getByRole("button", { name: "mock-voice-pass-meta-copy" }));
    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("1/5");
    expect(screen.getByRole("alert")).toHaveTextContent("示范只能帮助练习");
    expect(
      localStorage.getItem("sayup_b2_core_progress:r20261216a:v1:user:account-b2") ?? "",
    ).not.toContain("flight-rebook-care:move:state-time-constraint");

    fireEvent.click(screen.getByRole("button", { name: "mock-voice-pass-adapted" }));
    expect(screen.getByTestId("b2-guided-practice")).toHaveTextContent("2/5");
    expect(localStorage.getItem("sayup_b2_core_progress:r20261216a:v1:user:account-b2")).toContain(
      "flight-rebook-care:move:state-time-constraint",
    );
  });

  it("迁移门禁：半句迁移不得进入收束", async () => {
    await renderFlight();
    answerFlightComprehension();
    fireEvent.click(screen.getByRole("button", { name: "开始引导实战" }));
    for (const round of flight.practice.rounds) {
      const move = flight.moves.find((item) => item.id === round.moveId)!;
      fireEvent.change(screen.getByLabelText("你的英语回应"), {
        target: { value: adaptedVariant(move) },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交回应" }));
    }
    fireEvent.change(screen.getByLabelText("你的迁移回应"), { target: { value: "I understand" } });
    fireEvent.click(screen.getByRole("button", { name: "提交迁移回应" }));
    expect(screen.queryByTestId("b2-closure")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("还缺少");
    expect(screen.getByRole("alert")).toHaveTextContent(flight.transfer.retryHintZh);
  });
});
