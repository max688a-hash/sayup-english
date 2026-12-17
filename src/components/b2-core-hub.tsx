import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldAlert, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { B2CoreMission } from "@/components/b2-core-mission";
import { B2_CORE_IMAGES } from "@/components/b2-core-media";
import {
  B2_CORE_MISSIONS,
  B2_DIFFICULTY_LABEL,
  type B2CoreMission as B2CoreMissionData,
} from "@/lib/advanced/b2CoreMissions";
import { isB2MissionComplete, useB2CoreProgress } from "@/lib/advanced/b2CoreProgress";
import { tr, trn } from "@/lib/tr";
import type { PracticeRecord } from "@/components/speech-coach";

type SpeakFn = (
  text: string | string[],
  speed?: "slow" | "normal" | "current",
) => Promise<unknown> | void;
const panelClass = "rounded-2xl border border-border bg-card p-4";
const mediaPanelClass = "rounded-2xl border border-border bg-card overflow-hidden";

export function B2CoreHub({
  speak,
  onRecord,
  onExit,
}: {
  speak: SpeakFn;
  onRecord: (record: PracticeRecord) => void;
  onExit: () => void;
}) {
  const { items, ready, authError, retryAuth } = useB2CoreProgress();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = B2_CORE_MISSIONS.find((mission) => mission.id === selectedId);
  const completeIds = B2_CORE_MISSIONS.filter((mission) => isB2MissionComplete(mission, items)).map(
    (mission) => mission.id,
  );
  const currentMission =
    B2_CORE_MISSIONS.find((mission) => !completeIds.includes(mission.id)) ?? B2_CORE_MISSIONS[0]!;
  const allComplete = completeIds.length === B2_CORE_MISSIONS.length;
  const groups = useMemo(() => {
    const map = new Map<string, B2CoreMissionData[]>();
    for (const mission of B2_CORE_MISSIONS) {
      map.set(mission.domainZh, [...(map.get(mission.domainZh) ?? []), mission]);
    }
    return [...map.entries()];
  }, []);

  if (!ready) {
    return (
      <div className="mx-auto max-w-[1080px] pb-24" data-testid="b2-core-hub-loading">
        <div className={`${panelClass} mt-3 p-5`} role={authError ? "alert" : "status"}>
          <p className="font-semibold">
            {tr(authError ? "暂时无法确认账号" : "正在载入 B2 任务进度")}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {tr(
              authError
                ? "未加载学习进度。请检查网络后重试。"
                : "如果网络较慢，会先使用本机已同步的进度，不会空白卡住。",
            )}
          </p>
          {authError && (
            <Button type="button" className="mt-3 min-h-11" onClick={retryAuth}>
              {tr("重试")}
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (selected) {
    return (
      <B2CoreMission
        mission={selected}
        speak={speak}
        onRecord={onRecord}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  const currentImage = B2_CORE_IMAGES[currentMission.inputRefs.imageKeys[0]!];

  return (
    <div className="mx-auto max-w-[1080px] pb-24" data-testid="b2-core-hub">
      <div className="detail-heading">
        <Button variant="ghost" size="icon" aria-label={tr("返回学习")} onClick={onExit}>
          <ArrowLeft />
        </Button>
        <span>{tr("B2 日常交流核心")}</span>
        <span className="level-tag">{B2_DIFFICULTY_LABEL}</span>
      </div>

      <section className={`${mediaPanelClass} mt-3`}>
        {currentImage && (
          <img
            src={currentImage}
            alt={`${currentMission.titleZh}场景缩略图`}
            className="aspect-[4/3] w-full object-cover"
          />
        )}
        <div className="p-4">
          <p className="text-xs font-semibold text-primary">{tr("今天继续解决的一件事")}</p>
          <h2 className="text-xl font-bold mt-1">{trn(currentMission.titleZh)}</h2>
          <p className="text-sm text-muted-foreground mt-2">{trn(currentMission.outcomeZh)}</p>
          {allComplete && (
            <p className="text-sm mt-2">
              {tr("3 个垂直样例都已完成。复习时应优先重练变化迁移和结果收束，而不是只看一遍原文。")}
            </p>
          )}
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert size={14} />
            <span>{trn(currentMission.frictionZh)}</span>
          </div>
          <Button
            type="button"
            className="mt-4 min-h-12 w-full"
            onClick={() => setSelectedId(currentMission.id)}
          >
            {tr(allComplete ? "复习第一个任务" : "继续当前任务")} <ArrowRight size={17} />
          </Button>
        </div>
      </section>

      <div className="mt-4 rounded-2xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
        {tr("离线时为结构化任务训练，不冒充自由 AI 对话。难度仍需人工复测，当前只标为 B2 待测。")}
      </div>

      <div className="mt-5 space-y-5">
        {groups.map(([domainZh, missions]) => (
          <section key={domainZh}>
            <div className="section-heading">
              <h2>{trn(domainZh)}</h2>
              <span>
                {missions.length} {tr("项")}
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {missions.map((mission) => {
                const complete = completeIds.includes(mission.id);
                const image = B2_CORE_IMAGES[mission.inputRefs.imageKeys[0]!];
                return (
                  <article className={mediaPanelClass} key={mission.id}>
                    {image && (
                      <img
                        src={image}
                        alt={`${mission.titleZh}场景缩略图`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="topic-icon tone-2">
                          {complete ? <Check size={20} /> : <Target size={20} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold">{trn(mission.titleZh)}</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {trn(mission.outcomeZh)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="level-tag">{B2_DIFFICULTY_LABEL}</span>
                        <span>
                          {mission.moves.length} {tr("个交流动作")}
                        </span>
                        <span>{complete ? tr("已完成") : tr("未完成")}</span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="mt-4 min-h-11 w-full"
                        onClick={() => setSelectedId(mission.id)}
                      >
                        {complete ? tr("复习任务") : tr("开始任务")}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
