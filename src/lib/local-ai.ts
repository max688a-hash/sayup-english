// 助教接入桥 —— 融合方案：
//   1. 离线词典 + 口语硬映射（主脑，始终可用）
//   2. 可选云端 BYOK API（点开弹层配置；能力需单独评测）
//   不再内置/下载本机生成式 LLM（弱模型不对外冒充 AI）
import { askOfflineTutor } from "@/lib/offline-tutor";

type AIKind =
  | "translate"
  | "paraphrase"
  | "explain"
  | "helpMeSay"
  | "toEnglish"
  | "fixEnglish"
  | "examples"
  | "parseSentence"
  | "gradeWriting"
  | "chat";
type Status =
  | "available"
  | "deviceNotEligible"
  | "appleIntelligenceNotEnabled"
  | "modelNotReady"
  | "unavailable";
type Provider = "apple" | "mlx" | "none";

export type AIStatus = {
  state: Status;
  provider: Provider;
  canDownload: boolean;
  modelSizeMB: number;
  detail?: string;
};

export type CustomAIConfig = {
  enabled: boolean;
  endpoint: string;
  apiKey: string;
  model: string;
};

const DEFAULT_CONFIG: CustomAIConfig = {
  enabled: false,
  endpoint: "https://api.deepseek.com/v1",
  apiKey: "",
  model: "deepseek-chat",
};

const CONFIG_KEY = "sayup_custom_ai_config";

// Never send an API key or learner text to plaintext, credential-bearing, or malformed URLs.
function cloudEndpoint(endpoint: string): string | null {
  try {
    const url = new URL(endpoint.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
      return null;
    return `${url.href.replace(/\/+$/, "")}/chat/completions`;
  } catch {
    return null;
  }
}

export function getCustomAIConfig(): CustomAIConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveCustomAIConfig(cfg: CustomAIConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export async function testCustomAI(cfg: CustomAIConfig): Promise<{ ok: boolean; msg: string }> {
  if (!cfg.apiKey.trim()) return { ok: false, msg: "API Key 不能为空" };
  const url = cloudEndpoint(cfg.endpoint);
  if (!url)
    return { ok: false, msg: "接口地址必须是有效的 HTTPS 地址，且不能包含账号、密码或查询参数。" };
  try {
    const res = await fetch(url, {
      method: "POST",
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: cfg.model.trim() || "deepseek-chat",
        messages: [{ role: "user", content: 'Say "OK" only.' }],
        max_tokens: 10,
      }),
    });
    if (!res.ok) {
      return { ok: false, msg: `连接失败：HTTP ${res.status}` };
    }
    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || "";
    return typeof reply === "string" && reply.trim()
      ? { ok: true, msg: "连接测试成功；不代表模型能力或教学质量已经验证。" }
      : { ok: false, msg: "服务未返回有效文本，请检查模型配置。" };
  } catch (e) {
    return { ok: false, msg: "连接失败，请检查网络和接口配置。" };
  }
}

export async function localAIStatus(): Promise<AIStatus> {
  const cfg = getCustomAIConfig();
  if (cfg.enabled && cfg.apiKey.trim() && cloudEndpoint(cfg.endpoint)) {
    return {
      state: "available",
      provider: "none",
      canDownload: false,
      modelSizeMB: 0,
      detail: `已配置云端 ${cfg.model}（连接需测试）`,
    };
  }
  // 离线词典始终可用；不再报告本机 LLM / 可下载权重
  return {
    state: "available",
    provider: "none",
    canDownload: false,
    modelSizeMB: 0,
    detail: "离线词典助教可用；云端大模型可选",
  };
}

