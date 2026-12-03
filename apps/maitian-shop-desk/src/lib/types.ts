export const PLATFORM_IDS = ["x", "youtube", "xiaohongshu", "douyin"] as const;

export type PlatformId = (typeof PLATFORM_IDS)[number];

export type ComposeInput = {
  productName: string;
  bullets: string[];
  link?: string;
};

export type CaptionDraft = {
  platform: PlatformId;
  title: string;
  body: string;
};

export type CaptionMode = "mock" | "llm";

export type StagedStatus = "staged";

export type StagedPack = {
  id: string;
  createdAt: string;
  productName: string;
  bullets: string[];
  link: string;
  coverName: string;
  captions: CaptionDraft[];
  status: StagedStatus;
};

export type StageDraft = {
  productName: string;
  bullets: string[];
  link: string;
  coverName: string;
  captions: CaptionDraft[];
};
