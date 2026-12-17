import { Capacitor, registerPlugin } from "@capacitor/core";

/**
 * On-device speech engine bridge (iOS: SayUpSpeechPlugin).
 * Records WAV + runs SFSpeechRecognizer on-device in a single audio engine,
 * so the whole say → transcript → score loop works fully offline and instantly.
 * Falls back to the web getUserMedia + cloud path when not on native.
 */

export type NativeSpeechResult = {
  transcript: string;
  /** 逐词置信度/时长（端侧识别 segment）——发音近似提示用，非音素评分。 */
  segments: { text: string; conf: number; dur: number }[];
  /** capacitor:// URL playable directly by <audio> for "听我的录音". */
  wavUrl: string;
  seconds: number;
  voiced: boolean;
  waveform: number[];
  /** 识别服务错误（如端侧模型缺失）——空转写时区分"没说话"与"识别挂了"。 */
  recogError: string;
};

type SayUpSpeechPlugin = {
  start(opts: { locale?: string }): Promise<{ state: string; onDevice?: boolean }>;
  stop(): Promise<{
    transcript: string;
    segments?: { text: string; conf: number; dur: number }[];
    recogError?: string;
    wavPath: string;
    seconds: number;
    voiced: boolean;
    waveform: number[];
  }>;
  cancel(): Promise<void>;
};

const plugin = registerPlugin<SayUpSpeechPlugin>("SayUpSpeech");

export function isNativeSpeechAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function startNativeSpeech(locale = "en-US"): Promise<void> {
  await plugin.start({ locale });
}

export async function stopNativeSpeech(): Promise<NativeSpeechResult> {
  const r = await plugin.stop();
  return {
    transcript: (r.transcript ?? "").trim(),
    segments: r.segments ?? [],
    wavUrl: r.wavPath ? Capacitor.convertFileSrc(`file://${r.wavPath}`) : "",
    seconds: r.seconds ?? 0,
    voiced: Boolean(r.voiced),
    waveform: r.waveform ?? [],
    recogError: r.recogError ?? "",
  };
}

export async function cancelNativeSpeech(): Promise<void> {
  try {
    await plugin.cancel();
  } catch {
    // plugin may not be loaded (web) — nothing to cancel
  }
}
