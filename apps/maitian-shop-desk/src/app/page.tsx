"use client";

import { useEffect, useState } from "react";
import { CaptionCards } from "@/components/caption-cards";
import { ComposeForm, type ComposeValue } from "@/components/compose-form";
import { MockBadge } from "@/components/mock-badge";
import { StageQueue } from "@/components/stage-queue";
import { StatsBoard } from "@/components/stats-board";
import { mockCaptions } from "@/lib/captions";
import type { CaptionDraft, CaptionMode, StagedPack } from "@/lib/types";
import { PLATFORM_IDS } from "@/lib/types";

const emptyCaptions: CaptionDraft[] = PLATFORM_IDS.map((platform) => ({
  platform,
  title: "",
  body: "",
}));

export default function HomePage() {
  const [mode, setMode] = useState<CaptionMode>("mock");
  const [compose, setCompose] = useState<ComposeValue>({
    productName: "",
    bullets: ["", "", ""],
    link: "",
    coverName: "",
  });
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [captions, setCaptions] = useState<CaptionDraft[]>(emptyCaptions);
  const [generated, setGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [staging, setStaging] = useState(false);
  const [items, setItems] = useState<StagedPack[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [modeResponse, queueResponse] = await Promise.all([
        fetch("/api/captions"),
        fetch("/api/stage"),
      ]);
      if (cancelled) return;
      if (modeResponse.ok) {
        const payload = (await modeResponse.json()) as { mode: CaptionMode };
        setMode(payload.mode);
      }
      if (queueResponse.ok) {
        const payload = (await queueResponse.json()) as { items: StagedPack[] };
        setItems(payload.items);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  function onCover(file: File | null) {
    if (coverUrl) URL.revokeObjectURL(coverUrl);
    if (!file) {
      setCoverUrl(null);
      setCompose((current) => ({ ...current, coverName: "" }));
      return;
    }
    setCoverUrl(URL.createObjectURL(file));
    setCompose((current) => ({ ...current, coverName: file.name }));
  }

  async function onGenerate() {
    setGenerating(true);
    setError("");
    try {
      const response = await fetch("/api/captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: compose.productName,
          bullets: compose.bullets,
          link: compose.link,
        }),
      });
      const payload = (await response.json()) as {
        mode?: CaptionMode;
        captions?: CaptionDraft[];
        error?: string;
      };
      if (!response.ok || !payload.captions) {
        setCaptions(mockCaptions(compose));
        setGenerated(true);
        setError(payload.error || "Could not generate captions");
        return;
      }
      setMode(payload.mode ?? "mock");
      setCaptions(payload.captions);
      setGenerated(true);
    } catch {
      setCaptions(mockCaptions(compose));
      setGenerated(true);
      setMode("mock");
    } finally {
      setGenerating(false);
    }
  }

  async function onStage() {
    setStaging(true);
    setError("");
    try {
      const response = await fetch("/api/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: compose.productName,
          bullets: compose.bullets,
          link: compose.link,
          coverName: compose.coverName,
          captions,
        }),
      });
      const payload = (await response.json()) as { item?: StagedPack; error?: string };
      if (!response.ok || !payload.item) {
        setError(payload.error || "Could not stage");
        return;
      }
      setItems((current) => [payload.item!, ...current]);
    } finally {
      setStaging(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 p-3">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">麦田 shop desk</h1>
          <p className="text-xs text-muted-foreground">
            One product update, four captions. Stage them. You publish.
          </p>
        </div>
        <MockBadge mode={mode} />
      </header>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <ComposeForm
        value={compose}
        coverUrl={coverUrl}
        generating={generating}
        onChange={setCompose}
        onCover={onCover}
        onGenerate={() => void onGenerate()}
      />
      <CaptionCards
        captions={captions}
        generated={generated}
        staging={staging}
        onChange={setCaptions}
        onStage={() => void onStage()}
      />
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <StageQueue items={items} />
        <StatsBoard />
      </div>
    </main>
  );
}
