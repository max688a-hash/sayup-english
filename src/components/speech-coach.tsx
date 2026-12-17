import { tr, getContentLang , trn} from '@/lib/tr';
import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCheck, Loader2, Mic, Play, RotateCcw, Square, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { recordWav } from '@/lib/record-wav';
import { getApiUrl } from '@/lib/api-config';
import { evaluateSpokenText } from '@/lib/speech-evaluator';
import { shouldSkipRecord } from '@/lib/record-hygiene';
import { useExclusiveAudio } from '@/hooks/use-exclusive-audio';
import { cancelNativeSpeech, isNativeSpeechAvailable, startNativeSpeech, stopNativeSpeech } from '@/lib/native-speech';
import { segmentHints, hintIssues, hintSuggestions } from '@/lib/speech-segments';

export type Analysis = { score: number; verdict: 'good' | 'needs_work' | 'retry'; summary: string; issues: { word: string; problem: string; fix: string }[]; suggestions: string[]; next_try: string };
export type PracticeRecord = { id: string; target: string; heard: string; analysis: Analysis; audioUrl: string; at: Date; waveform?: number[]; seconds?: number; remote?: boolean };

type Phase = 'idle' | 'recording' | 'analyzing' | 'done' | 'retry' | 'error';

export function SpeechCoach({
  target,
  targets,
  autoStart,
  unscored = false,
  freeResponse = false,
  onPassed,
  onRecord,
  onDone,
}: {
  target: string;
  targets?: string[];
  autoStart?: boolean;
  unscored?: boolean;
  freeResponse?: boolean;
  onPassed: (heard: string) => void;
  onRecord: (r: PracticeRecord) => void;
  onDone?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [heard, setHeard] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [audioUrl, setAudioUrl] = useState('');
  const { playingUrl, toggle: togglePlayback } = useExclusiveAudio();
  const [seconds, setSeconds] = useState(0);
  const rec = useRef<Awaited<ReturnType<typeof recordWav>> | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const abort = useRef<AbortController | null>(null);
  const speechRecognizer = useRef<any>(null);
  const startRef = useRef<null | (() => Promise<void>)>(null);
  const recognizedText = useRef<string>('');
  const usingNative = useRef(false);
  // 多候选目标（情景对话：任一备选中都可被说出）：heard 对每个候选评分取最高，
  // 通过时回传匹配到的规范句（消息文本干净、zh 映射必命中），判定走本地评分。
  const candidates = targets && targets.length > 1 ? targets : [target];
  const multi = candidates.length > 1;
  const bestMatch = (heardText: string, secs?: number) => {
    let bt = target;
    let ba = evaluateSpokenText(target, heardText, secs);
    for (const t of candidates) {
      const a = evaluateSpokenText(t, heardText, secs);
      if (a.score > ba.score) { bt = t; ba = a; }
    }
    return { matched: bt, analysis: ba };
  };

  useEffect(() => () => {
    rec.current?.cancel();
    abort.current?.abort();
    try { speechRecognizer.current?.stop(); } catch {}
    void cancelNativeSpeech();
    if (tick.current) clearInterval(tick.current);
  }, []);

  useEffect(() => {
    startRef.current = start;
  });

  useEffect(() => {
    rec.current?.cancel();
    rec.current = null;
    abort.current?.abort();
    try { speechRecognizer.current?.stop(); } catch {}
    void cancelNativeSpeech();
    setPhase('idle');
    setAnalysis(null);
    setHeard('');
    setMessage('');
    recognizedText.current = '';
    if (!autoStart || typeof window === 'undefined' || localStorage.getItem('sayup-mic-consent') !== '1') return;
    const t = setTimeout(() => { void startRef.current?.(); }, 250);
    return () => clearTimeout(t);
  }, [target, autoStart]);

  async function start() {
    setAnalysis(null);
    setHeard('');
    setMessage('');
    setAudioUrl('');
    recognizedText.current = '';

    // Unscored recording consent is separate from consent to upload for scoring.
    const consentKey = unscored
      ? "sayup-mic-unscored-consent"
      : freeResponse
        ? "sayup-mic-free-response-consent"
        : "sayup-mic-consent";
    if (localStorage.getItem(consentKey) !== "1") {
      const prompt = unscored
        ? tr("自由表达需要使用麦克风和设备录音功能，原生设备可能调用语音识别。本次录音不提交给语音评分接口，也不自动打分。同意继续吗？")
        : freeResponse
          ? tr("语音作答评估需要使用麦克风。Web 端录音可能发送到语音分析服务处理；原生端使用设备语音功能。转写文本和评分元数据可能保存为学习记录；不保存原始波形。请先查阅应用隐私说明，同意继续吗？")
          : tr("跟读评估需要使用麦克风。Web 端录音可能发送到语音分析服务处理；原生端使用设备语音功能。请先查阅应用隐私说明，同意继续吗？");
      if (!window.confirm(prompt)) return;
      localStorage.setItem(consentKey, "1");
    }
    // 原生 iOS：全程本地——端侧识别+录 WAV 一个引擎搞定，秒回，不联网。
    if (isNativeSpeechAvailable()) {
      try {
        await startNativeSpeech();
        usingNative.current = true;
        setPhase('recording');
        setSeconds(0);
        tick.current = setInterval(() => setSeconds((s) => { if (s + 1 >= 30) void stop(); return s + 1; }), 1000);
      } catch {
        setPhase('error');
        setMessage(tr('无法打开麦克风或语音识别，请在设置中允许麦克风和语音识别权限后再试。'));
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setPhase('error');
      setMessage(tr('当前环境不支持录音，请检查麦克风权限。'));
      return;
    }
    try {
      rec.current = await recordWav();
      setPhase('recording');
      setSeconds(0);
      tick.current = setInterval(() => setSeconds((s) => { if (s + 1 >= 30) void stop(); return s + 1; }), 1000);

      // Start on-device speech recognition in parallel
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec && !unscored) {
        try {
          const sr = new SpeechRec();
          sr.continuous = true;
          sr.interimResults = true;
          sr.lang = 'en-US';
          sr.onresult = (ev: any) => {
            let str = '';
            for (let i = 0; i < ev.results.length; i++) {
              str += ev.results[i][0].transcript + ' ';
            }
            const clean = str.trim();
            // 活体练习路径不按内容丢弃转写：学习者可能真的在念 test/sample 等单词，
            // ASR 也可能把整句坍缩成重复词——在这里静默丢弃 = 真实练习被吞成"没录到"。
            // 模拟器伪桩的卫生闸守在建档/展示边界（isDummyRecord/shouldSkipRecord），
            // 不靠堵死活体反馈来防污染（尺度裁定：hygiene 规则不当活体硬闸）。
            if (clean) {
              recognizedText.current = clean;
            }
          };
          sr.onerror = () => {};
          sr.onend = () => {};
          sr.start();
          speechRecognizer.current = sr;
        } catch {
          // speech recognition init optional
        }
      }
    } catch (e) {
      setPhase('error');
      setMessage(e instanceof DOMException && e.name === 'NotAllowedError' ? tr('没有麦克风权限。请在设置中允许使用麦克风后再试。') : tr('无法打开麦克风，请检查设备后重试。'));
    }
  }

  async function stop() {
    if (tick.current) { clearInterval(tick.current); tick.current = null; }
    try { speechRecognizer.current?.stop(); } catch {}

    // 原生链：停录即得端侧转写 → 本地评分 → 立即推进，零网络往返。
    if (usingNative.current) {
      usingNative.current = false;
      let r;
      try {
        r = await stopNativeSpeech();
      } catch {
        setPhase('retry');
        setMessage(tr('没有录到声音，请再说一次。'));
        return;
      }
      const url = r.wavUrl;
      if (url) setAudioUrl(url);
      if (unscored) {
        if (!r.voiced) { setPhase('retry'); setMessage(tr('没有听到你的声音，请靠近麦克风再试。')); return; }
        setPhase('done');
        onDone?.();
        return; // Free expression is recorded for replay, not judged against a script.
      }
      const heardText = r.transcript.trim();
      // 空转写 = 零有效证据：不评分、不推进、不建档——识别失败只能重说，
      // 绝不能像旧逻辑那样给空录音 72 分 needs_work 假通过跳页。
      if (!heardText) {
        setPhase('retry');
        setMessage(r.recogError
          ? tr('语音识别暂时不可用，请稍后再试一次。')
          : r.voiced
            ? tr('听到了声音但没有识别出内容，请靠近麦克风把句子说清楚再试一次。')
            : tr('没有听到你的声音，请靠近麦克风，把句子完整地再说一次。'));
        return;
      }
      // 活体练习不按内容清零：真实学习者可能念 test/sample 等单词，ASR 也可能
      // 把整句坍缩成重复词——清零会把真实练习吞成"没录到"。模拟器伪桩由建档/
      // 展示边界的 isDummyRecord/shouldSkipRecord 拦截，不在评分前掐灭证据。
      const finalHeard = heardText;
      if (!finalHeard) {
        setPhase('retry');
        setMessage(tr('没有识别到内容，请靠近麦克风把句子完整地说一次。'));
        return;
      }
      const { matched, analysis: rawAnalysis } = bestMatch(finalHeard, r.seconds);
      // C 层近似提示：端侧逐词置信度→"识别器没把握的词"；时长差→停顿提示。
      const segHint = segmentHints(r.segments, r.seconds);
      const finalAnalysis = {
        ...rawAnalysis,
        issues: [...rawAnalysis.issues, ...hintIssues(segHint)].slice(0, 4),
        suggestions: [...rawAnalysis.suggestions, ...hintSuggestions(segHint)].slice(0, 4),
      };
      setHeard(finalHeard);
      if (!freeResponse) setAnalysis(finalAnalysis);
      setPhase(freeResponse || finalAnalysis.verdict !== 'retry' ? 'done' : 'retry');
      const shouldPass = Boolean(finalHeard) && (freeResponse || finalAnalysis.verdict !== "retry");
      if (!freeResponse && finalAnalysis.verdict === 'retry') {
        setMessage(tr('这次没有说完整，请再重复一次。'));
      }
      if (shouldPass) {
        onPassed(freeResponse ? finalHeard : multi ? matched : finalHeard || target);
      }
      if (!shouldSkipRecord(finalHeard, finalAnalysis.verdict)) {
        onRecord({
          id: crypto.randomUUID(),
          target: matched,
          heard: finalHeard,
          analysis: finalAnalysis,
          audioUrl: url,
          at: new Date(),
          waveform: r.waveform,
          seconds: r.seconds,
        });
      }
      return;
    }

    const r = rec.current; rec.current = null;
    if (!r) return;
    let result;
    try { result = await r.stop(); } catch { setPhase('retry'); setMessage(tr('没有录到声音，请再说一次。')); return; }
    if (!result.voiced) { setPhase('retry'); setMessage(tr('没有听到你的声音，请靠近麦克风，把句子完整地再说一次。')); return; }
    const url = URL.createObjectURL(result.file); setAudioUrl(url);
    if (unscored) { setPhase('done'); onDone?.(); return; } // No speech-analysis request or scored record.
    setPhase('analyzing');
    const ctrl = new AbortController(); abort.current = ctrl;

    let finalAnalysis: Analysis | null = null;
    let finalHeard = recognizedText.current.trim();

    try {
      const form = new FormData();
      form.append('file', result.file);
      form.append('target', target);
      form.append('lang', getContentLang());

      // Try network analysis with timeout
      // Server STT + LLM analysis measured at ~6-9s; allow headroom for longer recordings
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 20000));
      const fetchPromise = fetch(getApiUrl('/api/speech-analyze'), { method: 'POST', body: form, signal: ctrl.signal })
        .then(async (res) => {
          if (!res.ok) return null;
          const data = await res.json().catch(() => null);
          return data;
        })
        .catch(() => null);

      const data = await Promise.race([fetchPromise, timeoutPromise]);
      if (data && data.status === 'ok' && data.analysis) {
        finalAnalysis = data.analysis as Analysis;
        finalHeard = data.heard || finalHeard;
      } else if (data && data.status === 'no_speech') {
        finalAnalysis = {
          score: 0,
          verdict: 'retry',
          summary: tr('没有检测到清晰的人声，请靠近麦克风重新录音。'),
          issues: [],
          suggestions: [],
          next_try: tr('把整句完整读一遍，注意发音清晰度。'),
        };
      }
    } catch {}

    // Fallback to intelligent on-device speech evaluation if remote API is unavailable
    // 多候选时云端评分无效（API 只吃单目标），一律本地最佳匹配定分。
    let matched = target;
    if (multi) {
      const b = bestMatch(finalHeard, result.seconds);
      matched = b.matched; finalAnalysis = b.analysis;
    } else if (!finalAnalysis) {
      finalAnalysis = evaluateSpokenText(target, finalHeard, result.seconds);
    }

    // 空转写 = 零有效证据：不评分、不推进、不建档（与原生链同规则）。
    if (!finalHeard) {
      setAnalysis(null);
      setPhase('retry');
      setMessage(tr('没有识别到内容，请靠近麦克风把句子完整地说一次。'));
      return;
    }

    setHeard(finalHeard);
    if (!freeResponse) setAnalysis(finalAnalysis);
    setPhase(freeResponse || finalAnalysis.verdict !== 'retry' ? 'done' : 'retry');
    const shouldPass = Boolean(finalHeard) && (freeResponse || finalAnalysis.verdict !== "retry");
    if (!freeResponse && finalAnalysis.verdict === 'retry') {
      setMessage(tr('这次没有说完整，请再重复一次。'));
    }
    if (shouldPass) {
      onPassed(freeResponse ? finalHeard : multi ? matched : finalHeard || target);
    }
    // 没录到有效人声/有效识别 = 没有记录可言：不入列表、不写云端、不进错题本。
    if (!shouldSkipRecord(finalHeard, finalAnalysis.verdict)) {
      onRecord({
        id: crypto.randomUUID(),
        target: matched,
        heard: finalHeard,
        analysis: finalAnalysis,
        audioUrl: url,
        at: new Date(),
        waveform: result.waveform,
        seconds: result.seconds,
      });
    }
  }

  const tone = !analysis ? '' : analysis.score >= 85 ? 'good' : analysis.score >= 60 ? 'mid' : 'low';
  const startLabel =
    analysis || phase === "retry" || phase === "done"
      ? tr("再录一次")
      : unscored
        ? tr("开始自由表达录音")
        : freeResponse
          ? tr("开始语音作答录音")
          : tr("开始跟读录音");
  return <div className="coach">
    {phase === 'recording'
      ? <Button className="w-full h-12 recording" onClick={() => void stop()}><Square size={16} />{unscored ? tr('说完了，结束录音 · {0}s', seconds) : tr('说完了，开始分析 · {0}s', seconds)}</Button>
      : <Button className="w-full h-12" disabled={phase === 'analyzing'} onClick={() => void start()}>{phase === 'analyzing' ? <><Loader2 className="animate-spin" size={18} />{tr('正在听你的发音…')}</> : <><Mic size={18} />{startLabel}</>}</Button>}
    {phase === 'recording' && <p className="coach-hint"><span className="rec-dot" />{unscored || freeResponse || target.startsWith("[FREE]") ? tr("正在录音，请用英语回答") : tr("正在录音，请读：{0}", target)}</p>}
    {(phase === 'retry' || phase === 'error') && <div className={cn('coach-alert', phase)} role="alert"><AlertTriangle size={16} /><span>{message}</span></div>}
    {unscored && phase === 'done' && <div className="feedback-box">
      <p>{tr('录音完成。本次不自动评分，也不能据此判断任务是否完成；可回听并自己检查。')}</p>
      {audioUrl ? <Button variant="ghost" size="sm" onClick={() => togglePlayback(audioUrl)} aria-pressed={playingUrl === audioUrl}>{playingUrl === audioUrl ? <><Square size={14} />{tr('停止')}</> : <><Play size={14} />{tr('听我的录音')}</>}</Button> : <p>{tr('本设备没有提供可回放录音。')}</p>}
    </div>}
    {analysis && <div className="feedback-box">
      <div className="flex items-center justify-between gap-3"><span className={cn('coach-verdict', tone)}>{analysis.verdict === 'good' ? <CheckCheck size={17} /> : <Target size={17} />}{analysis.verdict === 'good' ? tr('说得准确') : analysis.verdict === 'retry' ? tr('需要重说') : tr('还有要纠正的地方')}</span><span className={cn('feedback-score', tone)}>{trn(analysis.score)}<span>/100</span></span></div>
      <p className="coach-heard"><b>{tr('识别到：')}</b>{heard || tr('（无）')}</p>
      <p className="mt-2 text-sm">{trn(analysis.summary)}</p>
      {analysis.issues.length > 0 && <ul className="coach-issues">{analysis.issues.map((i, k) => <li key={k}><b>{trn(i.word)}</b><span>{trn(i.problem)}</span><em>{tr('纠正：{0}', i.fix)}</em></li>)}</ul>}
      {analysis.suggestions.length > 0 && <><p className="coach-sub">{tr('改进建议')}</p><ol className="coach-tips">{analysis.suggestions.map((s, k) => <li key={k}>{s}</li>)}</ol></>}
      <p className="coach-next"><RotateCcw size={13} />{tr('下次注意：{0}', analysis.next_try)}</p>
      <div className="flex items-center justify-between mt-3">{audioUrl && <Button variant="ghost" size="sm" onClick={() => togglePlayback(audioUrl)} aria-pressed={playingUrl === audioUrl}>{playingUrl === audioUrl ? <><Square size={14} />{tr('停止')}</> : <><Play size={14} />{tr('听我的录音')}</>}</Button>}<span className="text-[10px] text-muted-foreground">{tr('按识别文本与逐词把握度判断，近似评估，非音素级发音分')}</span></div>
    </div>}
  </div>;
}
