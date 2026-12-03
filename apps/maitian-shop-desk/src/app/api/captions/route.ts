import { connection } from "next/server";
import { captionMode, generateCaptions } from "@/lib/captions";
import type { ComposeInput } from "@/lib/types";

export async function GET() {
  await connection();
  return Response.json({ mode: captionMode() });
}

export async function POST(request: Request) {
  await connection();
  let body: Partial<ComposeInput>;
  try {
    body = (await request.json()) as Partial<ComposeInput>;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const productName = String(body.productName ?? "").trim();
  if (!productName) {
    return Response.json({ error: "Product name is required" }, { status: 400 });
  }

  const bullets = Array.isArray(body.bullets) ? body.bullets.map((item) => String(item)) : [];
  const link = body.link ? String(body.link) : "";
  const result = await generateCaptions({ productName, bullets, link });
  return Response.json(result);
}
