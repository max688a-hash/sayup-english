import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("audio index recovery", () => {
  it("retries the local index after an HTTP failure instead of caching an empty index forever", async () => {
    let indexRequests = 0;
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url === "/audio/index.json") {
        indexRequests++;
        return indexRequests === 1
          ? new Response("", { status: 503 })
          : new Response(JSON.stringify({ hello: "clip" }), {
              headers: { "content-type": "application/json" },
            });
      }
      if (init?.method === "POST") return new Response("", { status: 503 });
      if (url === "/audio/clip.mp3") return new Response(new Blob(["clip"]));
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal(
      "Audio",
      class {
        onplay: (() => void) | null = null;
        onended: (() => void) | null = null;
        onpause: (() => void) | null = null;
        onerror: (() => void) | null = null;
        src: string;
        playbackRate = 1;
        constructor(src: string) {
          this.src = src;
        }
        play() {
          this.onplay?.();
          queueMicrotask(() => this.onended?.());
          return Promise.resolve();
        }
        pause() {
          this.onpause?.();
        }
      },
    );
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:audio" }));
    const { speakCloud } = await import("@/lib/cloud-speech");
    expect(await speakCloud("Hello.", false)).toBe(false);
    expect(await speakCloud("Hello.", false)).toBe(true);
    expect(indexRequests).toBe(2);
    expect(fetchMock).toHaveBeenCalledWith("/audio/clip.mp3");
  });
});
