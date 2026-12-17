/**
 * 发音近似提示（C 层）：把端侧识别的逐词置信度/时长转成诚实提示。
 * 这是识别器把握度的代理信号——不是音素级声学评分，
 * 只能标"这个词识别器没把握（可能发音不清/环境吵）"和节奏停顿。
 */

export type SpeechSegment = { text: string; conf: number; dur: number };
export type SegmentHints = {
  /** 识别器把握偏低的词（conf < 0.45），提示可能发音不清。 */
  weakWords: { word: string; conf: number }[];
  /** 录音总时长明显大于词面时长 = 句中停顿长。 */
  longPauses: boolean;
  /** 每分钟词数（按词面时长计），过低提示语速偏慢。 */
  wpm: number;
};

const LOW_CONF = 0.45;

export function segmentHints(segments: SpeechSegment[], seconds: number): SegmentHints {
  const words = segments
    .map((s) => ({ word: s.text.trim(), conf: s.conf, dur: s.dur }))
    .filter((s) => s.word);
  const spokenDur = words.reduce((a, s) => a + s.dur, 0);
  const wpm = spokenDur > 0.2 ? Math.round((words.length / spokenDur) * 60) : 0;
  return {
    weakWords: words.filter((s) => s.conf < LOW_CONF).slice(0, 3),
    longPauses: seconds > 0 && words.length >= 4 && seconds - spokenDur > 1.2,
    wpm,
  };
}

export function hintIssues(h: SegmentHints) {
  return h.weakWords.map((w) => ({
    word: w.word,
    problem: "识别器对这个词把握不高，可能发音不够清晰或环境嘈杂",
    fix: "把这个词放慢咬清楚再试一次",
  }));
}

export function hintSuggestions(h: SegmentHints): string[] {
  const out: string[] = [];
  if (h.longPauses) out.push("句子中间停顿较长，试着一口气把整句说完");
  if (h.wpm > 0 && h.wpm < 60) out.push("语速偏慢，跟着示范音的节奏再快一点");
  return out;
}