const COMMON_SPOKEN_MAP: Record<string, string> = {
  我想点一杯拿铁带走: "I'd like a latte to go, please.",
  我想点一杯拿铁外带: "I'd like a latte to go, please.",
  点一杯拿铁带走: "A latte to go, please.",
  来一杯拿铁带走: "A latte to go, please.",
  来一杯拿铁外带: "A latte to go, please.",
  我想点一杯拿铁: "I'd like a latte, please.",
  我要一杯美式咖啡: "I'd like an Americano, please.",
  来一杯美式: "An Americano, please.",
  请问洗手间在哪里: "Excuse me, where is the restroom?",
  洗手间在哪: "Where is the restroom, please?",
  这个多少钱: "How much is this?",
  一共多少钱: "How much is it in total?",
  可以刷卡吗: "Can I pay by card?",
  我想要大杯: "I'd like a large, please.",
  我想要中杯: "I'd like a medium, please.",
};

export type AIAnswer =
  | { ok: true; text: string; source?: "dict" | "cloud" | "spoken-map" }
  | { ok: false; reason: Status | "needsDownload" | "needsCloud"; canDownload: boolean };

async function callCustomAI(
  kind: AIKind,
  text: string,
  context = "",
): Promise<{ ok: boolean; text: string }> {
  const cfg = getCustomAIConfig();
  if (!cfg.enabled || !cfg.apiKey.trim()) return { ok: false, text: "" };
  const isB1B2 = /b1|b2/i.test(context);
  const tierEn = isB1B2 ? "upper-intermediate (CEFR B1-B2)" : "beginner (CEFR A1-A2)";

  let prompt = "";
  switch (kind) {
    case "translate":
      prompt = `将以下英文翻译成纯正地道、符合母语习惯的中文。只输出翻译结果，不要带引号或多余解释：\n${text}`;
      break;
    case "paraphrase":
      prompt = `Rewrite this English sentence in 2 other natural ways an ${tierEn} speaker can say it. Output format: one version per line, English only, no numbering:\n${text}`;
      break;
    case "explain":
      prompt = `用简明通俗的中文解释这句英文在实际交流中的地道用法、重点搭配和含义（不超过100字）：\n${text}`;
      break;
    case "helpMeSay":
      prompt = `在场景“${context || "日常对话"}”中，给出2句符合 ${tierEn} 水平、地道好用的英文回复。每行一句，仅英文：\n${text}`;
      break;
    case "toEnglish":
      prompt = `将以下母语句子翻译成真实母语者常说的地道英文口语（适配 ${tierEn}）。只输出单句英文，不要解释：\n${text}`;
      break;
    case "fixEnglish":
      prompt = `纠正以下英文中的语法或用词问题，改写为自然地道的 ${tierEn} 表达。只输出改好的英文：\n${text}`;
      break;
    case "examples":
      prompt = `为单词或短语“${text}”写出2个贴近真实工作或生活（${tierEn}）的例句。每行一句，仅英文：`;
      break;
    case "parseSentence":
      prompt = `用清晰中文拆解这句长难句：先标出主谓宾核心主干，再逐一解释从句/非谓语/连接词的功能，最后给一句贴切的中文理解（160字以内）：\n${text}`;
      break;
    case "gradeWriting":
      prompt = `你是专业 CEFR B2 英语写作考官。请针对题目“${context}”批改下面这段作文，按以下格式输出中文短评：\n1. 核心亮点与扣分点（含中式英语修正）\n2. 一句升级到 B2 水平的核心改写句\n正文：\n${text}`;
      break;
    case "chat":
      prompt = `In scenario "${context || "B2 daily & workplace dialogue"}", respond to the user naturally in 1–2 concise English sentences, and on the last line add "B2升级: " with one more idiomatic B2 phrasing of what the user meant.\nUser: ${text}`;
      break;
  }

  const url = cloudEndpoint(cfg.endpoint);
  if (!url) return { ok: false, text: "" };
  const res = await fetch(url, {
    method: "POST",
    redirect: "error",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: cfg.model.trim() || "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You are a professional, patient English language learning assistant. Always be concise, natural, and accurate.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim() || "";
  return { ok: !!content, text: content };
}

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function chatLocalAI(opts: {
  messages: ChatMessage[];
  sceneTitle?: string | undefined;
  level?: string | undefined;
  fallbackReply?: string | undefined;
  fallbackUpgrade?: string | undefined;
  fallbackNote?: string | undefined;
}): Promise<{
  ok: boolean;
  reply: string;
  upgrade?: string | undefined;
  note?: string | undefined;
  source: "cloud" | "device" | "offline";
}> {
  const cfg = getCustomAIConfig();
  const level = opts.level ?? "B1-B2";
  const ctx = `${opts.sceneTitle ?? "Free Conversation"} (${level})`;

  const url = cloudEndpoint(cfg.endpoint);
  if (cfg.enabled && cfg.apiKey.trim() && url) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cfg.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: cfg.model.trim() || "deepseek-chat",
          messages: [
            {
              role: "system",
              content:
                `You are an English conversation partner in "${ctx}". ` +
                "Respond naturally in 1-2 short spoken English sentences to move the dialogue forward. " +
                'Then on a new final line write "B2升级: <one natural B2-level polish of the user\'s last sentence>".',
            },
            ...opts.messages.slice(-8),
          ],
          temperature: 0.45,
          max_tokens: 180,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = (data.choices?.[0]?.message?.content ?? "").trim();
        if (raw) {
          const [bodyPart, upgPart] = raw.split(/\nB2升级[:：]\s*/i);
          return {
            ok: true,
            reply: (bodyPart ?? raw).trim(),
            upgrade: upgPart?.trim(),
            source: "cloud",
          };
        }
      }
    } catch {
      // fall through to native or offline scenario engine
    }
  }

  return {
    ok: true,
    reply:
      opts.fallbackReply ||
      "Could you share a bit more detail on your point so we can move forward?",
    upgrade: opts.fallbackUpgrade,
    note: opts.fallbackNote || "当前为离线情景句兜底；配置云端大模型可获得更灵活对话。",
    source: "offline",
  };
}

