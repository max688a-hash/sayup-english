import type { PracticeRecord } from "@/components/speech-coach";

export function sanitizeB2PracticeRecord(record: PracticeRecord): PracticeRecord {
  const clean = { ...record, audioUrl: "" };
  delete clean.waveform;
  return clean;
}
