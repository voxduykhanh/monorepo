import { expect, test } from "bun:test";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { readStaged, stagePack } from "../src/lib/store";

test("staging writes staged and never a published-via-api status", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "maitian-stage-"));
  const file = path.join(dir, "staged.json");
  const item = await stagePack(
    {
      productName: "手冲壶",
      bullets: ["黄铜壶嘴"],
      link: "https://shop.example/pot",
      coverName: "",
      captions: [{ platform: "x", title: "", body: "手冲壶" }],
    },
    file,
  );

  expect(item.status).toBe("staged");

  const saved = JSON.parse(await readFile(file, "utf8")) as { status: string }[];
  expect(saved).toHaveLength(1);
  expect(saved[0]?.status).toBe("staged");
  expect(JSON.stringify(saved)).not.toContain("published-via-api");

  const again = await readStaged(file);
  expect(again.every((row) => row.status === "staged")).toBe(true);
  expect(again.some((row) => String(row.status).includes("publish"))).toBe(false);
});
