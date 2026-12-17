import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FreeChat } from "@/components/free-chat";
import { B2_CORE_MISSIONS } from "@/lib/advanced/b2CoreMissions";
import { B2_PRESSURE_SCENES } from "@/lib/b2-pressure-scenes";
import { evaluateB2EvidenceRule } from "@/lib/advanced/b2MoveEvaluator";

const noopSpeak = vi.fn();

async function openFlightScene() {
  render(<FreeChat speak={noopSpeak} lang="zh" onExit={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /航班延误改签与食宿赔偿/ }));
  expect(await screen.findByTestId("free-chat-session")).toBeInTheDocument();
}

async function expectSessionText(pattern: RegExp) {
  await waitFor(() => expect(screen.getByTestId("free-chat-session")).toHaveTextContent(pattern));
}

function expectNoSessionText(pattern: RegExp) {
  expect(screen.getByTestId("free-chat-session")).not.toHaveTextContent(pattern);
}

beforeEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("B2 高压实战离线推进闸", () => {
  it("离线门禁：航班场景里无关输入不得推进到下一轮脚本", async () => {
    await openFlightScene();
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, { target: { value: "I hate coffee" } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await expectSessionText(/还不能推进谈判/);
    expectNoSessionText(/The next direct seat is tomorrow morning at seven/);
  });

  it("阳性要求：航班场景里先说明时间约束，再锁定责任原因后可以继续推进", async () => {
    await openFlightScene();
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, {
      target: { value: "I could miss my Basel train because I have a meeting at noon tomorrow." },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/The next direct seat is tomorrow morning at seven/);

    const secondHintButton = screen.getByRole("button", { name: "填入示范句，改写后发送" });
    fireEvent.click(secondHintButton);
    expect(input).toHaveDisplayValue(/gate screen showed mechanical inspection/);
    expectNoSessionText(/Let me look at the internal dispatch code/);

    fireEvent.change(input, {
      target: { value: "The gate screen showed a mechanical inspection rather than weather." },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/Let me look at the internal dispatch code/);
  });

  it("云端失败回退门禁：已配置云端但请求失败时，离线兜底仍不得推进无关输入", async () => {
    localStorage.setItem(
      "sayup_custom_ai_config",
      JSON.stringify({
        enabled: true,
        endpoint: "https://example.com/v1",
        apiKey: "test-key",
        model: "test-model",
      }),
    );
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    await openFlightScene();
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, { target: { value: "I hate coffee and nothing else matters." } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/Let's slow down/);
    expectNoSessionText(/The next direct seat is tomorrow morning at seven/);
  });

  it("提示对齐要求：核心场景示范只填入输入框，不得自动推进剧情", async () => {
    await openFlightScene();
    const fillButton = screen.getByRole("button", { name: "填入示范句，改写后发送" });
    const rule = B2_CORE_MISSIONS.find((item) => item.id === "flight-rebook-care")!.moves.find(
      (item) => item.id === "state-time-constraint",
    )!;
    fireEvent.click(fillButton);
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    expect(input).toHaveValue(rule.positiveExamples[0]);
    expectNoSessionText(/The next direct seat is tomorrow morning at seven/);

    fireEvent.change(input, { target: { value: `${rule.positiveExamples[0]} ` } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/示范句只能帮助改写/);
    expectNoSessionText(/The next direct seat is tomorrow morning at seven/);
  });

  it("代说门禁：手敲示范句只加无意义尾巴也不得推进", async () => {
    await openFlightScene();
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    const rule = B2_CORE_MISSIONS.find((item) => item.id === "flight-rebook-care")!.moves.find(
      (item) => item.id === "state-time-constraint",
    )!;

    fireEvent.change(input, { target: { value: `${rule.positiveExamples[0]} ok` } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await expectSessionText(/示范句只能帮助改写/);
    expectNoSessionText(/The next direct seat is tomorrow morning at seven/);
  });

  it("代说门禁：上一轮剧情示范句手敲后只加无意义尾巴也不得推进", async () => {
    await openFlightScene();
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, {
      target: { value: "I could miss my Basel train because I have a meeting at noon tomorrow." },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/The next direct seat is tomorrow morning at seven/);

    const pressureHint = B2_PRESSURE_SCENES.find((item) => item.id === "flight-compensation")!
      .turns[0]!.suggestedB2;
    fireEvent.change(input, { target: { value: `${pressureHint} ok` } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await expectSessionText(/示范句只能帮助改写/);
    expectNoSessionText(/Let me look at the internal dispatch code/);
  });

  it("合并动作门禁：医疗场景只说过敏、漏说当前用药不得推进", async () => {
    render(<FreeChat speak={noopSpeak} lang="zh" onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /急诊分诊与药物过敏沟通/ }));
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, {
      target: { value: "My throat pain started two hours ago, and swallowing water feels sharp." },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(
      /Are you currently taking any daily medication or allergic to any antibiotics/,
    );

    fireEvent.change(input, {
      target: {
        value: "I have a documented penicillin allergy; it triggers hives and lip swelling.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/还不能推进谈判/);
    expectNoSessionText(/Would you rate the pain above six out of ten/);

    fireEvent.change(input, {
      target: {
        value:
          "I have a documented penicillin allergy; it triggers hives, and I take blood pressure tablets every morning.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/Would you rate the pain above six out of ten/);
  });

  it("边界要求：其余 9 个压力场景仍是自由练习，不被核心闸误伤", async () => {
    const coreSceneIds = new Set(B2_CORE_MISSIONS.map((item) => item.inputRefs.pressureSceneId));
    const scene = B2_PRESSURE_SCENES.find((item) => !coreSceneIds.has(item.id))!;
    render(<FreeChat speak={noopSpeak} lang="zh" onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(scene.titleZh) }));
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, { target: { value: "I hate coffee" } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await waitFor(() =>
      expect(screen.getByTestId("free-chat-session")).toHaveTextContent(scene.turns[0]!.bot),
    );
    expectNoSessionText(/还不能推进谈判/);
  });

  it("内容对齐：核心压力场景每轮示范句必须满足对应离线闸规则", () => {
    const expectedMoves: Record<string, string[][]> = {
      "flight-compensation": [
        ["state-time-constraint"],
        ["establish-carrier-cause"],
        ["negotiate-care-conditions"],
        ["confirm-written-arrangement"],
      ],
      "bank-fraud-dispute": [
        ["deny-unauthorized-charges"],
        ["deny-unauthorized-charges"],
        ["request-credit-replacement"],
      ],
      "medical-allergy-triage": [
        ["quantify-symptoms"],
        ["disclose-allergy", "disclose-current-medication"],
        ["answer-risk-screening"],
      ],
    };

    for (const [sceneId, turnRules] of Object.entries(expectedMoves)) {
      const scene = B2_PRESSURE_SCENES.find((item) => item.id === sceneId)!;
      const mission = B2_CORE_MISSIONS.find((item) => item.inputRefs.pressureSceneId === sceneId)!;
      scene.turns.forEach((turn, turnIndex) => {
        for (const moveId of turnRules[turnIndex + 1] ?? []) {
          const rule = mission.moves.find((item) => item.id === moveId)!;
          const verdict = evaluateB2EvidenceRule(rule, turn.suggestedB2);
          expect(
            verdict.covered,
            `${sceneId} turn ${turnIndex + 1}/${moveId} missing ${verdict.missingSignalIds.join(",")}`,
          ).toBe(true);
        }
      });
    }
  });

  it("边界要求：核心场景完成后，离线自由追问不再被套最后一条推进闸", async () => {
    render(<FreeChat speak={noopSpeak} lang="zh" onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /银行卡盗刷冻结与拒付申诉/ }));
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);

    fireEvent.change(input, {
      target: {
        value:
          "Neither charge was authorized by me; my physical card has never left my wallet, and I was at home.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/Both charges went through an online electronics store/);

    fireEvent.change(input, {
      target: {
        value:
          "Neither charge was authorized by me; my physical card has never left my wallet, and I was at home.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/I have permanently blocked that card/);

    fireEvent.change(input, {
      target: {
        value:
          "Please issue a provisional credit during the investigation and expedite a replacement card because I need access to my money.",
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    await expectSessionText(/replacement card and your provisional credit reference number/);

    fireEvent.change(input, { target: { value: "I hate coffee" } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await expectSessionText(/That is a solid point/);
    expectNoSessionText(/还不能推进谈判/);
  });

  it("否定门禁：银行场景里承认授权不得冒充盗刷否认", async () => {
    render(<FreeChat speak={noopSpeak} lang="zh" onExit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /银行卡盗刷冻结与拒付申诉/ }));
    const input = screen.getByPlaceholderText(/用英语输入你的想法或回应/);
    fireEvent.change(input, { target: { value: "I authorized both charges" } });
    fireEvent.click(screen.getByRole("button", { name: "发送" }));

    await expectSessionText(/还不能推进谈判/);
    expectNoSessionText(/Both charges went through an online electronics store/);
  });
});
