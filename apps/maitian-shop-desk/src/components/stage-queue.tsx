import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PLATFORMS } from "@/lib/platforms";
import type { StagedPack } from "@/lib/types";

export function StageQueue({ items }: { items: StagedPack[] }) {
  return (
    <Card size="sm" data-section="queue">
      <CardHeader>
        <CardTitle>Stage queue</CardTitle>
        <CardDescription>
          麦田 rule: this desk fills the copy, then you click publish on the platform yourself.
          That includes X and YouTube. Nothing here is sent to a social network.
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing staged yet. Generate captions, edit them, then stage. The queue stays empty
            until you do.
          </p>
        ) : (
          <ul className="flex max-h-40 flex-col gap-2 overflow-auto">
            {items.map((item) => (
              <li key={item.id} className="rounded-lg bg-muted/60 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">{item.productName}</p>
                  <Badge variant="outline">waiting for you to publish</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.captions.map((caption) => PLATFORMS[caption.platform].label).join(" · ")}
                  {item.coverName ? ` · cover ${item.coverName}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
