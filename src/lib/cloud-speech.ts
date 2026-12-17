import type { DemoVoice } from '@/lib/member-voices';
import { getApiUrl } from '@/lib/api-config';
// Client helper: plays cloud-synthesized demo audio (consistent, natural voice
// on every device). Falls back to the device's speechSynthesis when the cloud
// voice is unavailable, so the app never goes silent.
const cache = new Map<string, string>();
let current: HTMLAudioElement | null = null;
let playbackId = 0;
let cancelCurrentPlayback: (() => void) | null = null;

export function stopCloudSpeech() {
  playbackId++;
  const audio = current;
  current = null;
  const cancel = cancelCurrentPlayback;
  cancelCurrentPlayback = null;
  cancel?.();
  if (audio) { audio.pause(); audio.src = ""; }
}

/**
 * 独占式音频播放器：打断并销毁所有其他正在播放的录音、示范发音与 TTS，彻底避免多音频混响打架
 */
export type ExclusiveAudioHooks = SpeakHooks & { oncancel?: () => void };

export function playExclusiveAudio(url: string, hooks: ExclusiveAudioHooks = {}): HTMLAudioElement {
  stopCloudSpeech();
  const requestId = playbackId;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  const audio = new Audio(url);
  current = audio;
  let settled = false;
  const finish = (kind: 'ended' | 'error' | 'cancelled') => {
    if (settled) return;
    settled = true;
    if (current === audio) current = null;
    if (kind === 'ended') hooks.onend?.();
    else if (kind === 'cancelled') hooks.oncancel?.();
    else hooks.onerror?.();
  };
  audio.onplay = () => { if (!settled) hooks.onstart?.(); };
  audio.onended = () => finish('ended');
  audio.onpause = () => finish('cancelled');
  audio.onerror = () => finish(requestId === playbackId ? 'error' : 'cancelled');
  audio.play().catch(() => finish(requestId === playbackId ? 'error' : 'cancelled'));
  return audio;
}

export type SpeakHooks = { onstart?: () => void; onend?: () => void; onerror?: () => void };

