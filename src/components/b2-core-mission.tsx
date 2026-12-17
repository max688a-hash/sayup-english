import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  FileText,
  Headphones,
  Mic,
  ShieldAlert,
  Target,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpeechCoach, type PracticeRecord } from "@/components/speech-coach";
import { isNativeSpeechAvailable } from "@/lib/native-speech";
import { ALL_NATURAL_B2_LISTENING } from "@/lib/advanced/listeningB2Natural-2";
import { ALL_PRACTICAL_DOCS } from "@/lib/reading/b2-practical-2";
import { ALL_GRAMMAR_LESSONS } from "@/lib/grammar-b2-lessons-3";
import {
  evaluateB2EvidenceRule,
  isUnadaptedB2Example,
  missingSignalLabels,
  normalizeB2Utterance,
} from "@/lib/advanced/b2MoveEvaluator";
import { markB2CoreCompleteIfReady, useB2CoreProgress } from "@/lib/advanced/b2CoreProgress";
import { sanitizeB2PracticeRecord } from "@/lib/advanced/b2CorePrivacy";
import {
  B2_DIFFICULTY_LABEL,
  type B2ComprehensionCheck,
  type B2CoreMission as B2CoreMissionData,
  type B2EvidenceRule,
} from "@/lib/advanced/b2CoreMissions";
import { B2_CORE_IMAGES } from "@/components/b2-core-media";
import { tr, trn } from "@/lib/tr";

type Stage = "input" | "comprehension" | "moves" | "practice" | "transfer" | "closure" | "complete";
const panelClass = "rounded-2xl border border-border bg-card p-4";
type SpeakFn = (
  text: string | string[],
  speed?: "slow" | "normal" | "current",
) => Promise<unknown> | void;

function checkCorrect(check: B2ComprehensionCheck, chosen: number[]): boolean {
  if (check.type === "choice") return chosen.length === 1 && chosen[0] === check.answer;
  return (
    chosen.length === check.answers.length &&
    check.answers.every((answer) => chosen.includes(answer))
  );
}

function isExposedExample(rule: B2EvidenceRule, rawText: string): boolean {
  return isUnadaptedB2Example(rule, rawText);
}

