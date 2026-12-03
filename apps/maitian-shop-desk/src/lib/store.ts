import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StagedPack, StageDraft } from "./types";

export function defaultStagePath(): string {
  return path.join(process.cwd(), "data", "staged.json");
}

export async function readStaged(file = defaultStagePath()): Promise<StagedPack[]> {
  try {
    const parsed = JSON.parse(await readFile(file, "utf8")) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as StagedPack[];
  } catch {
    return [];
  }
}

export async function stagePack(
  draft: StageDraft,
  file = defaultStagePath(),
): Promise<StagedPack> {
  const item: StagedPack = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    productName: draft.productName,
    bullets: draft.bullets,
    link: draft.link,
    coverName: draft.coverName,
    captions: draft.captions,
    status: "staged",
  };
  const next = [item, ...(await readStaged(file))];
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(next, null, 2)}\n`);
  return item;
}
