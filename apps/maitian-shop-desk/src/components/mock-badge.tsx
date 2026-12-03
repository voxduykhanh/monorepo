import { Badge } from "@/components/ui/badge";
import type { CaptionMode } from "@/lib/types";

export function MockBadge({ mode }: { mode: CaptionMode }) {
  return (
    <Badge variant={mode === "mock" ? "secondary" : "default"} data-mode={mode}>
      {mode === "mock" ? "Mock mode" : "Model mode"}
    </Badge>
  );
}
