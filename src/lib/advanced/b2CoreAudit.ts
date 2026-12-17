import type { B2CoreMission } from "./b2CoreMissions";

export function b2CoreMatrixIssues(missions: B2CoreMission[]): string[] {
  const issues: string[] = [];
  if (missions.length === 0) issues.push("no B2 core missions");
  const ids = new Set<string>();
  for (const mission of missions) {
    if (ids.has(mission.id)) issues.push(`duplicate mission id: ${mission.id}`);
    ids.add(mission.id);

    const moveIdCounts = new Map<string, number>();
    for (const move of mission.moves)
      moveIdCounts.set(move.id, (moveIdCounts.get(move.id) ?? 0) + 1);
    for (const [moveId, count] of moveIdCounts) {
      if (count > 1) issues.push(`${mission.id} duplicate move id ${moveId}`);
    }

    const moveIds = new Set(mission.moves.map((move) => move.id));
    const roundIds = new Set<string>();
    const roundMoveCounts = new Map<string, number>();
    for (const round of mission.practice.rounds) {
      if (roundIds.has(round.id)) issues.push(`${mission.id} duplicate round id ${round.id}`);
      roundIds.add(round.id);
      const move = mission.moves.find((item) => item.id === round.moveId);
      if (!move) {
        issues.push(`${mission.id}/${round.id} references missing move ${round.moveId}`);
      } else if (round.voiceTargets.join("\u001f") !== move.positiveExamples.join("\u001f")) {
        issues.push(
          `${mission.id}/${round.id} voiceTargets do not equal ${round.moveId} positiveExamples`,
        );
      }
      roundMoveCounts.set(round.moveId, (roundMoveCounts.get(round.moveId) ?? 0) + 1);
    }
    for (const move of mission.moves) {
      if (roundMoveCounts.get(move.id) !== 1)
        issues.push(
          `${mission.id}/${move.id} is practiced ${roundMoveCounts.get(move.id) ?? 0} times instead of once`,
        );
    }
    for (const move of mission.moves) {
      if (move.signals.length < 2)
        issues.push(`${mission.id}/${move.id} has fewer than two semantic signal groups`);
      if (move.positiveExamples.length === 0)
        issues.push(`${mission.id}/${move.id} has no positive example`);
      if (move.negativeExamples.length === 0)
        issues.push(`${mission.id}/${move.id} has no negative example`);
      for (const signal of move.signals) {
        for (const pattern of signal.patterns) {
          if (pattern.flags.includes("g"))
            issues.push(`${mission.id}/${move.id}/${signal.id} uses stateful regex g flag`);
        }
      }
    }

    const checkTypes = new Set(mission.comprehensionChecks.map((check) => check.type));
    if (checkTypes.size < 2) issues.push(`${mission.id} uses only one comprehension check type`);
    const checkIds = new Set<string>();
    for (const check of mission.comprehensionChecks) {
      if (checkIds.has(check.id))
        issues.push(`${mission.id} duplicate comprehension id ${check.id}`);
      checkIds.add(check.id);
      if (check.type === "choice") {
        if (check.answer < 0 || check.answer >= check.options.length)
          issues.push(`${mission.id}/${check.id} choice answer out of range`);
      } else {
        if (check.answers.length === 0)
          issues.push(`${mission.id}/${check.id} multi answers empty`);
        if (new Set(check.answers).size !== check.answers.length)
          issues.push(`${mission.id}/${check.id} duplicate multi answer`);
        for (const answer of check.answers) {
          if (answer < 0 || answer >= check.options.length)
            issues.push(`${mission.id}/${check.id} multi answer out of range`);
        }
      }
    }

    if (mission.transfer.rule.signals.length < 2)
      issues.push(`${mission.id}/transfer has fewer than two semantic signal groups`);
    if (mission.transfer.rule.positiveExamples.length === 0)
      issues.push(`${mission.id}/transfer has no positive example`);
    if (mission.transfer.rule.negativeExamples.length === 0)
      issues.push(`${mission.id}/transfer has no negative example`);
    if (mission.closure.rule.signals.length < 3)
      issues.push(`${mission.id}/closure has fewer than three semantic signal groups`);
    if (mission.closure.rule.positiveExamples.length === 0)
      issues.push(`${mission.id}/closure has no positive example`);
    if (mission.closure.rule.negativeExamples.length === 0)
      issues.push(`${mission.id}/closure has no negative example`);
  }
  const roundCounts = missions.map((mission) => mission.practice.rounds.length);
  const mostCommon = Math.max(
    ...roundCounts.map((count) => roundCounts.filter((item) => item === count).length),
  );
  if (missions.length >= 3 && mostCommon > missions.length / 2) {
    issues.push(`guided round counts are templated: ${roundCounts.join(",")}`);
  }
  return issues;
}
