import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/native-speech", () => ({
  isNativeSpeechAvailable: () => state.native,
  startNativeSpeech: vi.fn(async () => {}),
  cancelNativeSpeech: vi.fn(async () => {}),
  stopNativeSpeech: vi.fn(async () => ({
    transcript: state.transcript,
    segments: [],
    wavUrl: "blob:native",
    seconds: 2,
    voiced: state.voiced,
    waveform: [],
    recogError: "",
  })),
}));
vi.mock("@/lib/record-wav", () => ({
  recordWav: vi.fn(async () => ({
    cancel: vi.fn(),
    stop: async () => ({
      file: new File(["audio"], "recording.wav"),
      seconds: 2,
      voiced: true,
      waveform: [],
    }),
  })),
}));
vi.mock("@/hooks/use-exclusive-audio", () => ({
  useExclusiveAudio: () => ({ playingUrl: "", toggle: vi.fn() }),
}));

import { SpeechCoach } from "@/components/speech-coach";

const state = vi.hoisted(() => ({ transcript: "", voiced: true, native: false }));

beforeEach(() => {
  state.transcript = "";
  state.voiced = true;
  state.native = false;
  localStorage.clear();
  vi.spyOn(window, "confirm").mockReturnValue(true);
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: vi.fn() },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("SpeechCoach 自由作答模式", () => {
  it("freeResponse 模式使用语音作答文案，录音时不得展示目标脚本", async () => {
    const target =
      "Could you verify in writing whether my checked luggage transfers automatically?";
    render(<SpeechCoach target={target} freeResponse onRecord={vi.fn()} onPassed={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "开始语音作答录音" }));
    });
    expect(await screen.findByText("正在录音，请用英语回答")).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(`请读：${target}`))).not.toBeInTheDocument();
  });

  it("freeResponse 模式不因措辞偏离目标而拦截；识别文本交给 B2 语义门禁", async () => {
    state.native = true;
    state.transcript = "My breathing is getting tight, so I need urgent help now.";
    const onPassed = vi.fn();
    render(
      <SpeechCoach
        target="Could you verify in writing whether my checked luggage transfers automatically?"
        targets={[
          "Could you verify in writing whether my checked luggage transfers automatically?",
          "Please send written confirmation of the arrangement.",
        ]}
        freeResponse
        onRecord={vi.fn()}
        onPassed={onPassed}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "开始语音作答录音" }));
    });
    const stop = await screen.findByRole("button", { name: /说完了，开始分析/ });
    await act(async () => {
      fireEvent.click(stop);
    });
    expect(onPassed).toHaveBeenCalledWith(state.transcript);
    expect(screen.queryByText("需要重说")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("隐私授权：普通跟读授权不得替代自由作答授权", async () => {
    localStorage.setItem("sayup-mic-consent", "1");
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <SpeechCoach
        target="Could you put that in writing?"
        freeResponse
        onRecord={vi.fn()}
        onPassed={vi.fn()}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "开始语音作答录音" }));
    });
    expect(confirmSpy).toHaveBeenCalledWith(
      expect.stringContaining("转写文本和评分元数据可能保存为学习记录；不保存原始波形"),
    );
    expect(localStorage.getItem("sayup-mic-free-response-consent")).toBe("1");
  });

  it("边界要求：freeResponse 空转写不得调用 onPassed", async () => {
    state.native = true;
    state.transcript = "";
    const onPassed = vi.fn();
    render(
      <SpeechCoach
        target="Could you put that in writing?"
        freeResponse
        onRecord={vi.fn()}
        onPassed={onPassed}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "开始语音作答录音" }));
    });
    const stop = await screen.findByRole("button", { name: /说完了，开始分析/ });
    await act(async () => {
      fireEvent.click(stop);
    });
    expect(onPassed).not.toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /没有识别出内容|没有听到你的声音|识别暂时不可用/,
    );
  });

  it("普通跟读模式保持原文案，不得被 B2 需求误伤", async () => {
    const target = "Order a drink";
    render(<SpeechCoach target={target} onRecord={vi.fn()} onPassed={vi.fn()} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "开始跟读录音" }));
    });
    expect(await screen.findByText(`正在录音，请读：${target}`)).toBeInTheDocument();
  });
});
