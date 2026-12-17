import { useCallback, useEffect, useRef, useState } from "react";
import { playExclusiveAudio } from "@/lib/cloud-speech";

/// 录音独占播放开关：同一按钮播放中再点一次 = 停止；playingUrl 为空 = 没在播。
/// playExclusiveAudio 全局单例（current）：别处起播/停止都会 pause 本元素，
/// 所以监听 pause + ended 即可覆盖「被打断」与「播完」两种清态路径。
export function useExclusiveAudio() {
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggle = useCallback((url: string) => {
    if (urlRef.current === url) {
      urlRef.current = null;
      setPlayingUrl(null);
      // 只停自己起播的那条——stopCloudSpeech 会连坐杀掉 TTS 回复音（current 是共享全局）
      audioRef.current?.pause();
      audioRef.current = null;
      return;
    }
    urlRef.current = url;
    setPlayingUrl(url);
    const a = playExclusiveAudio(url);
    audioRef.current = a;
    const clear = () => {
      if (urlRef.current === url) {
        urlRef.current = null;
        audioRef.current = null;
        setPlayingUrl(null);
      }
    };
    a.addEventListener("ended", clear);
    a.addEventListener("pause", clear);
  }, []);

  useEffect(
    () => () => {
      urlRef.current = null;
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  return { playingUrl, toggle };
}