// Built-in neural recordings shipped with the app (public/audio). Offline, no server cost.
let localIndex: Promise<Record<string, string>> | null = null;
const voiceIndexes = new Map<DemoVoice, Promise<Record<string, string>>>();
const voiceUrls = new Map<string, string>();
async function recordedVoiceUrl(path: string) {
  const existing = voiceUrls.get(path);
  if (existing) return existing;
  let audioCache: Cache | null = null;
  try { audioCache = await caches.open('sayup-audio-v2'); } catch { /* storage unavailable */ }
  let response = await audioCache?.match(path);
  if (!response) {
    response = await fetch(path);
    if (!response.ok) throw new Error('recording unavailable');
    try { await audioCache?.put(path, response.clone()); } catch { /* cache quota */ }
  }
  const blob = await response.blob();
  if (!blob.size) throw new Error('empty recording');
  const url = URL.createObjectURL(blob);
  voiceUrls.set(path, url);
  return url;
}
export const loosenKey = (t: string) => (t || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
let swTried = false;
function registerAudioCache() {
  if (swTried || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  swTried = true;
  try { if (window.self !== window.top) return; } catch { return; }
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
function loadIndex() {
  registerAudioCache();
  if (!localIndex) localIndex = fetch("/audio/index.json").then(r => { if (!r.ok) throw new Error("audio index unavailable"); return r.json(); }).catch(() => { localIndex = null; return {}; });
  return localIndex;
}
function loadVoiceIndex(voice: DemoVoice) {
  registerAudioCache();
  let pending = voiceIndexes.get(voice);
  if (!pending) {
    pending = fetch(`/audio/v/${voice}/index.json`).then(r => { if (!r.ok) throw new Error('voice index'); return r.json(); }).catch(() => { voiceIndexes.delete(voice); return {} as Record<string, string>; });
    voiceIndexes.set(voice, pending);
  }
  return pending;
}

const splitSentences = (text: string) => text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(s => s.trim()).filter(Boolean) ?? [];
const voicePath = (voice: DemoVoice, hash: string) => voice === 'ava' ? `/audio/${hash}.mp3` : `/audio/v/${voice}/${hash}.mp3`;

// Resolve a whole line of text to the ordered recording file paths that cover it.
// Recordings are keyed by full line, so a multi-sentence turn is one file; only if
// the caller merged several lines do we fall back to per-sentence keys.
async function recordingPaths(text: string, voice: DemoVoice): Promise<{ voice: DemoVoice; paths: string[] } | null> {
  let index = voice === 'ava' ? await loadIndex() : await loadVoiceIndex(voice);
  const key = loosenKey(text);
  if (index[key]) return { voice, paths: [voicePath(voice, index[key])] };
  const sentences = splitSentences(text);
  const hashes = sentences.map(s => index[loosenKey(s)]);
  if (sentences.length > 1 && hashes.every((h): h is string => !!h)) {
    return { voice, paths: hashes.map(h => voicePath(voice, h)) };
  }
  if (voice !== 'ava') {
    index = await loadIndex();
    if (index[key]) return { voice: 'ava', paths: [`/audio/${index[key]}.mp3`] };
    const avaHashes = sentences.map(s => index[loosenKey(s)]);
    if (sentences.length > 1 && avaHashes.every((h): h is string => !!h)) {
      return { voice: 'ava', paths: avaHashes.map(h => `/audio/${h}.mp3`) };
    }
  }
  return null;
}

function playOnce(url: string, slow: boolean, onstart: (() => void) | undefined): Promise<boolean> {
  return new Promise(resolve => {
    const audio = new Audio(url);
    audio.playbackRate = slow ? 0.75 : 1;
    (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    current = audio;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (current === audio) current = null;
      if (cancelCurrentPlayback === cancel) cancelCurrentPlayback = null;
      resolve(ok);
    };
    const cancel = () => finish(false);
    cancelCurrentPlayback = cancel;
    audio.onplay = () => { if (!settled) onstart?.(); };
    audio.onended = () => finish(true);
    audio.onpause = () => finish(false);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

async function playTts(text: string, slow: boolean, requestId: number): Promise<string | null> {
  const key = `${slow ? "s" : "n"}|${text}`;
  let url = cache.get(key);
  if (!url) {
    try {
      const res = await fetch(getApiUrl("/api/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, slow }),
      });
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob.size) return null;
      url = URL.createObjectURL(blob);
      cache.set(key, url);
    } catch { return null; }
  }
  return requestId === playbackId ? url : null;
}

/**
 * Play one or more whole lines in order. Each line resolves by its full normalized
 * key (the unit audio is baked at), so merged reply+question sequences never get
 * silently split into un-recorded fragments. A newer speak call cancels the queue.
 */
export async function speakCloudMany(texts: string[], slow: boolean, hooks: SpeakHooks = {}, voice: DemoVoice = 'ava'): Promise<boolean> {
  try {
    stopCloudSpeech();
    const requestId = playbackId;
    let started = false;
    let failed = false;
    for (const text of texts.filter(t => t.trim())) {
      if (requestId !== playbackId) return true;
      const resolved = await recordingPaths(text, voice);
      if (requestId !== playbackId) return true;
      if (resolved) {
        for (const path of resolved.paths) {
          if (requestId !== playbackId) return true;
          const url = await recordedVoiceUrl(path).catch(() => path);
          if (requestId !== playbackId) return true;
          const ok = await playOnce(url, slow, started ? undefined : hooks.onstart);
          if (requestId !== playbackId) return true;
          started = true;
          if (!ok) failed = true;
        }
      } else if (voice === 'ava') {
        const url = await playTts(text, slow, requestId);
        if (requestId !== playbackId) return true;
        if (!url) { failed = true; continue; }
        const ok = await playOnce(url, slow, started ? undefined : hooks.onstart);
        if (requestId !== playbackId) return true;
        started = true;
        if (!ok) failed = true;
      } else {
        failed = true;
      }
    }
    if (requestId !== playbackId) return true;
    if (failed) hooks.onerror?.();
    else hooks.onend?.();
    return !failed;
  } catch {
    return false;
  }
}

export async function speakCloud(text: string, slow: boolean, hooks: SpeakHooks = {}, voice: DemoVoice = 'ava'): Promise<boolean> {
  return speakCloudMany([text], slow, hooks, voice);
}
