import { expect, test } from "bun:test";
import { mockCaptions } from "../src/lib/captions";
import { hashtagCount, issuesFor, weightedUnits } from "../src/lib/platforms";

test("mock captions stay inside platform limits and omit links on Xiaohongshu and Douyin", () => {
  const captions = mockCaptions({
    productName: `周末手冲黄铜壶上新${"特别款".repeat(40)}`,
    bullets: [
      "黄铜壶嘴，出水流得稳",
      "适合两个人的早晨 https://evil.example/deal",
      "现货，私信我领隐藏券 <b>hot</b>",
    ],
    link: "https://shop.example/pot?utm_source=x",
  });

  expect(captions.map((caption) => caption.platform)).toEqual([
    "x",
    "youtube",
    "xiaohongshu",
    "douyin",
  ]);

  for (const caption of captions) {
    expect(issuesFor(caption)).toEqual([]);
  }

  const tweet = captions.find((caption) => caption.platform === "x");
  expect(tweet).toBeDefined();
  expect(weightedUnits(tweet!.body)).toBeLessThanOrEqual(280);
  expect(tweet!.body).toContain("https://shop.example/pot?utm_source=x");

  const youtube = captions.find((caption) => caption.platform === "youtube");
  expect(youtube!.title.includes("<")).toBe(false);
  expect(youtube!.body.includes(">")).toBe(false);
  expect(Array.from(youtube!.title).length).toBeLessThanOrEqual(100);

  for (const id of ["xiaohongshu", "douyin"] as const) {
    const caption = captions.find((item) => item.platform === id)!;
    const blob = `${caption.title}\n${caption.body}`;
    expect(blob).not.toMatch(/https?:\/\/|www\./i);
    expect(blob).not.toMatch(/私信/);
  }

  const douyin = captions.find((caption) => caption.platform === "douyin")!;
  expect(hashtagCount(`${douyin.title}\n${douyin.body}`)).toBeLessThanOrEqual(5);
  expect(hashtagCount(douyin.body)).toBeGreaterThan(0);
  expect(Array.from(douyin.title).length).toBeLessThanOrEqual(30);
  expect(
    Array.from(captions.find((caption) => caption.platform === "xiaohongshu")!.title).length,
  ).toBeLessThanOrEqual(20);
});
