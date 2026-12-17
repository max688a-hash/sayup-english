import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cloud-progress", () => ({ pullKeys: vi.fn(), pushKey: vi.fn() }));

import { pullKeys, pushKey } from "@/lib/cloud-progress";
import { B2_CORE_MISSIONS } from "@/lib/advanced/b2CoreMissions";
import {
  b2CoreCloudPrefix,
  b2CoreItemKey,
  b2CoreScopeKey,
  b2MissionMissingItems,
  isB2MissionComplete,
  markB2CoreCompleteIfReady,
  markB2CoreItem,
  readB2CoreItems,
  syncB2CoreItems,
} from "@/lib/advanced/b2CoreProgress";

const flight = B2_CORE_MISSIONS.find((item) => item.id === "flight-rebook-care")!;

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(pullKeys).mockResolvedValue([]);
  vi.mocked(pushKey).mockResolvedValue(undefined);
});

describe("B2 核心进度账户隔离与云键", () => {
  it("隔离要求：guest、account-a、account-b 本地槽互不污染", () => {
    markB2CoreItem("flight-rebook-care", "transfer", undefined, null);
    markB2CoreItem("flight-rebook-care", "transfer", undefined, "account-a");
    markB2CoreItem("flight-rebook-care", "closure", undefined, "account-b");

    expect(readB2CoreItems(null)).toEqual(["flight-rebook-care:transfer"]);
    expect(readB2CoreItems("account-a")).toEqual(["flight-rebook-care:transfer"]);
    expect(readB2CoreItems("account-b")).toEqual(["flight-rebook-care:closure"]);
  });

  it("键名要求：云键严格采用规格版本前缀和动作粒度", () => {
    expect(b2CoreCloudPrefix()).toBe("b2-core:r20261216a:");
    expect(b2CoreScopeKey("account-a")).toBe("sayup_b2_core_progress:r20261216a:v1:user:account-a");
    expect(b2CoreItemKey("flight-rebook-care", "move", "ask-alternative-flight")).toBe(
      "flight-rebook-care:move:ask-alternative-flight",
    );
    markB2CoreItem("flight-rebook-care", "move", "ask-alternative-flight", "account-a");
    expect(pushKey).toHaveBeenCalledWith(
      "b2-core:r20261216a:flight-rebook-care:move:ask-alternative-flight",
      "account-a",
    );
  });

  it("完成门禁：缺动作、迁移或收束时不得写 complete 键", () => {
    markB2CoreItem("flight-rebook-care", "transfer", undefined, "account-a");
    markB2CoreItem("flight-rebook-care", "closure", undefined, "account-a");
    expect(markB2CoreCompleteIfReady(flight, "account-a")).toBe(false);
    expect(readB2CoreItems("account-a")).not.toContain("flight-rebook-care:complete");
    expect(isB2MissionComplete(flight, ["flight-rebook-care:complete"])).toBe(false);
    expect(pushKey).not.toHaveBeenCalledWith(
      "b2-core:r20261216a:flight-rebook-care:complete",
      "account-a",
    );
  });

  it("完成门禁：全部必需证据齐备后才写 complete 键", () => {
    for (const item of flight.moves)
      markB2CoreItem("flight-rebook-care", "move", item.id, "account-a");
    markB2CoreItem("flight-rebook-care", "transfer", undefined, "account-a");
    markB2CoreItem("flight-rebook-care", "closure", undefined, "account-a");
    expect(b2MissionMissingItems(flight, readB2CoreItems("account-a"))).toEqual([]);
    expect(isB2MissionComplete(flight, readB2CoreItems("account-a"))).toBe(true);
    expect(markB2CoreCompleteIfReady(flight, "account-a")).toBe(true);
    expect(readB2CoreItems("account-a")).toContain("flight-rebook-care:complete");
    expect(pushKey).toHaveBeenCalledWith(
      "b2-core:r20261216a:flight-rebook-care:complete",
      "account-a",
    );
  });

  it("同步要求：云端与本地合并，离线拉取失败时保留本地进度", async () => {
    markB2CoreItem("flight-rebook-care", "transfer", undefined, "account-a");
    vi.mocked(pullKeys).mockResolvedValue(["flight-rebook-care:closure"]);
    expect(await syncB2CoreItems("account-a")).toEqual(
      expect.arrayContaining(["flight-rebook-care:transfer", "flight-rebook-care:closure"]),
    );

    vi.mocked(pullKeys).mockRejectedValue(new Error("offline"));
    expect(await syncB2CoreItems("account-a")).toEqual(
      expect.arrayContaining(["flight-rebook-care:transfer", "flight-rebook-care:closure"]),
    );
  });
});
