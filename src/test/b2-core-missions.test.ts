import { describe, expect, it } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { B2_CORE_MISSIONS, B2_DIFFICULTY_LABEL } from "@/lib/advanced/b2CoreMissions";
import { b2CoreMatrixIssues } from "@/lib/advanced/b2CoreAudit";
import { ALL_NATURAL_B2_LISTENING } from "@/lib/advanced/listeningB2Natural-2";
import { ALL_PRACTICAL_DOCS } from "@/lib/reading/b2-practical-2";
import { ALL_GRAMMAR_LESSONS } from "@/lib/grammar-b2-lessons-3";
import { B2_PRESSURE_SCENES } from "@/lib/b2-pressure-scenes";
import { LISTENING_PACKS } from "@/lib/advanced/listeningPacks";

describe("B2 日常交流核心任务矩阵", () => {
  it("验收范围：第一刀只含航班、银行、急诊 3 个垂直样例", () => {
    expect(B2_CORE_MISSIONS.map((m) => m.id)).toEqual([
      "flight-rebook-care",
      "bank-fraud-dispute",
      "medical-allergy-triage",
    ]);
    expect(B2_CORE_MISSIONS).toHaveLength(3);
  });

  it("验收完整性：每个任务都含结果、摩擦、输入、理解、动作、迁移和收束", () => {
    for (const mission of B2_CORE_MISSIONS) {
      expect(mission.outcomeZh.length).toBeGreaterThan(12);
      expect(mission.frictionZh.length).toBeGreaterThan(8);
      expect(mission.comprehensionChecks.length).toBeGreaterThanOrEqual(4);
      expect(new Set(mission.comprehensionChecks.map((q) => q.type)).size).toBeGreaterThanOrEqual(
        2,
      );
      expect(mission.moves.length).toBeGreaterThanOrEqual(4);
      for (const round of mission.practice.rounds) {
        const move = mission.moves.find((item) => item.id === round.moveId);
        expect(move, `${mission.id}/${round.id} missing move`).toBeDefined();
        expect(round.voiceTargets, `${mission.id}/${round.id} voice targets`).toEqual(
          move!.positiveExamples,
        );
      }
      expect(mission.transfer.rule.signals.length).toBeGreaterThanOrEqual(2);
      expect(mission.transfer.rule.negativeExamples.length).toBeGreaterThan(0);
      expect(mission.closure.rule.signals.length).toBeGreaterThanOrEqual(3);
      expect(mission.closure.rule.negativeExamples.length).toBeGreaterThan(0);
      expect(mission.practice.openingZh.length).toBeGreaterThan(4);
      expect(mission.practice.closingZh.length).toBeGreaterThan(4);
      expect(mission.transfer.botZh.length).toBeGreaterThan(4);
      expect(mission.transfer.successBotZh.length).toBeGreaterThan(4);
      for (const round of mission.practice.rounds) {
        expect(round.promptZh.length, `${mission.id}/${round.id} promptZh`).toBeGreaterThan(4);
        expect(round.successZh.length, `${mission.id}/${round.id} successZh`).toBeGreaterThan(4);
        expect(round.coachZh.length, `${mission.id}/${round.id} coachZh`).toBeGreaterThan(8);
        expect(round.retryHintZh.length, `${mission.id}/${round.id} retryHintZh`).toBeGreaterThan(
          8,
        );
      }
    }
  });

  it("验收资产引用：自然听力、实用文档、压力场景、桥梁材料和图片都可解析", () => {
    const listeningIds = new Set(ALL_NATURAL_B2_LISTENING.map((x) => x.id));
    const docIds = new Set(ALL_PRACTICAL_DOCS.map((x) => x.id));
    const pressureIds = new Set(B2_PRESSURE_SCENES.map((x) => x.id));
    const packIds = new Set(LISTENING_PACKS.map((x) => x.id));
    const grammarIds = new Set(ALL_GRAMMAR_LESSONS.map((x) => x.id));
    for (const mission of B2_CORE_MISSIONS) {
      expect(listeningIds.has(mission.inputRefs.listeningId), mission.inputRefs.listeningId).toBe(
        true,
      );
      expect(docIds.has(mission.inputRefs.practicalDocId), mission.inputRefs.practicalDocId).toBe(
        true,
      );
      expect(
        pressureIds.has(mission.inputRefs.pressureSceneId),
        mission.inputRefs.pressureSceneId,
      ).toBe(true);
      for (const bridgeId of mission.inputRefs.bridgePackIds)
        expect(packIds.has(bridgeId), bridgeId).toBe(true);
      for (const grammarId of mission.supportRefs.grammarLessonIds)
        expect(grammarIds.has(grammarId), grammarId).toBe(true);
      for (const imageKey of mission.inputRefs.imageKeys) {
        const file = path.join(process.cwd(), "src/assets/scene-gen", `${imageKey}.jpg`);
        expect(fs.existsSync(file), imageKey).toBe(true);
      }
    }
  });

  it("验收理解覆盖：矩阵整体必须覆盖主旨、细节、态度、隐含条件和下一步", () => {
    const focuses = new Set(
      B2_CORE_MISSIONS.flatMap((mission) =>
        mission.comprehensionChecks.map((check) => check.focus),
      ),
    );
    expect(focuses.has("gist")).toBe(true);
    expect(focuses.has("detail")).toBe(true);
    expect(focuses.has("stance")).toBe(true);
    expect(focuses.has("implied-condition")).toBe(true);
    expect(focuses.has("next-step")).toBe(true);
  });

  it("验收反模板烟雾报警：实战回合数不得整齐划一，结尾不得套话", () => {
    const roundCounts = B2_CORE_MISSIONS.map((m) => m.practice.rounds.length);
    expect(new Set(roundCounts).size).toBe(3);
    const endings = B2_CORE_MISSIONS.map((m) => m.practice.closingEn.trim().toLowerCase());
    expect(new Set(endings).size).toBe(3);
    const checkCounts = B2_CORE_MISSIONS.map((m) => m.comprehensionChecks.length);
    expect(new Set(checkCounts).size, `机械理解题数: ${checkCounts.join(",")}`).toBeGreaterThan(1);
    const choiceAnswers = B2_CORE_MISSIONS.flatMap((mission) =>
      mission.comprehensionChecks.flatMap((check) =>
        check.type === "choice" ? [check.answer] : [],
      ),
    );
    expect(
      new Set(choiceAnswers).size,
      `机械正确项位置: ${choiceAnswers.join(",")}`,
    ).toBeGreaterThanOrEqual(3);
    for (const ending of endings) {
      expect(ending).not.toContain("that sounds great");
      expect(ending).not.toContain("i learned a lot");
    }
  });

  it("审计器阴性要求：篡改矩阵时必须报出对应结构问题", () => {
    const tampered = structuredClone(B2_CORE_MISSIONS);
    tampered[0]!.practice.rounds[0]!.voiceTargets = [];
    tampered[1]!.practice.rounds[0]!.moveId = "missing-move";
    tampered[2]!.moves[0]!.signals[0]!.patterns = [/timeout/g];
    const firstCheck = tampered[0]!.comprehensionChecks[0]!;
    if (firstCheck.type === "choice") firstCheck.answer = 99;

    const issues = b2CoreMatrixIssues(tampered);
    expect(issues.join("\n")).toContain("voiceTargets do not equal");
    expect(issues.join("\n")).toContain("references missing move");
    expect(issues.join("\n")).toContain("uses stateful regex g flag");
    expect(issues.join("\n")).toContain("choice answer out of range");
  });

  it("验收审计与难度诚实：矩阵审计无结构问题，标签保持待测", () => {
    expect(b2CoreMatrixIssues(B2_CORE_MISSIONS)).toEqual([]);
    expect(B2_DIFFICULTY_LABEL).toBe("B2 待测");
  });
});