export async function askLocalAI(kind: AIKind, text: string, context = ""): Promise<AIAnswer> {
  const norm = text.trim().replace(/[。！!？?，,]/g, "");
  if (kind === "toEnglish" && COMMON_SPOKEN_MAP[norm]) {
    return { ok: true, text: COMMON_SPOKEN_MAP[norm]!, source: "spoken-map" };
  }

  // ① 离线词典 / 场景句（主脑）
  const offline = askOfflineTutor(kind, text, context);
  if (offline) return { ok: true, text: offline, source: "dict" };

  // ② 可选云端
  const cfg = getCustomAIConfig();
  if (cfg.enabled && cfg.apiKey.trim()) {
    try {
      const res = await callCustomAI(kind, text, context);
      if (res.ok) return { ok: true, text: res.text, source: "cloud" };
    } catch (e) {
      console.warn("Custom AI call failed:", e);
    }
  }

  // 不再调用本机生成式 LLM；需要句级改写/长难句等时引导配置云端
  return { ok: false, reason: "needsCloud", canDownload: false };
}

export function aiReasonZh(s: Status | "needsDownload" | "needsCloud"): string {
  const cfg = getCustomAIConfig();
  if (cfg.enabled && cfg.apiKey.trim())
    return `已配置云端 ${cfg.model}；如未获得结果，请检查连接或接口地址。`;
  switch (s) {
    case "needsCloud":
      return "离线词典暂无法完成此项（如换说法、改错、长难句）。可点「云端大模型」填入 API 后使用。";
    case "needsDownload":
    case "modelNotReady":
    case "deviceNotEligible":
    case "appleIntelligenceNotEnabled":
      return "离线词典助教已可用。需要句级改写时，请配置云端大模型。";
    case "available":
      return "离线词典助教可用";
    default:
      return "词典未命中；可配置云端大模型增强";
  }
}
