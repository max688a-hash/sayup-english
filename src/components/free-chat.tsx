import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mic, Send, Sparkles, Square, Volume2, ShieldAlert, MessageSquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tr, trn } from '@/lib/tr';
import type { Lang } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { chatLocalAI, getCustomAIConfig } from "@/lib/local-ai";
import { B2_CORE_MISSIONS } from "@/lib/advanced/b2CoreMissions";
import {
  evaluateB2EvidenceRule,
  isUnadaptedExampleText,
  missingSignalLabels,
  normalizeB2Utterance,
} from "@/lib/advanced/b2MoveEvaluator";
import { B2_PRESSURE_SCENES, type B2PressureScene } from '@/lib/b2-pressure-scenes';
import { isNativeSpeechAvailable, startNativeSpeech, stopNativeSpeech, cancelNativeSpeech } from '@/lib/native-speech';
import { ClickableSentence } from '@/components/clickable-sentence';
import { DictionarySheet } from '@/components/dictionary-sheet';
import { AISentenceTools } from '@/components/ai-sentence-tools';

type ChatMsg = {
  user: boolean;
  text: string;
  zh?: string | undefined;
  upgrade?: string | undefined;
  note?: string | undefined;
  source?: string | undefined;
};

type SpeakFn = (t: string, speed?: 'slow' | 'normal' | 'current') => void;

const PRESSURE_GATE_MOVES: Record<string, string[][]> = {
  "flight-compensation": [
    ["state-time-constraint"],
    ["establish-carrier-cause"],
    ["negotiate-care-conditions"],
    ["confirm-written-arrangement"],
  ],
  "bank-fraud-dispute": [
    ["deny-unauthorized-charges"],
    ["deny-unauthorized-charges"],
    ["request-credit-replacement"],
  ],
  "medical-allergy-triage": [
    ["quantify-symptoms"],
    ["disclose-allergy", "disclose-current-medication"],
    ["answer-risk-screening"],
  ],
};

function coreRulesForPressureTurn(sceneId: string, turnIndex: number) {
  const moveIds = PRESSURE_GATE_MOVES[sceneId]?.[turnIndex] ?? [];
  const mission = B2_CORE_MISSIONS.find((item) => item.inputRefs.pressureSceneId === sceneId);
  return moveIds.flatMap((moveId) => {
    const rule = mission?.moves.find((item) => item.id === moveId);
    return rule ? [rule] : [];
  });
}

function missingLabelsForRules(rules: ReturnType<typeof coreRulesForPressureTurn>, text: string) {
  const verdicts = rules.map((rule) => evaluateB2EvidenceRule(rule, text));
  const missing = [
    ...new Set(
      verdicts.flatMap((verdict, index) => missingSignalLabels(rules[index]!, verdict)),
    ),
  ];
  return { covered: verdicts.every((verdict) => verdict.covered), missing };
}

