export type ClauseRole = "main" | "relative" | "adverbial" | "nominal" | "nonfinite" | "contrast";

export type SentenceChunk = {
  text: string;
  role: ClauseRole;
  labelZh: string;
  noteZh: string;
};

export type ParsedSentence = {
  original: string;
  chunks: SentenceChunk[];
  features: string[];
  summaryZh: string;
};

const ROLE_PATTERNS: Array<{
  re: RegExp;
  role: ClauseRole;
  labelZh: string;
  noteZh: string;
}> = [
  {
    re: /^(although|though|even though|whereas|while)\b/i,
    role: "contrast",
    labelZh: "让步/对比从句",
    noteZh: "引导转折背景，提示前后立场或事实对比，主句才是作者核心结论。",
  },
  {
    re: /^(because|since|as|given that|now that|so that|in order that)\b/i,
    role: "adverbial",
    labelZh: "原因/目的从句",
    noteZh: "解释动作发生的因果依据或目的意图。",
  },
  {
    re: /^(if|unless|provided(?: that)?|as long as|were|had|should)\b/i,
    role: "adverbial",
    labelZh: "条件/虚拟条件",
    noteZh: "设定成立前提；注意 whether/if 与虚拟倒装语序。",
  },
  {
    re: /^(when|whenever|once|before|after|until|as soon as)\b/i,
    role: "adverbial",
    labelZh: "时间状语从句",
    noteZh: "交代时间顺序或触发时机，主将从现原则常见于此。",
  },
  {
    re: /^(which|who|whom|whose|that|where|when|in which|for which)\b/i,
    role: "relative",
    labelZh: "定语从句/修饰语",
    noteZh: "就近修饰前面的先行词（名词），读时可先跳过看清主句主谓宾。",
  },
  {
    re: /^(what|whether|that)\b/i,
    role: "nominal",
    labelZh: "名词性从句",
    noteZh: "整体充当主语、宾语或表语（“……这件事/是否……”）。",
  },
  {
    re: /^(to\s+[a-z]+|[a-z]+ing\b|[a-z]+ed\b|having\s+[a-z]+)/i,
    role: "nonfinite",
    labelZh: "非谓语短语",
    noteZh: "补充说明方式、伴随状态或被动关系（分词/不定式作状语或定语）。",
  },
];

export function analyzeSentenceStructure(sentence: string): ParsedSentence {
  const clean = sentence.trim();
  const rawSegments = clean
    .split(
      /(?:,\s*|;\s*|\s+(?=(?:which|who|although|though|even though|whereas|because|since|unless|provided|while)\b))/i,
    )
    .map((s) => s.trim())
    .filter(Boolean);

  const features: string[] = [];
  if (/\b(am|is|are|was|were|be|been|being)\s+[a-z]+(ed|en)\b/i.test(clean)) {
    features.push("包含被动语态 (be + 过去分词)，动作承受者在句首");
  }
  if (/\b(would|could|might)\s+have\s+[a-z]+/i.test(clean)) {
    features.push("包含过去完成虚拟/推测 (modal + have done)");
  }
  if (/\bnot only\b.+\bbut also\b/i.test(clean) || /\brather than\b/i.test(clean)) {
    features.push("包含高阶并列/取舍结构 (rather than / not only...but also)");
  }
  if (/\bwhich\b|\bwho\b|\bwhose\b/i.test(clean)) {
    features.push("包含定语从句，修饰紧邻其前的名词");
  }

  const chunks: SentenceChunk[] = rawSegments.map((seg, i) => {
    for (const pat of ROLE_PATTERNS) {
      if (pat.re.test(seg)) {
        return { text: seg, role: pat.role, labelZh: pat.labelZh, noteZh: pat.noteZh };
      }
    }
    return {
      text: seg,
      role: i === 0 ? "main" : "nonfinite",
      labelZh: i === 0 ? "核心主干" : "补充成分/并列分句",
      noteZh:
        i === 0
          ? "句子最关键的主语与谓语动词核心，抓主干先读它。"
          : "承接主干提供细节、列举或结果补充。",
    };
  });

  const summaryZh =
    chunks.length <= 1
      ? "单句直陈结构：直接抓住主语 + 动词 + 核心宾语即可。"
      : `全句可拆为 ${chunks.length} 个语义块：先读「核心主干」，再把${
          chunks
            .filter((c) => c.role !== "main")
            .map((c) => c.labelZh)
            .slice(0, 3)
            .join("、") || "补充信息"
        }挂回主干理解。`;

  return { original: clean, chunks, features, summaryZh };
}
