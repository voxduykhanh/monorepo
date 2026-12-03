import type { CaptionDraft, PlatformId } from "./types";

export type PlatformSpec = {
  id: PlatformId;
  label: string;
  titleMax: number | null;
  bodyMaxUnits: number | null;
  maxHashtags: number | null;
  noLinks: boolean;
  noCta: boolean;
  noAngles: boolean;
};

export const PLATFORMS: Record<PlatformId, PlatformSpec> = {
  x: {
    id: "x",
    label: "X",
    titleMax: null,
    bodyMaxUnits: 280,
    maxHashtags: null,
    noLinks: false,
    noCta: false,
    noAngles: false,
  },
  youtube: {
    id: "youtube",
    label: "YouTube",
    titleMax: 100,
    bodyMaxUnits: null,
    maxHashtags: null,
    noLinks: false,
    noCta: false,
    noAngles: true,
  },
  xiaohongshu: {
    id: "xiaohongshu",
    label: "Xiaohongshu",
    titleMax: 20,
    bodyMaxUnits: null,
    maxHashtags: null,
    noLinks: true,
    noCta: true,
    noAngles: false,
  },
  douyin: {
    id: "douyin",
    label: "Douyin",
    titleMax: 30,
    bodyMaxUnits: null,
    maxHashtags: 5,
    noLinks: true,
    noCta: false,
    noAngles: false,
  },
};

const CJK =
  /[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af\uff00-\uffef]/;

export function charCount(text: string): number {
  return Array.from(text).length;
}

export function weightedUnits(text: string): number {
  let total = 0;
  for (const ch of text) total += CJK.test(ch) ? 2 : 1;
  return total;
}

export function clampChars(text: string, max: number): string {
  return Array.from(text).slice(0, max).join("");
}

export function clampWeighted(text: string, max: number): string {
  let out = "";
  let total = 0;
  for (const ch of text) {
    const weight = CJK.test(ch) ? 2 : 1;
    if (total + weight > max) break;
    out += ch;
    total += weight;
  }
  return out;
}

export function containsLink(text: string): boolean {
  return /(?:https?:\/\/|www\.)\S+/i.test(text);
}

export function stripLinks(text: string): string {
  return text
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

const CTA =
  /私信我?|加微信|微信号|加我微信|去主页|评论区领取|评论区领|\bDM\b|direct message|私我/gi;

export function containsCta(text: string): boolean {
  return /私信|加微信|微信号|加我微信|去主页|评论区领|\bDM\b|direct message|私我/i.test(
    text,
  );
}

export function stripCta(text: string): string {
  return text
    .replace(CTA, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

export function stripAngles(text: string): string {
  return text.replace(/[<>]/g, "");
}

export function hashtagCount(text: string): number {
  return text.match(/#[^\s#]+/g)?.length ?? 0;
}

export function clampHashtags(text: string, max: number): string {
  let seen = 0;
  return text
    .replace(/#[^\s#]+/g, (tag) => {
      seen += 1;
      return seen <= max ? tag : "";
    })
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+\n/g, "\n")
    .trim();
}

export function issuesFor(caption: CaptionDraft): string[] {
  const spec = PLATFORMS[caption.platform];
  const issues: string[] = [];
  const blob = `${caption.title}\n${caption.body}`;

  if (spec.titleMax !== null && charCount(caption.title) > spec.titleMax) {
    issues.push(`Title is over ${spec.titleMax} characters`);
  }
  if (
    spec.bodyMaxUnits !== null &&
    weightedUnits(caption.body) > spec.bodyMaxUnits
  ) {
    issues.push(`Body is over ${spec.bodyMaxUnits} units (Chinese counts as 2)`);
  }
  if (spec.noAngles && /[<>]/.test(blob)) {
    issues.push("Remove < and >");
  }
  if (spec.noLinks && containsLink(blob)) {
    issues.push("No outbound links on this platform");
  }
  if (spec.noCta && containsCta(blob)) {
    issues.push("No DM or profile CTA");
  }
  if (spec.maxHashtags !== null && hashtagCount(blob) > spec.maxHashtags) {
    issues.push(`At most ${spec.maxHashtags} hashtags`);
  }
  return issues;
}
