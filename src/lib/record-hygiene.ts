// 录音记录卫生：识别结果为空转写时不得伪装成真实记录。
// 模拟器 WKWebView 的 SpeechRecognition 会返回占位的 "test" 转写；
// 这类产物不是用户语音，任何层都不得把它存成/显示成「识别到：Test」。

const DUMMY_WORDS = new Set(["test", "undefined", "null", "mock", "lorem", "sample"]);
const FILLER_WORDS = new Set(["ah", "um", "uh", "er", "erm", "hmm", "hm", "oh", "eh"]);
const normW = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\w\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** 转写内容是否全是占位词（1 个或多个）——模拟器伪识别特征，标点归一化 */
export function isDummyTranscript(text: string): boolean {
  const words = normW(text);
  return words.length > 0 && words.every((w) => DUMMY_WORDS.has(w));
}

/** 云端/本地存量伪记录：heard 全是占位词 → 不是用户录音。分数不是桩特征——带分假桩照样洗 */
export function isDummyRecord(heard: string, _score: number): boolean {
  return isDummyTranscript(heard);
}

/**
 * 本次录音是否不值得入「我的录音记录」：
 * 转写为空且判定 retry = 没录到有效人声/有效识别——没有就没有，
 * 不生成记录、不写云端、不进错题本。纯语气词碎片同理按无内容处理。
 */
export function shouldSkipRecord(heard: string, verdict: string): boolean {
  if (verdict !== "retry") return false;
  const words = normW(heard);
  if (words.length === 0) return true;
  return words.every((w) => FILLER_WORDS.has(w));
}
