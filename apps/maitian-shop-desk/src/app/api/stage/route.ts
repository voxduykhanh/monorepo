import { connection } from "next/server";
import { issuesFor } from "@/lib/platforms";
import { readStaged, stagePack } from "@/lib/store";
import { PLATFORM_IDS, type CaptionDraft, type PlatformId, type StageDraft } from "@/lib/types";

function isPlatform(value: string): value is PlatformId {
  return (PLATFORM_IDS as readonly string[]).includes(value);
}

function parseDraft(body: unknown): StageDraft | string {
  if (!body || typeof body !== "object") return "Invalid JSON";
  const record = body as Record<string, unknown>;
  const productName = String(record.productName ?? "").trim();
  if (!productName) return "Product name is required";
  const bullets = Array.isArray(record.bullets)
    ? record.bullets.map((item) => String(item))
    : [];
  const link = record.link ? String(record.link) : "";
  const coverName = record.coverName ? String(record.coverName) : "";
  if (!Array.isArray(record.captions)) return "Captions are required";

  const captions: CaptionDraft[] = [];
  for (const row of record.captions) {
    if (!row || typeof row !== "object") return "Invalid caption";
    const platform = String((row as { platform?: unknown }).platform ?? "");
    if (!isPlatform(platform)) return "Unknown platform";
    captions.push({
      platform,
      title: String((row as { title?: unknown }).title ?? ""),
      body: String((row as { body?: unknown }).body ?? ""),
    });
  }

  const ordered = PLATFORM_IDS.map((id) => captions.find((row) => row.platform === id));
  if (ordered.some((row) => !row)) return "All four platforms are required";
  const drafts = ordered as CaptionDraft[];
  const problems = drafts.flatMap((caption) =>
    issuesFor(caption).map((issue) => `${caption.platform}: ${issue}`),
  );
  if (problems.length > 0) return problems.join("; ");

  return { productName, bullets, link, coverName, captions: drafts };
}

export async function GET() {
  await connection();
  const items = await readStaged();
  return Response.json({ items });
}

export async function POST(request: Request) {
  await connection();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const draft = parseDraft(body);
  if (typeof draft === "string") {
    return Response.json({ error: draft }, { status: 400 });
  }
  const item = await stagePack(draft);
  return Response.json({ item });
}
