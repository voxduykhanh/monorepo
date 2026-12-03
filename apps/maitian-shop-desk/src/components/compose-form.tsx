import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type ComposeValue = {
  productName: string;
  bullets: [string, string, string];
  link: string;
  coverName: string;
};

export function ComposeForm({
  value,
  coverUrl,
  generating,
  onChange,
  onCover,
  onGenerate,
}: {
  value: ComposeValue;
  coverUrl: string | null;
  generating: boolean;
  onChange: (next: ComposeValue) => void;
  onCover: (file: File | null) => void;
  onGenerate: () => void;
}) {
  return (
    <Card size="sm" data-section="compose">
      <CardHeader>
        <CardTitle>Product update</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            onGenerate();
          }}
        >
          <label className="flex flex-col gap-1 text-xs text-muted-foreground sm:col-span-2 xl:col-span-1">
            Product name
            <Input
              name="product-name"
              value={value.productName}
              required
              placeholder="周末手冲壶"
              onChange={(event) => onChange({ ...value, productName: event.target.value })}
            />
          </label>
          {value.bullets.map((bullet, index) => (
            <label key={index} className="flex flex-col gap-1 text-xs text-muted-foreground">
              Bullet {index + 1}
              <Input
                name={`bullet-${index + 1}`}
                value={bullet}
                placeholder={index === 0 ? "黄铜壶嘴" : "Short point"}
                onChange={(event) => {
                  const bullets = [...value.bullets] as [string, string, string];
                  bullets[index] = event.target.value;
                  onChange({ ...value, bullets });
                }}
              />
            </label>
          ))}
          <label className="flex flex-col gap-1 text-xs text-muted-foreground sm:col-span-2">
            Link (optional, X and YouTube only)
            <Input
              name="product-link"
              value={value.link}
              placeholder="https://shop.example/pot"
              onChange={(event) => onChange({ ...value, link: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Cover image (local preview)
            <Input
              name="cover-image"
              type="file"
              accept="image/*"
              onChange={(event) => onCover(event.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex items-end gap-2">
            {coverUrl ? (
              <Image
                src={coverUrl}
                alt="Cover preview"
                width={36}
                height={36}
                unoptimized
                className="h-9 w-9 rounded-md object-cover ring-1 ring-foreground/10"
              />
            ) : null}
            <Button type="submit" disabled={generating || value.productName.trim().length === 0}>
              {generating ? "Generating…" : "Generate captions"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
