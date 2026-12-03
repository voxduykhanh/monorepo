import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  charCount,
  hashtagCount,
  issuesFor,
  PLATFORMS,
  weightedUnits,
} from "@/lib/platforms";
import type { CaptionDraft } from "@/lib/types";

export function CaptionCards({
  captions,
  generated,
  staging,
  onChange,
  onStage,
}: {
  captions: CaptionDraft[];
  generated: boolean;
  staging: boolean;
  onChange: (next: CaptionDraft[]) => void;
  onStage: () => void;
}) {
  const problems = captions.flatMap((caption) => issuesFor(caption));
  const canStage = generated && problems.length === 0 && !staging;

  return (
    <section data-section="captions" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium">Captions</h2>
        <Button type="button" onClick={onStage} disabled={!canStage}>
          {staging ? "Staging…" : "Stage"}
        </Button>
      </div>
      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
        {captions.map((caption, index) => {
          const spec = PLATFORMS[caption.platform];
          const issues = issuesFor(caption);
          const titleCount = charCount(caption.title);
          const bodyUnits =
            spec.bodyMaxUnits !== null ? weightedUnits(caption.body) : charCount(caption.body);
          return (
            <Card key={caption.platform} size="sm" data-platform={caption.platform}>
              <CardHeader>
                <CardTitle>{spec.label}</CardTitle>
              </CardHeader>
              <CardContent className="gap-2">
                {spec.titleMax !== null ? (
                  <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                    <span className="flex justify-between">
                      Title
                      <span className={titleCount > spec.titleMax ? "text-destructive" : undefined}>
                        {titleCount}/{spec.titleMax}
                      </span>
                    </span>
                    <Input
                      aria-label={`${spec.label} title`}
                      value={caption.title}
                      onChange={(event) => {
                        const next = captions.slice();
                        next[index] = { ...caption, title: event.target.value };
                        onChange(next);
                      }}
                    />
                  </label>
                ) : (
                  <p className="text-xs text-muted-foreground">Tweet body</p>
                )}
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  <span className="flex justify-between">
                    {spec.bodyMaxUnits !== null ? "Body (Chinese = 2)" : "Body"}
                    <span
                      className={
                        spec.bodyMaxUnits !== null && bodyUnits > spec.bodyMaxUnits
                          ? "text-destructive"
                          : undefined
                      }
                    >
                      {spec.bodyMaxUnits !== null ? `${bodyUnits}/${spec.bodyMaxUnits}` : bodyUnits}
                    </span>
                  </span>
                  <Textarea
                    aria-label={`${spec.label} body`}
                    value={caption.body}
                    rows={4}
                    placeholder={generated ? "" : "Generate captions to fill this card."}
                    className="min-h-20 text-xs"
                    onChange={(event) => {
                      const next = captions.slice();
                      next[index] = { ...caption, body: event.target.value };
                      onChange(next);
                    }}
                  />
                </label>
                {spec.maxHashtags !== null ? (
                  <p
                    className={
                      hashtagCount(`${caption.title}\n${caption.body}`) > spec.maxHashtags
                        ? "text-xs text-destructive"
                        : "text-xs text-muted-foreground"
                    }
                  >
                    Hashtags {hashtagCount(`${caption.title}\n${caption.body}`)}/{spec.maxHashtags}
                  </p>
                ) : null}
                {issues.map((issue) => (
                  <p key={issue} className="text-xs text-destructive">
                    {issue}
                  </p>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
