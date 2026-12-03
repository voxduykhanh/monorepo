import {
  clampChars,
  clampHashtags,
  clampWeighted,
  hashtagCount,
  stripAngles,
  stripCta,
  stripLinks,
} from "./platforms";
import type { CaptionDraft, CaptionMode, ComposeInput, PlatformId } from "./types";
import { PLATFORM_IDS } from "./types";

const DOUYIN_TAGS = ["#小店日常", "#上新", "#店主日记"];

export function captionMode(): CaptionMode {
  return process.env.OPENAI_API_KEY || process.env.LLM_API_KEY ? "llm" : "mock";
}

export function enforceLimits(captions: CaptionDraft[]): CaptionDraft[] {
  return captions.map((caption) => {
    if (caption.platform === "x") {
      return { ...caption, title: "", body: clampWeighted(caption.body, 280) };
    }
    if (caption.platform === "youtube") {
      return {
        ...caption,
        title: clampChars(stripAngles(caption.title), 100),
        body: stripAngles(caption.body),
      };
    }
    if (caption.platform === "xiaohongshu") {
      return {
        ...caption,
        title: clampChars(stripCta(stripLinks(caption.title)), 20),
        body: stripCta(stripLinks(caption.body)),
      };
    }
    const title = clampChars(stripCta(stripLinks(caption.title)), 30);
    const room = Math.max(0, 5 - hashtagCount(title));
    return {
      ...caption,
      title,
      body: clampHashtags(stripCta(stripLinks(caption.body)), room),
    };
  });
}

function fitTweet(name: string, bullets: string[], link: string): string {
  const linkLine = link ? `\n${link}` : "";
  const linkUnits = Array.from(linkLine).reduce((total, ch) => {
    return total + (/[\u3400-\u9fff]/.test(ch) ? 2 : 1);
  }, 0);
  const head = [name, ...bullets.map((bullet) => `· ${bullet}`)].join("\n");
  return `${clampWeighted(head, Math.max(0, 280 - linkUnits))}${linkLine}`.trim();
}

export function mockCaptions(input: ComposeInput): CaptionDraft[] {
  const name = input.productName.trim() || "本店上新";
  const bullets = input.bullets.map((bullet) => bullet.trim()).filter(Boolean).slice(0, 3);
  const link = (input.link ?? "").trim();
  const talk = bullets.length > 0 ? bullets.join("\n") : "这周把柜台重新摆了一遍。";

  const drafts: CaptionDraft[] = [
    { platform: "x", title: "", body: fitTweet(name, bullets, link) },
    {
      platform: "youtube",
      title: name,
      body: [...bullets, link].filter(Boolean).join("\n"),
    },
    {
      platform: "xiaohongshu",
      title: name,
      body: [`这周把「${name}」摆上柜台了。`, talk, "店里试过，手感比上次稳。"].join("\n"),
    },
    {
      platform: "douyin",
      title: name,
      body: [talk, DOUYIN_TAGS.join(" ")].join("\n"),
    },
  ];

  return enforceLimits(drafts);
}

function isPlatform(value: string): value is PlatformId {
  return (PLATFORM_IDS as readonly string[]).includes(value);
}

function parseModelPayload(raw: string): CaptionDraft[] | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || !("captions" in parsed)) return null;
  const list = (parsed as { captions: unknown }).captions;
  if (!Array.isArray(list)) return null;
  const drafts: CaptionDraft[] = [];
  for (const row of list) {
    if (!row || typeof row !== "object") return null;
    const platform = String((row as { platform?: unknown }).platform ?? "");
    if (!isPlatform(platform)) return null;
    drafts.push({
      platform,
      title: String((row as { title?: unknown }).title ?? ""),
      body: String((row as { body?: unknown }).body ?? ""),
    });
  }
  if (drafts.length !== PLATFORM_IDS.length) return null;
  const ordered = PLATFORM_IDS.map((id) => drafts.find((row) => row.platform === id));
  if (ordered.some((row) => !row)) return null;
  return ordered as CaptionDraft[];
}

async function llmCaptions(input: ComposeInput): Promise<CaptionDraft[]> {
  const key = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY;
  if (!key) throw new Error("missing key");
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const response = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "Write shop captions as JSON {captions:[{platform,title,body}]} for platforms x, youtube, xiaohongshu, douyin. X body only (Chinese counts as 2, max 280). YouTube title ≤100 and no < or >. Xiaohongshu title ≤20, no links, no DM/profile CTA. Douyin title ≤30, no links, at most 5 hashtags. Put the optional link only on X and YouTube.",
        },
        {
          role: "user",
          content: JSON.stringify({
            productName: input.productName,
            bullets: input.bullets,
            link: input.link ?? "",
          }),
        },
      ],
    }),
  });
  if (!response.ok) throw new Error(`llm ${response.status}`);
  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = payload.choices?.[0]?.message?.content ?? "";
  const parsed = parseModelPayload(text);
  if (!parsed) throw new Error("llm parse");
  return enforceLimits(parsed);
}

export async function generateCaptions(
  input: ComposeInput,
): Promise<{ mode: CaptionMode; captions: CaptionDraft[] }> {
  if (captionMode() === "mock") {
    return { mode: "mock", captions: mockCaptions(input) };
  }
  try {
    return { mode: "llm", captions: await llmCaptions(input) };
  } catch {
    return { mode: "mock", captions: mockCaptions(input) };
  }
}