export function B2CoreMission({
  mission,
  speak,
  onRecord,
  onBack,
}: {
  mission: B2CoreMissionData;
  speak: SpeakFn;
  onRecord: (record: PracticeRecord) => void;
  onBack: () => void;
}) {
  const { userId, items, markItem } = useB2CoreProgress();
  const [stage, setStage] = useState<Stage>("input");
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [checkError, setCheckError] = useState("");
  const [checksAttempted, setChecksAttempted] = useState(false);
  const [roundIdx, setRoundIdx] = useState(0);
  const [utterance, setUtterance] = useState("");
  const [transferText, setTransferText] = useState("");
  const [closureText, setClosureText] = useState("");
  const [feedback, setFeedback] = useState("");
  const [exampleFilled, setExampleFilled] = useState(false);
  const [successes, setSuccesses] = useState<{ id: string; en: string; zh: string }[]>([]);
  const [voiceMode, setVoiceMode] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const listening = useMemo(
    () => ALL_NATURAL_B2_LISTENING.find((item) => item.id === mission.inputRefs.listeningId),
    [mission],
  );
  const doc = useMemo(
    () => ALL_PRACTICAL_DOCS.find((item) => item.id === mission.inputRefs.practicalDocId),
    [mission],
  );
  const heroImage = B2_CORE_IMAGES[mission.inputRefs.imageKeys[0]!];
  const round = mission.practice.rounds[roundIdx];
  const recordB2Practice = (record: PracticeRecord) => onRecord(sanitizeB2PracticeRecord(record));
  const roundMove = round ? mission.moves.find((move) => move.id === round.moveId) : undefined;
  const correctCount = mission.comprehensionChecks.filter((check) =>
    checkCorrect(check, answers[check.id] ?? []),
  ).length;
  const completedMoveCount = mission.moves.filter((move) =>
    items.includes(`${mission.id}:move:${move.id}`),
  ).length;
  const voiceAvailable =
    isNativeSpeechAvailable() ||
    (typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));

  function choose(check: B2ComprehensionCheck, optionIndex: number) {
    setAnswers((current) => {
      const old = current[check.id] ?? [];
      const next =
        check.type === "choice"
          ? [optionIndex]
          : old.includes(optionIndex)
            ? old.filter((item) => item !== optionIndex)
            : [...old, optionIndex];
      return { ...current, [check.id]: next };
    });
    setCheckError("");
  }

  function submitChecks() {
    if (correctCount !== mission.comprehensionChecks.length) {
      setChecksAttempted(true);
      setCheckError(
        `还没有完成所有理解检查：${correctCount}/${mission.comprehensionChecks.length} 题正确。请先根据每题解析修正，再进入交流动作库。`,
      );
      return;
    }
    setCheckError("");
    setChecksAttempted(false);
    setShowTranscript(true);
    setStage("moves");
  }

  function failWithMissing(rule: B2EvidenceRule, text: string, retryHintZh = "") {
    const evaluation = evaluateB2EvidenceRule(rule, text);
    if (evaluation.covered) return true;
    setFeedback(
      `还缺少：${missingSignalLabels(rule, evaluation).join("、") || "完整表达"}。${retryHintZh}`,
    );
    return false;
  }

  function completeRound() {
    if (!roundMove) return;
    markItem(mission.id, "move", roundMove.id);
    if (round)
      setSuccesses((current) => [
        ...current,
        { id: round.id, en: round.successEn, zh: round.successZh },
      ]);
    setUtterance("");
    setExampleFilled(false);
    setFeedback("");
    if (roundIdx + 1 >= mission.practice.rounds.length) {
      setStage("transfer");
    } else {
      setRoundIdx((index) => index + 1);
    }
  }

  function submitPracticeText() {
    if (!roundMove) return;
    if (exampleFilled || isExposedExample(roundMove, utterance)) {
      setFeedback("示范只能帮助练习，不能替学习者完成。请自己改写、加入自己的细节，或重新输入。");
      return;
    }
    if (failWithMissing(roundMove, utterance, round?.retryHintZh ?? "")) completeRound();
  }

  function submitVoicePass(heard: string) {
    if (!roundMove) return;
    if (isExposedExample(roundMove, heard)) {
      setFeedback("示范只能帮助练习，不能替学习者完成。请加入自己的细节或改写后再说。");
      return;
    }
    if (failWithMissing(roundMove, heard, round?.retryHintZh ?? "")) completeRound();
  }

  function submitTransfer() {
    if (!failWithMissing(mission.transfer.rule, transferText, mission.transfer.retryHintZh)) return;
    markItem(mission.id, "transfer", undefined);
    setFeedback("");
    setStage("closure");
  }

  function submitClosure() {
    if (!failWithMissing(mission.closure.rule, closureText)) return;
    markItem(mission.id, "closure", undefined);
    const complete = markB2CoreCompleteIfReady(mission, userId);
    if (!complete) {
      setFeedback("本地完成证据还不完整，请回到任务地图重新进入并补齐缺失环节。");
      return;
    }
    setFeedback("");
    setStage("complete");
  }

  function renderInput() {
    return (
      <section className="space-y-4">
        {heroImage && (
          <img
            src={heroImage}
            alt={`${mission.titleZh}场景`}
            className="aspect-video w-full rounded-2xl object-cover"
          />
        )}
        <div className={panelClass}>
          <div className="flex items-start gap-3">
            <span className="topic-icon tone-2">
              <Target size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-primary">{tr("今天要解决的一件真实事情")}</p>
              <h2 className="text-xl font-bold mt-1">{trn(mission.titleZh)}</h2>
              <p className="text-sm text-muted-foreground mt-2">{trn(mission.outcomeZh)}</p>
              <p className="text-sm mt-2">
                <ShieldAlert size={14} className="inline mr-1" />
                {trn(mission.frictionZh)}
              </p>
            </div>
          </div>
        </div>
        {listening && (
          <div className={panelClass}>
            <div className="flex items-center gap-2 font-semibold">
              <Headphones size={18} />
              {trn(listening.titleZh)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {tr("先盲听完整交涉，理解后再看原文。")}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 min-h-11"
              onClick={() =>
                void speak(
                  listening.turns.map((turn) => turn.en),
                  "normal",
                )
              }
            >
              <Volume2 size={16} /> {tr("播放完整听力")}
            </Button>
          </div>
        )}
        {doc && (
          <div className={panelClass}>
            <div className="flex items-center gap-2 font-semibold">
              <FileText size={18} />
              {trn(doc.titleZh)}
            </div>
            <div className="mt-3 max-w-[70ch] space-y-3 text-sm leading-6">
              {doc.paragraphs.slice(0, 2).map((paragraph) => (
                <p key={paragraph.label}>
                  <b>{paragraph.label}</b> · {paragraph.en}
                </p>
              ))}
            </div>
          </div>
        )}
        <Button type="button" className="w-full min-h-12" onClick={() => setStage("comprehension")}>
          {tr("进入理解检查")}
        </Button>
      </section>
    );
  }

  function renderComprehension() {
    return (
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-primary">{tr("信息与立场重建")}</p>
          <h2 className="text-xl font-bold">{tr("先确认你真正听懂了条件和风险")}</h2>
        </div>
        {mission.comprehensionChecks.map((check) => {
          const chosen = answers[check.id] ?? [];
          const correct = checkCorrect(check, chosen);
          return (
            <div
              className={`${panelClass}${checksAttempted && !correct ? " border border-destructive/50" : ""}`}
              data-testid={`b2-check-${check.id}`}
              key={check.id}
            >
              <p className="font-semibold">{trn(check.promptZh)}</p>
              <p className="text-sm text-muted-foreground mt-1">{check.prompt}</p>
              <div className="mt-3 grid gap-2">
                {check.options.map((option, index) => {
                  const selected = chosen.includes(index);
                  return (
                    <Button
                      type="button"
                      variant={selected ? "default" : "outline"}
                      aria-pressed={selected}
                      className="h-auto min-h-11 whitespace-normal text-left justify-start"
                      key={option}
                      onClick={() => choose(check, index)}
                    >
                      {option}
                    </Button>
                  );
                })}
              </div>
              {checksAttempted && (
                <p className={correct ? "mt-3 text-sm text-teal" : "mt-3 text-sm text-destructive"}>
                  {correct
                    ? `${tr("已理解")}：${trn(check.explainZh)}`
                    : chosen.length > 0
                      ? `${tr("还不对")}：${trn(check.explainZh)}`
                      : tr("未作答，请先选择。")}
                </p>
              )}
            </div>
          );
        })}
        {checkError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm"
          >
            {trn(checkError)}
          </div>
        )}
        <Button type="button" className="w-full min-h-12" onClick={submitChecks}>
          {tr("提交理解检查")}
        </Button>
      </section>
    );
  }

  function renderMoveLibrary() {
    return (
      <section className="space-y-4" data-testid="b2-move-library">
        <div>
          <p className="text-xs font-semibold text-primary">{tr("交流动作库")}</p>
          <h2 className="text-xl font-bold">{tr("这节课要练的不是背稿，而是这些动作")}</h2>
        </div>
        {mission.moves.map((move) => (
          <div className={panelClass} key={move.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{trn(move.actionZh)}</h3>
                <p className="text-sm text-muted-foreground mt-1">{trn(move.zh)}</p>
                <p className="text-sm mt-2">{move.positiveExamples[0]}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => void speak(move.positiveExamples[0]!, "slow")}
              >
                <Volume2 size={14} /> {tr("听示范")}
              </Button>
            </div>
          </div>
        ))}
        <div className={panelClass} data-testid="b2-grammar-support">
          <p className="text-xs font-semibold text-primary">{tr("卡住时再补的语法支持")}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {tr("支持卡只服务当前任务，不把语法题当主线门禁。")}
          </p>
          <div className="mt-3 space-y-2">
            {mission.supportRefs.grammarLessonIds.map((id) => {
              const lesson = ALL_GRAMMAR_LESSONS.find((item) => item.id === id);
              return (
                <details className="rounded-2xl border bg-background p-3" key={id}>
                  <summary className="font-medium">{lesson?.titleZh ?? id}</summary>
                  {lesson && (
                    <div className="mt-3 space-y-2 text-sm">
                      <p className="text-muted-foreground">{trn(lesson.painPointZh)}</p>
                      <p>{trn(lesson.formulaZh)}</p>
                      {lesson.examples.slice(0, 2).map((example) => (
                        <p key={example.en}>
                          {example.en} · {trn(example.zh)}
                        </p>
                      ))}
                    </div>
                  )}
                </details>
              );
            })}
          </div>
        </div>
        <Button type="button" className="w-full min-h-12" onClick={() => setStage("practice")}>
          {tr("开始引导实战")}
        </Button>
      </section>
    );
  }

  function renderPractice() {
    if (!round || !roundMove) return null;
    return (
      <section className="space-y-4" data-testid="b2-guided-practice">
        <div className={panelClass}>
          <p className="text-xs text-muted-foreground">
            {tr("结构化实战")} · {roundIdx + 1}/{mission.practice.rounds.length}
          </p>
          <p className="font-medium mt-2">{mission.practice.openingEn}</p>
          <p className="text-sm text-muted-foreground mt-1">{trn(mission.practice.openingZh)}</p>
          {successes.map((success) => (
            <div
              className="mt-3 rounded-2xl border border-primary/20 bg-primary/5 p-3"
              key={success.id}
            >
              <p className="font-medium">{success.en}</p>
              <p className="text-sm text-muted-foreground mt-1">{trn(success.zh)}</p>
            </div>
          ))}
          <div className="mt-3 rounded-2xl bg-muted p-3">
            <p className="font-medium">{round.promptEn}</p>
            <p className="text-sm text-muted-foreground mt-1">{trn(round.promptZh)}</p>
          </div>
          <p className="text-sm mt-3">{trn(round.coachZh)}</p>
        </div>
        {voiceAvailable && (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setVoiceMode((value) => !value)}
          >
            <Mic size={16} /> {voiceMode ? tr("改用文本作答") : tr("改用语音作答")}
          </Button>
        )}
        {!voiceMode && (
          <p className="text-xs text-muted-foreground">
            {tr(
              voiceAvailable
                ? "当前为结构化文本模式；离线完成证据不冒充自由 AI 对话验收。"
                : "当前环境没有可用麦克风，已进入结构化文本模式；不影响完成。",
            )}
          </p>
        )}
        {voiceMode && voiceAvailable ? (
          <SpeechCoach
            target={round.voiceTargets[0]!}
            targets={round.voiceTargets}
            freeResponse
            onPassed={submitVoicePass}
            onRecord={recordB2Practice}
          />
        ) : (
          <div>
            <label htmlFor="b2-practice-input" className="text-sm font-semibold">
              {tr("你的英语回应")}
            </label>
            <textarea
              id="b2-practice-input"
              className="mt-2 min-h-28 w-full rounded-2xl border border-border bg-card p-3"
              value={utterance}
              onChange={(event) => {
                const next = event.target.value;
                setUtterance(next);
                if (
                  exampleFilled &&
                  normalizeB2Utterance(next) !==
                    normalizeB2Utterance(roundMove.positiveExamples[0]!)
                )
                  setExampleFilled(false);
              }}
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => {
                  setUtterance(roundMove.positiveExamples[0]!);
                  setExampleFilled(true);
                }}
              >
                {tr("填入示范句")}
              </Button>
              <Button type="button" className="min-h-11" onClick={submitPracticeText}>
                {tr("提交回应")}
              </Button>
            </div>
          </div>
        )}
        {feedback && (
          <div role="alert" className="rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm">
            {trn(feedback)}
          </div>
        )}
      </section>
    );
  }

  function renderTransfer() {
    return (
      <section className="space-y-4" data-testid="b2-transfer">
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
          <p className="font-medium">{mission.practice.closingEn}</p>
          <p className="text-sm text-muted-foreground mt-1">{trn(mission.practice.closingZh)}</p>
        </div>
        <div className={panelClass}>
          <p className="text-xs font-semibold text-primary">{tr("变化迁移")}</p>
          <h2 className="text-xl font-bold">{trn(mission.transfer.changeZh)}</h2>
          <p className="mt-3 font-medium">{mission.transfer.bot}</p>
          <p className="text-sm text-muted-foreground mt-1">{trn(mission.transfer.botZh)}</p>
          <p className="text-sm mt-3">{trn(mission.transfer.promptZh)}</p>
        </div>
        <label htmlFor="b2-transfer-input" className="text-sm font-semibold">
          {tr("你的迁移回应")}
        </label>
        <textarea
          id="b2-transfer-input"
          className="min-h-28 w-full rounded-2xl border border-border bg-card p-3"
          value={transferText}
          onChange={(event) => setTransferText(event.target.value)}
        />
        <Button type="button" className="w-full min-h-12" onClick={submitTransfer}>
          {tr("提交迁移回应")}
        </Button>
        {feedback && (
          <div role="alert" className="rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm">
            {trn(feedback)}
          </div>
        )}
      </section>
    );
  }

  function renderClosure() {
    return (
      <section className="space-y-4" data-testid="b2-closure">
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3">
          <p className="font-medium">{mission.transfer.successBot}</p>
          <p className="text-sm text-muted-foreground mt-1">{trn(mission.transfer.successBotZh)}</p>
        </div>
        <div className={panelClass}>
          <p className="text-xs font-semibold text-primary">{tr("结果收束")}</p>
          <h2 className="text-xl font-bold">{mission.closure.promptEn}</h2>
          <p className="text-sm text-muted-foreground mt-2">{trn(mission.closure.promptZh)}</p>
        </div>
        <label htmlFor="b2-closure-input" className="text-sm font-semibold">
          {tr("你的结果收束")}
        </label>
        <textarea
          id="b2-closure-input"
          className="min-h-28 w-full rounded-2xl border border-border bg-card p-3"
          value={closureText}
          onChange={(event) => setClosureText(event.target.value)}
        />
        <Button type="button" className="w-full min-h-12" onClick={submitClosure}>
          {tr("提交结果收束")}
        </Button>
        {feedback && (
          <div role="alert" className="rounded-xl border border-amber/40 bg-amber/10 p-3 text-sm">
            {trn(feedback)}
          </div>
        )}
      </section>
    );
  }

  function renderComplete() {
    return (
      <section className={`${panelClass} p-5 text-center`} data-testid="b2-mission-complete">
        <span className="topic-icon tone-2 mx-auto">
          <Check size={26} />
        </span>
        <h2 className="text-xl font-bold mt-3">{tr("任务闭环完成")}</h2>
        <p className="text-sm text-muted-foreground mt-2">{trn(mission.outcomeZh)}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setStage("transfer")}
          >
            {tr("复习变化迁移")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setStage("closure")}
          >
            {tr("复习结果收束")}
          </Button>
        </div>
        <Button type="button" className="mt-3 min-h-11" onClick={onBack}>
          {tr("返回任务地图")}
        </Button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-[1080px] pb-24" data-testid="b2-core-mission">
      <div className="detail-heading">
        <Button variant="ghost" size="icon" aria-label={tr("返回任务地图")} onClick={onBack}>
          <ArrowLeft />
        </Button>
        <span className="truncate">{trn(mission.titleZh)}</span>
        <span className="level-tag">{B2_DIFFICULTY_LABEL}</span>
      </div>
      <div className="mt-3 lg:grid lg:grid-cols-12 lg:gap-4">
        <main className="lg:col-span-8">
          {stage === "input" && renderInput()}
          {stage === "comprehension" && renderComprehension()}
          {stage === "moves" && renderMoveLibrary()}
          {stage === "practice" && renderPractice()}
          {stage === "transfer" && renderTransfer()}
          {stage === "closure" && renderClosure()}
          {stage === "complete" && renderComplete()}
        </main>
        <aside className="mt-4 lg:mt-0 lg:col-span-4">
          <div className={`${panelClass} space-y-3`}>
            <div>
              <p className="text-xs font-semibold text-primary">{tr("任务进度")}</p>
              <p className="text-sm mt-1">
                {tr("交流动作")} {completedMoveCount}/{mission.moves.length}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-primary">{tr("资产来源")}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {mission.inputRefs.listeningId} · {mission.inputRefs.practicalDocId} ·{" "}
                {mission.inputRefs.pressureSceneId}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {tr(
                "难度处于人工复测前，当前只标为 B2 待测。语音只用于当次识别和反馈，不保存原始波形。",
              )}
            </p>
          </div>
          {showTranscript && listening && (
            <details className={`${panelClass} mt-3`}>
              <summary className="font-semibold">{tr("查看听力原文")}</summary>
              <div className="mt-3 space-y-2 text-sm">
                {listening.turns.map((turn, index) => (
                  <p key={`${turn.name}-${index}`}>
                    <b>{turn.name}:</b> {turn.en}
                  </p>
                ))}
              </div>
            </details>
          )}
        </aside>
      </div>
    </div>
  );
}
