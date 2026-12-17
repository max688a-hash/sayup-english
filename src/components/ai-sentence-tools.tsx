// 句工具 —— 词典助教能力（翻一下/换个说法/讲意思/帮我说）贴到英文句子旁。
// 单枚触发钮防四按钮撑爆气泡；点开浮层出操作与输出。
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { tr } from "@/lib/tr";
import { Button } from "@/components/ui/button";
import { aiReasonZh, askLocalAI, getCustomAIConfig } from "@/lib/local-ai";
import { analyzeSentenceStructure } from "@/lib/grammar-clause-parser";

type Kind = "translate" | "paraphrase" | "explain" | "helpMeSay" | "parseSentence";
const KINDS: { kind: Kind; label: string }[] = [
  { kind: "translate", label: "翻一下" },
  { kind: "paraphrase", label: "换个说法" },
  { kind: "explain", label: "讲意思" },
  { kind: "helpMeSay", label: "帮我说" },
  { kind: "parseSentence", label: "拆解长难句" },
];

export function AISentenceTools({
  text,
  context = "",
  officialZh,
}: {
  text: string;
  context?: string;
  officialZh?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<Kind | null>(null);
  const [out, setOut] = useState<string | null>(null);

  const run = async (kind: Kind) => {
    if (kind === "translate" && officialZh) {
      setOut(officialZh);
      return;
    }
    const customCfg = getCustomAIConfig();
    const hasCustomAI = customCfg.enabled && customCfg.apiKey.trim().length > 0;
    if (kind === "parseSentence" && !hasCustomAI) {
      const parsed = analyzeSentenceStructure(text);
      const lines = parsed.chunks.map((c, idx) => `${idx + 1}. [${c.labelZh}] ${c.text}`);
      setOut([parsed.summaryZh, ...lines, ...parsed.features].join("\n"));
      return;
    }
    setBusy(kind);
    setOut(null);
    const enrichedContext = officialZh ? `${context} (标准释义: ${officialZh})` : context;
    const r = await askLocalAI(kind, text, enrichedContext);
    setBusy(null);
    if (r.ok) {
      setOut(r.text);
      return;
    }
    if (kind === "parseSentence") {
      const parsed = analyzeSentenceStructure(text);
      setOut(
        [
          parsed.summaryZh,
          ...parsed.chunks.map((c, idx) => `${idx + 1}. [${c.labelZh}] ${c.text}`),
        ].join("\n"),
      );
      return;
    }
    setOut(aiReasonZh(r.reason));
  };

  return (
    <div className="ai-tools" data-testid="ai-sentence-tools">
      <button
        type="button"
        className="ai-tools-trigger"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <BookOpen size={11} /> {tr("助教")}
      </button>
      {open && (
        <div className="ai-tools-panel">
          <div className="ai-tools-row">
            {KINDS.map((k) => (
              <Button
                key={k.kind}
                size="sm"
                variant="ghost"
                disabled={busy !== null}
                onClick={() => run(k.kind)}
              >
                {busy === k.kind ? "…" : tr(k.label)}
              </Button>
            ))}
          </div>
          {out && <p className="ai-tools-out">{out}</p>}
        </div>
      )}
    </div>
  );
}
