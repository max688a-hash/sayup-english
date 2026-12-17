import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { speakCloudMany, stopCloudSpeech } from "@/lib/cloud-speech";

const instances: MockAudio[] = [];
class MockAudio {
  src: string;
  playbackRate = 1;
  onplay: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  constructor(src: string) {
    this.src = src;
    instances.push(this);
  }
  play() {
    this.onplay?.();
    return Promise.resolve();
  }
  pause() {
    this.onpause?.();
  }
}
const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const settled = async (p: Promise<boolean>) =>
  Promise.race([p, new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 50))]);

beforeEach(() => {
  instances.length = 0;
  vi.stubGlobal("Audio", MockAudio);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === "POST"
        ? new Response(new Blob(["audio"]))
        : new Response("{}", { headers: { "Content-Type": "application/json" } }),
    ),
  );
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:test" }));
});
afterEach(() => {
  stopCloudSpeech();
  vi.unstubAllGlobals();
});

describe("cloud speech cancellation", () => {
  it("settles a stopped playback without success or error callbacks", async () => {
    const onend = vi.fn(),
      onerror = vi.fn();
    const pending = speakCloudMany(["A test utterance."], false, { onend, onerror });
    await flush();
    expect(instances).toHaveLength(1);
    stopCloudSpeech();
    expect(await settled(pending)).toBe(true);
    expect(onend).not.toHaveBeenCalled();
    expect(onerror).not.toHaveBeenCalled();
  });
  it("supersedes a running queue without playing remaining old lines", async () => {
    const oldEnd = vi.fn(),
      oldError = vi.fn(),
      newEnd = vi.fn();
    const old = speakCloudMany(["First sentence.", "Second sentence."], false, {
      onend: oldEnd,
      onerror: oldError,
    });
    await flush();
    expect(instances).toHaveLength(1);
    const current = speakCloudMany(["New sentence."], false, { onend: newEnd });
    await flush();
    expect(instances).toHaveLength(2);
    instances[1]!.onended?.();
    expect(await settled(current)).toBe(true);
    expect(await settled(old)).toBe(true);
    expect(instances).toHaveLength(2);
    expect(oldEnd).not.toHaveBeenCalled();
    expect(oldError).not.toHaveBeenCalled();
    expect(newEnd).toHaveBeenCalledOnce();
  });
  it("reports a real playback error", async () => {
    const onerror = vi.fn();
    const pending = speakCloudMany(["An error test."], false, { onerror });
    await flush();
    instances[0]!.onerror?.();
    expect(await settled(pending)).toBe(false);
    expect(onerror).toHaveBeenCalledOnce();
  });
});
