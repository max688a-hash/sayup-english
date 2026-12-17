// 离线助教：词典 + 口语硬映射为主脑（非生成式 LLM）。
// 能查到的词义/例句/场景句如实给出；做不到的能力诚实返回 null，由上层改走可选云端。
import { lookupSyncEntry, type WordEntry } from "@/lib/dictionary";
import { cleanWordToken } from "@/lib/word-token";

export type TutorKind =
  | "translate"
  | "paraphrase"
  | "explain"
  | "helpMeSay"
  | "toEnglish"
  | "fixEnglish"
  | "examples"
  | "parseSentence"
  | "gradeWriting"
  | "chat";

const SCENE_LINES: Record<string, string[]> = {
  coffee: [
    "I'd like a latte to go, please.",
    "Could I get a medium Americano?",
    "For here or to go?",
  ],
  airport: [
    "I'd like to check in for my flight.",
    "Where is the boarding gate?",
    "Is this the line for security?",
  ],
  supermarket: [
    "Where can I find the milk?",
    "Do you have this in a larger size?",
    "Could I pay by card?",
  ],
  directions: [
    "Excuse me, where is the restroom?",
    "How do I get to the subway station?",
    "Is it far from here?",
  ],
  default: [
    "Could you help me with this, please?",
    "Sorry, could you say that again?",
    "Thank you so much.",
  ],
};

function pickSceneKey(context: string): keyof typeof SCENE_LINES {
  const c = context.toLowerCase();
  if (/coffee|咖啡/.test(c)) return "coffee";
  if (/airport|机场|flight|值机/.test(c)) return "airport";
  if (/supermarket|超市|shopping/.test(c)) return "supermarket";
  if (/direction|问路|street|restroom/.test(c)) return "directions";
  return "default";
}

function firstEnglishToken(text: string): string {
  const m = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/);
  return m ? m[0] : "";
}

function formatEntryBrief(entry: WordEntry): string {
  const bits = [
    entry.word,
    entry.phonetic ? entry.phonetic : "",
    entry.pos ? entry.pos : "",
    entry.meaning,
  ].filter(Boolean);
  return bits.join(" · ");
}

function glossSentence(text: string): string | null {
  const tokens = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
  if (tokens.length === 0) return null;
  const parts: string[] = [];
  let hits = 0;
  for (const raw of tokens.slice(0, 24)) {
    const e = lookupSyncEntry(raw);
    if (e?.meaning) {
      hits += 1;
      parts.push(`${e.word}：${e.meaning}`);
    } else {
      parts.push(`${raw}：—`);
    }
  }
  if (hits === 0) return null;
  return `【离线词典逐词】\n${parts.join("\n")}`;
}

/** 词典能答则返回文案；答不了返回 null（不假装生成）。 */
export function askOfflineTutor(kind: TutorKind, text: string, context = ""): string | null {
  const trimmed = text.trim();
  if (!trimmed && kind !== "helpMeSay") return null;

  switch (kind) {
    case "translate": {
      const token = firstEnglishToken(trimmed) || cleanWordToken(trimmed);
      const entry = token ? lookupSyncEntry(token) : null;
      if (entry?.meaning && trimmed.split(/\s+/).length <= 2) {
        return entry.meaning;
      }
      return glossSentence(trimmed);
    }
    case "explain": {
      const token = firstEnglishToken(trimmed) || cleanWordToken(trimmed);
      const entry = token ? lookupSyncEntry(token) : null;
      if (entry) {
        const lines = [
          formatEntryBrief(entry),
          entry.example ? `例句：${entry.example}` : "",
          entry.baseWord && entry.baseWord !== entry.word ? `词根：${entry.baseWord}` : "",
        ].filter(Boolean);
        return lines.join("\n");
      }
      return glossSentence(trimmed);
    }
    case "examples": {
      const token = firstEnglishToken(trimmed) || cleanWordToken(trimmed);
      const entry = token ? lookupSyncEntry(token) : null;
      if (entry?.example) return entry.example;
      if (entry?.meaning) return `（词典有义项，暂无独立例句）${entry.word}：${entry.meaning}`;
      return null;
    }
    case "helpMeSay": {
      const lines = SCENE_LINES[pickSceneKey(context || trimmed)] ?? SCENE_LINES["default"];
      return lines!.slice(0, 2).join("\n");
    }
    case "toEnglish":
      // 硬映射由 local-ai COMMON_SPOKEN_MAP 先拦；此处仅对极短词做词典回显
      return null;
    case "paraphrase":
    case "fixEnglish":
    case "parseSentence":
    case "gradeWriting":
    case "chat":
      return null;
    default:
      return null;
  }
}

export function offlineTutorCanHandle(kind: TutorKind): boolean {
  return kind === "translate" || kind === "explain" || kind === "examples" || kind === "helpMeSay";
}