export function FreeChat({ speak, onExit }: { speak: SpeakFn; lang?: Lang; onExit: () => void }) {
  const [selectedScene, setSelectedScene] = useState<B2PressureScene | null>(null);
  const [freeOpenMode, setFreeOpenMode] = useState(false);
  const [level, setLevel] = useState<'B1' | 'B2'>('B2');
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [turnIdx, setTurnIdx] = useState(0);
  const [scenarioComplete, setScenarioComplete] = useState(false);
  const [input, setInput] = useState('');
  const [filledHint, setFilledHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [dictWord, setDictWord] = useState<string | null>(null);
  const [dictSentence, setDictSentence] = useState('');
  const recRef = useRef<{ stop(): void } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nativeMic = isNativeSpeechAvailable();
  const hasWebSpeech = typeof window !== 'undefined' && Boolean((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    try { recRef.current?.stop(); } catch {
      // ignore recorder shutdown failure during cleanup
    }
    void cancelNativeSpeech();
  }, []);

  const openDict = (w: string, s: string) => {
    setDictWord(w);
    setDictSentence(s);
  };

  const startScenario = (sc: B2PressureScene) => {
    setSelectedScene(sc);
    setFreeOpenMode(false);
    setLevel(sc.level);
    setTurnIdx(0);
    setScenarioComplete(false);
    setMsgs([{ user: false, text: sc.opening, zh: sc.openingZh }]);
    speak(sc.opening, 'normal');
  };

  const startOpenChat = () => {
    const opener = 'Hi! Let us practice natural B1–B2 English today. Tell me about a tricky situation at work or while traveling, and I will respond and help upgrade your phrasing.';
    setSelectedScene(null);
    setFreeOpenMode(true);
    setTurnIdx(0);
    setScenarioComplete(false);
    setMsgs([{ user: false, text: opener, zh: '嗨！今天我们来练地道 B1–B2 交流。说说你在工作或旅行中遇到的棘手情况，我会真实回应并帮你升级表达。' }]);
    speak(opener, 'normal');
  };

  const handleBack = () => {
    if (selectedScene || freeOpenMode) {
      setSelectedScene(null);
      setFreeOpenMode(false);
      setScenarioComplete(false);
      setMsgs([]);
      return;
    }
    onExit();
  };

  const sendText = async (raw: string) => {
    const clean = raw.trim();
    if (!clean || loading) return;
    setInput('');
    const nextUserMsg: ChatMsg = { user: true, text: clean };
    const updated = [...msgs, nextUserMsg];
    setMsgs(updated);
    setLoading(true);

    const exactFilledHint =
      filledHint && normalizeB2Utterance(clean) === normalizeB2Utterance(filledHint);
    setFilledHint("");
    if (exactFilledHint) {
      const repair = "Please adapt the example in your own words before sending it.";
      const repairZh = "示范句只能帮助改写，不能原句或只改标点空格后发送。请换成你自己的表达。";
      setMsgs((old) => [...old, { user: false, text: repair, zh: repairZh, source: "offline-gate" }]);
      speak(repair, "normal");
      setLoading(false);
      return;
    }

    const customAi = getCustomAIConfig();
    const cloudConfigured = customAi.enabled && Boolean(customAi.apiKey.trim());
    const exposedRules =
      selectedScene && !scenarioComplete ? coreRulesForPressureTurn(selectedScene.id, turnIdx) : [];
    const exposedExampleTexts = [
      ...exposedRules.flatMap((rule) => rule.positiveExamples.slice(0, 1)),
      ...(turnIdx > 0 ? [selectedScene?.turns[turnIdx - 1]?.suggestedB2] : []),
    ].filter((item): item is string => Boolean(item));
    if (isUnadaptedExampleText(exposedExampleTexts, clean)) {
      const repair = "Please adapt the example in your own words before sending it.";
      const repairZh =
        "示范句只能帮助改写，不能原句、只改标点空格，或只加无意义尾巴后发送。请换成你自己的表达。";
      setMsgs((old) => [
        ...old,
        { user: false, text: repair, zh: repairZh, source: "offline-gate" },
      ]);
      speak(repair, "normal");
      setLoading(false);
      return;
    }
    const gateRules =
      !cloudConfigured && selectedScene && !scenarioComplete
        ? coreRulesForPressureTurn(selectedScene.id, turnIdx)
        : [];
    if (gateRules.length > 0) {
      const gate = missingLabelsForRules(gateRules, clean);
      if (!gate.covered) {
        const missing = gate.missing.join("、") || "关键交流动作";
        const repair = `Let's slow down. Your answer does not complete this negotiation move yet: ${missing}. Please answer the situation directly before we continue.`;
        const repairZh = `还不能推进谈判：还缺少${missing}。请先直接回应当前情境，再继续。`;
        setMsgs((old) => [...old, { user: false, text: repair, zh: repairZh, source: "offline-gate" }]);
        speak(repair, "normal");
        setLoading(false);
        return;
      }
    }

    const scTurn = selectedScene?.turns[turnIdx];
    const sceneScriptActive = Boolean(selectedScene && !scenarioComplete);
    const fallbackReply = sceneScriptActive
      ? (scTurn?.bot ?? selectedScene?.closing)
      : 'That is a solid point. What happened right after that, and how did you handle the outcome?';
    const fallbackZh = sceneScriptActive
      ? (scTurn?.botZh ?? selectedScene?.closingZh)
      : '这个点抓得很准。紧接着发生了什么，你最后是怎么处理的？';

    try {
      const history = updated.map(m => ({ role: (m.user ? 'user' : 'assistant') as 'user' | 'assistant', content: m.text }));
      const r = await chatLocalAI({
        messages: history,
        sceneTitle: selectedScene?.titleZh ?? 'B1-B2 自由英语交流',
        level,
        fallbackReply,
        fallbackUpgrade: scTurn?.suggestedB2,
        fallbackNote: scTurn?.b2Note,
      });
      const postGateRules =
        gateRules.length === 0 && selectedScene && !scenarioComplete
          ? coreRulesForPressureTurn(selectedScene.id, turnIdx)
          : [];
      if (postGateRules.length > 0 && r.source === "offline") {
        const gate = missingLabelsForRules(postGateRules, clean);
        if (!gate.covered) {
          const missing = gate.missing.join("、") || "关键交流动作";
          const repair = `Let's slow down. Your answer does not complete this negotiation move yet: ${missing}. Please answer the situation directly before we continue.`;
          const repairZh = `还不能推进谈判：还缺少${missing}。请先直接回应当前情境，再继续。`;
          setMsgs((old) => [
            ...old,
            { user: false, text: repair, zh: repairZh, source: "offline-gate" },
          ]);
          speak(repair, "normal");
          return;
        }
      }
      const replyZh = r.source === 'offline' ? fallbackZh : undefined;
      setMsgs(old => [
        ...old,
        {
          user: false,
          text: r.reply,
          zh: replyZh,
          upgrade: r.upgrade,
          note: r.note,
          source: r.source,
        },
      ]);
      if (selectedScene && turnIdx < selectedScene.turns.length) {
        setTurnIdx(i => i + 1);
      } else if (selectedScene && turnIdx >= selectedScene.turns.length) {
        setScenarioComplete(true);
      }
      speak(r.reply, 'normal');
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = async () => {
    if (listening) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      setListening(false);
      if (nativeMic) {
        try {
          const r = await stopNativeSpeech();
          if (r.transcript.trim()) {
            setInput(prev => (prev ? `${prev} ${r.transcript}` : r.transcript));
          }
        } catch {
          // ignore empty capture
        }
      } else {
        try { recRef.current?.stop(); } catch {
          // ignore recorder shutdown failure when stopping manually
        }
      }
      return;
    }

    if (nativeMic) {
      try {
        setRecSec(0);
        setListening(true);
        await startNativeSpeech('en-US');
        timerRef.current = setInterval(() => setRecSec(s => s + 1), 1000);
      } catch {
        setListening(false);
      }
      return;
    }

    if (hasWebSpeech) {
      const w = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
      const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
      if (!SR) return;
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.onresult = (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => {
        const transcript = e.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    }
  };

  if (!selectedScene && !freeOpenMode) {
    return (
      <div className="adv-hub" data-testid="free-chat-hub">
        <div className="detail-heading">
          <Button variant="ghost" size="icon" aria-label={tr('返回上一级')} onClick={handleBack}><ArrowLeft /></Button>
          <span>{tr('AI 自由对话 · B1–B2 压力实战')}</span>
          <span className="level-tag">B1–B2</span>
        </div>

        <div className="strength-summary">
          <div>
            <span className="eyebrow">REAL-WORLD PRESSURE & AI CHAT</span>
            <h2>{tr('脱离脚本真实谈判与自由对练')}</h2>
            <p>{tr('支持 iPhone 本机离线对话、DeepSeek/OpenAI 自定义云端，以及 12 个无网可用的 B2 维权与职场协商高阶情景。')}</p>
          </div>
        </div>

        <Button className="w-full h-12 mt-3 gap-2" onClick={startOpenChat}>
          <MessageSquarePlus size={18} /> {tr('开启不限主题自由对练')}
        </Button>

        <div className="section-heading mt-4">
          <h2>{tr('12 个 B2 高压实战场景')}</h2>
          <span>{tr('谈判 · 维权 · 汇报 · 急诊')}</span>
        </div>
        <div className="weak-list pb-12">
          {B2_PRESSURE_SCENES.map(sc => (
            <Button key={sc.id} variant="ghost" className="weak-card" onClick={() => startScenario(sc)}>
              <span className="topic-icon tone-1"><ShieldAlert size={20} /></span>
              <div className="text-left min-w-0 flex-1">
                <h3 className="truncate">{trn(sc.titleZh)}</h3>
                <p className="truncate">{trn(sc.roleZh)} · {trn(sc.goalZh)}</p>
              </div>
              <span className="level-tag ml-2 shrink-0">{sc.level}</span>
            </Button>
          ))}
        </div>
      </div>
    );
  }

  const hintGateRules =
    selectedScene && !scenarioComplete ? coreRulesForPressureTurn(selectedScene.id, turnIdx) : [];
  const hintGateRule = hintGateRules[0] ?? null;
  const pressureSceneHint =
    hintGateRule && turnIdx > 0 ? selectedScene?.turns[turnIdx - 1] : undefined;
  const nextHint = hintGateRule
    ? {
        bot: "",
        botZh: "",
        suggestedB2: pressureSceneHint?.suggestedB2 ?? hintGateRule.positiveExamples[0]!,
        b2Note: pressureSceneHint?.b2Note ?? hintGateRule.actionZh,
        keywords: [],
      }
    : selectedScene?.turns[turnIdx];
  return (
    <div className="conversation-view pb-20" data-testid="free-chat-session">
      <div className="detail-heading">
        <Button variant="ghost" size="icon" aria-label={tr('返回场景列表')} onClick={handleBack}><ArrowLeft /></Button>
        <span className="truncate">{trn(selectedScene?.titleZh ?? '自由英语对练')}</span>
        <Button size="sm" variant="outline" className="h-7 text-xs px-2" onClick={() => setLevel(l => (l === 'B2' ? 'B1' : 'B2'))}>
          {level}
        </Button>
      </div>

      {selectedScene && (
        <div className="role-hint mt-2">
          <Sparkles size={15} className="shrink-0" />
          <span className="text-xs">{trn(selectedScene.roleZh)} · {tr('目标：')}{trn(selectedScene.goalZh)}</span>
        </div>
      )}

      <div className="chat-messages mt-2">
        {msgs.map((m, i) => (
          <div className={cn('chat-row flex-col', m.user ? 'items-end' : 'items-start')} key={i}>
            <div className="chat-bubble max-w-[92%]">
              <p className="sentence-tap" onClick={() => speak(m.text, 'normal')}>
                <ClickableSentence text={m.text} onWordClick={openDict} />
              </p>
              {m.zh && <p className="adv-zh text-xs mt-1">{trn(m.zh)}</p>}
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => speak(m.text, 'normal')}>
                  <Volume2 size={13} /> {tr('朗读')}
                </Button>
                <AISentenceTools text={m.text} context={`${selectedScene?.id ?? 'free'} (${level})`} officialZh={m.zh} />
              </div>
              {m.upgrade && (
                <div className="mt-2 p-2.5 rounded-xl bg-primary/10 border border-primary/25 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <b className="text-primary">{tr('B2 表达升级参考')}</b>
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-[11px]" onClick={() => speak(m.upgrade!, 'normal')}>
                      <Volume2 size={12} /> {tr('听示范')}
                    </Button>
                  </div>
                  <p className="font-medium text-foreground"><ClickableSentence text={m.upgrade} onWordClick={openDict} /></p>
                  {m.note && <p className="text-muted-foreground">{trn(m.note)}</p>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {nextHint && (
        <div className="mt-2 p-3 rounded-xl border border-border bg-muted/40 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">{tr('没思路？点用这句 B2 高阶回应')}</span>
            <Button size="sm" variant="ghost" className="h-6 text-[11px] px-2" onClick={() => speak(nextHint.suggestedB2, 'slow')}>
              <Volume2 size={12} /> {tr('慢速听')}
            </Button>
          </div>
          <p className="text-foreground"><ClickableSentence text={nextHint.suggestedB2} onWordClick={openDict} /></p>
          <p className="text-muted-foreground">{trn(nextHint.b2Note)}</p>
          <Button
            size="sm"
            variant="outline"
            className="w-full h-8 text-xs"
            onClick={() => {
              if (hintGateRule) {
                setInput(nextHint.suggestedB2);
                setFilledHint(nextHint.suggestedB2);
              } else void sendText(nextHint.suggestedB2);
            }}
          >
            {tr(hintGateRule ? "填入示范句，改写后发送" : "使用这句回应对方")}
          </Button>
        </div>
      )}

      <form className="chat-input mt-3" onSubmit={e => { e.preventDefault(); void sendText(input); }}>
        {(nativeMic || hasWebSpeech) && (
          <Button type="button" size="icon" variant={listening ? 'destructive' : 'outline'} aria-label={listening ? tr('停止说话') : tr('语音说话')} onClick={() => void toggleMic()}>
            {listening ? <Square size={15} /> : <Mic size={15} />}
          </Button>
        )}
        <input
          value={input}
          onChange={(e) => {
            const next = e.target.value;
            setInput(next);
            if (filledHint && normalizeB2Utterance(next) !== normalizeB2Utterance(filledHint)) {
              setFilledHint("");
            }
          }}
          placeholder={listening ? `${tr('正在倾听')} ${recSec}s…` : tr('用英语输入你的想法或回应…')}
        />
        <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label={tr('发送')}>
          <Send size={15} />
        </Button>
      </form>

      {dictWord && (
        <DictionarySheet word={dictWord} contextSentence={dictSentence || undefined} open={!!dictWord} onClose={() => setDictWord(null)} />
      )}
    </div>
  );
}
