import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { B2CoreHub } from "@/components/b2-core-hub";
import { pullKeys, pushKey } from "@/lib/cloud-progress";
import { markB2CoreItem } from "@/lib/advanced/b2CoreProgress";
import { B2_CORE_MISSIONS } from "@/lib/advanced/b2CoreMissions";

const authState = vi.hoisted(() => ({
  userId: "account-b2-entry" as string | null,
  authReady: true,
  authError: false,
  retry: vi.fn(),
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: authState.userId ? { id: authState.userId } : null,
    ready: authState.authReady,
    error: authState.authError,
    retry: authState.retry,
  }),
}));
vi.mock("@/lib/cloud-progress", () => ({ pullKeys: vi.fn(), pushKey: vi.fn() }));
vi.mock("@/components/b2-core-mission", () => ({
  B2CoreMission: () => <div data-testid="b2-core-mission-child" />,
}));

const APP = fs.readFileSync(path.join(process.cwd(), "src/components/speaking-app.tsx"), "utf8");
const noopSpeak = vi.fn(() => Promise.resolve(true));

async function renderHub() {
  const result = render(<B2CoreHub speak={noopSpeak} onRecord={vi.fn()} onExit={vi.fn()} />);
  await act(async () => {});
  return result;
}

beforeEach(() => {
  localStorage.clear();
  authState.userId = "account-b2-entry";
  authState.authReady = true;
  authState.authError = false;
  authState.retry.mockReset();
  vi.mocked(pullKeys).mockResolvedValue([]);
  vi.mocked(pushKey).mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("B2 日常交流核心入口", () => {
  it("入口要求：学习页仍只有五个分组，B2 核心在口语组第一位", () => {
    const groupsMatch = APP.match(/const LEARN_GROUPS[\s\S]*?= \[([\s\S]*?)\n\];/);
    expect(groupsMatch).not.toBeNull();
    const groupTitles = groupsMatch![1]!.match(/title:\s*["'][^"']+["']/g) ?? [];
    expect(groupTitles).toHaveLength(5);
    const speakingGroup = groupsMatch![1]!.match(
      /\{\s*title:\s*["']口语["'][\s\S]*?items:\s*\[([^\]]+)\]/,
    );
    expect(speakingGroup).not.toBeNull();
    expect(speakingGroup![1]!.trim()).toMatch(/^["']b2-core["']/);
  });

  it("接线要求：CORE_ENTRIES、advanced 类型和 lazy 渲染分支都可解析", () => {
    expect(APP).toMatch(/["']b2-core["']\s*:\s*\{\s*title:\s*["']B2 日常交流核心["']/);
    expect(APP).toMatch(/\|\s*["']b2-core["']/);
    expect(APP).toMatch(/import\(\s*["']@\/components\/b2-core-hub["']\s*\)/);
    expect(APP).toMatch(/advanced\s*===\s*["']b2-core["']\s*&&\s*(?:\(\s*)?<B2CoreHub/);
  });

  it("地图要求：呈现 3 个样例、生活摩擦族、主继续按钮和待测难度", async () => {
    await renderHub();
    expect(screen.getAllByText("航班延误改签与食宿补偿").length).toBeGreaterThan(0);
    expect(screen.getAllByText("银行卡盗刷冻结与拒付").length).toBeGreaterThan(0);
    expect(screen.getAllByText("急诊分诊与药物过敏沟通").length).toBeGreaterThan(0);
    expect(screen.getByText("出行与住宿变故")).toBeInTheDocument();
    expect(screen.getByText("金钱、账户与消费维权")).toBeInTheDocument();
    expect(screen.getByText("医疗与保险")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /继续当前任务/ })).toBeInTheDocument();
    expect(screen.getAllByText("B2 待测").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toContain("科学验证");
    expect(document.body.textContent).not.toContain("已实测 B2");
    expect(document.body.textContent).toContain("离线时为结构化任务训练，不冒充自由 AI 对话");
  });

  it("状态要求：进度加载时显示可理解加载态，不得空白", async () => {
    authState.authReady = false;
    await renderHub();
    expect(screen.getByRole("status")).toHaveTextContent("正在载入 B2 任务进度");
  });

  it("状态要求：账号确认失败时显示可重试错误，不得永久停留在加载态", async () => {
    authState.authReady = false;
    authState.authError = true;
    await renderHub();

    expect(screen.getByRole("alert")).toHaveTextContent("暂时无法确认账号");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(authState.retry).toHaveBeenCalledOnce();
  });

  it("复习要求：全部样例完成后，顶部主行动变为复习入口", async () => {
    for (const mission of B2_CORE_MISSIONS) {
      for (const move of mission.moves)
        markB2CoreItem(mission.id, "move", move.id, authState.userId);
      markB2CoreItem(mission.id, "transfer", undefined, authState.userId);
      markB2CoreItem(mission.id, "closure", undefined, authState.userId);
      markB2CoreItem(mission.id, "complete", undefined, authState.userId);
    }
    await renderHub();
    expect(screen.getByRole("button", { name: /复习第一个任务/ })).toBeInTheDocument();
  });

  it("视觉要求：任务卡使用语义图片，不用 emoji 冒充视觉设计", async () => {
    const { container } = await renderHub();
    const images = [...container.querySelectorAll("img")];
    expect(images.length).toBeGreaterThanOrEqual(3);
    for (const image of images) {
      expect(image.getAttribute("alt")?.length).toBeGreaterThan(4);
      expect(image.className).toContain("aspect-[4/3]");
    }
    expect(document.body.textContent).not.toContain("✈️");
    expect(document.body.textContent).not.toContain("🏦");
    expect(document.body.textContent).not.toContain("🏥");
  });
});
