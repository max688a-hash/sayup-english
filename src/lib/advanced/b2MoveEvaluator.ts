import type { B2EvidenceRule } from "./b2CoreMissions";

export type B2EvidenceEvaluation = {
  covered: boolean;
  matchedSignalIds: string[];
  missingSignalIds: string[];
  negativeHit: string | null;
  normalizedText: string;
  reasonZh: string;
};

export type B2EvidenceSource = "user" | "example" | "bot";
export type B2EvidenceState = "covered" | "exposed-only" | "missing";

export function normalizeB2Utterance(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function signalMatches(patterns: RegExp[], text: string): boolean {
  return patterns.some((pattern) => {
    pattern.lastIndex = 0;
    return pattern.test(text);
  });
}

export function evaluateB2EvidenceRule(
  rule: B2EvidenceRule,
  rawText: string,
): B2EvidenceEvaluation {
  const normalizedText = normalizeB2Utterance(rawText);
  if (!normalizedText || normalizedText.length < 4) {
    return {
      covered: false,
      matchedSignalIds: [],
      missingSignalIds: rule.signals.map((signal) => signal.id),
      negativeHit: null,
      normalizedText,
      reasonZh: "没有可评估的完整表达，请写出或说出完整意思。",
    };
  }

  const negative = rule.negativePatterns.find((pattern) => {
    pattern.lastIndex = 0;
    return pattern.test(normalizedText);
  });
  if (negative) {
    return {
      covered: false,
      matchedSignalIds: [],
      missingSignalIds: rule.signals.map((signal) => signal.id),
      negativeHit: negative.source,
      normalizedText,
      reasonZh: "这句话的关键意思与目标动作相反，不能计入完成。",
    };
  }

  const matchedSignalIds = rule.signals
    .filter((signal) => signalMatches(signal.patterns, normalizedText))
    .map((signal) => signal.id);
  const missingSignalIds = rule.signals
    .filter((signal) => !matchedSignalIds.includes(signal.id))
    .map((signal) => signal.id);
  const covered = missingSignalIds.length === 0;

  return {
    covered,
    matchedSignalIds,
    missingSignalIds,
    negativeHit: null,
    normalizedText,
    reasonZh: covered
      ? "已覆盖该交流动作。"
      : `还缺少：${rule.signals
          .filter((signal) => missingSignalIds.includes(signal.id))
          .map((signal) => signal.zh)
          .join("、")}。`,
  };
}

const CHEAP_COPY_FILLER_TOKENS = new Set([
  "a",
  "am",
  "and",
  "answer",
  "are",
  "at",
  "but",
  "for",
  "i",
  "in",
  "is",
  "it",
  "just",
  "me",
  "mine",
  "my",
  "myself",
  "now",
  "of",
  "ok",
  "okay",
  "on",
  "or",
  "own",
  "please",
  "really",
  "response",
  "so",
  "thank",
  "thanks",
  "that",
  "the",
  "then",
  "this",
  "to",
  "well",
  "words",
  "yeah",
  "yes",
  "you",
]);

function meaningfulCopyTokens(tokens: string[]): string[] {
  return tokens.filter((token) => !CHEAP_COPY_FILLER_TOKENS.has(token));
}

function tokenizeNormalized(text: string): string[] {
  return text ? text.split(" ").filter(Boolean) : [];
}

export function isUnadaptedExampleText(examples: string[], rawText: string): boolean {
  const normalized = normalizeB2Utterance(rawText);
  if (!normalized) return false;
  return examples.some((example) => {
    const exposed = normalizeB2Utterance(example);
    if (!exposed) return false;
    if (normalized === exposed) return true;

    const suffix = normalized.startsWith(`${exposed} `)
      ? tokenizeNormalized(normalized.slice(exposed.length))
      : null;
    const prefix = normalized.endsWith(` ${exposed}`)
      ? tokenizeNormalized(normalized.slice(0, normalized.length - exposed.length))
      : null;
    const cheapTokens = suffix ?? prefix;
    return cheapTokens !== null && meaningfulCopyTokens(cheapTokens).length === 0;
  });
}

export function isUnadaptedB2Example(rule: B2EvidenceRule, rawText: string): boolean {
  return isUnadaptedExampleText(rule.positiveExamples.slice(0, 1), rawText);
}

export function evidenceStateForSource(
  rule: B2EvidenceRule,
  rawText: string,
  source: B2EvidenceSource,
): B2EvidenceState {
  if (source !== "user") return "exposed-only";
  return evaluateB2EvidenceRule(rule, rawText).covered ? "covered" : "missing";
}

export function missingSignalLabels(
  rule: B2EvidenceRule,
  evaluation: B2EvidenceEvaluation,
): string[] {
  return rule.signals
    .filter((signal) => evaluation.missingSignalIds.includes(signal.id))
    .map((signal) => signal.zh);
}
