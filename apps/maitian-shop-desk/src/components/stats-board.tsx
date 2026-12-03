import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import exampleStats from "../../data/example-stats.json";

type Day = { date: string; plays: number; likes: number };
type PlatformStats = {
  id: string;
  label: string;
  followers: number;
  days: Day[];
};

const stats = exampleStats as {
  banner: string;
  episode: { label: string; title: string };
  platforms: PlatformStats[];
};

function sum(platform: PlatformStats, key: "plays" | "likes"): number {
  return platform.days.reduce((total, day) => total + day[key], 0);
}

export function StatsBoard() {
  const dates = stats.platforms[0]?.days.map((day) => day.date) ?? [];

  return (
    <Card size="sm" data-section="stats">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Stats board</CardTitle>
          <Badge>{stats.banner}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {stats.episode.label}: {stats.episode.title}. Seeded sample, not a live scrape.
        </p>
      </CardHeader>
      <CardContent className="gap-3">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {stats.platforms.map((platform) => (
            <div key={platform.id} className="rounded-lg bg-muted/60 px-2 py-1.5">
              <p className="text-xs text-muted-foreground">{platform.label}</p>
              <p className="text-sm font-medium">{platform.followers.toLocaleString()} followers</p>
              <p className="text-xs text-muted-foreground">
                {sum(platform, "plays").toLocaleString()} plays · {sum(platform, "likes").toLocaleString()} likes
              </p>
            </div>
          ))}
        </div>
        <Tabs defaultValue="plays">
          <TabsList>
            <TabsTrigger value="plays">7-day plays</TabsTrigger>
            <TabsTrigger value="likes">7-day likes</TabsTrigger>
          </TabsList>
          {(["plays", "likes"] as const).map((metric) => (
            <TabsContent key={metric} value={metric}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Day</TableHead>
                    {stats.platforms.map((platform) => (
                      <TableHead key={platform.id}>{platform.label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dates.map((date) => (
                    <TableRow key={date}>
                      <TableCell>{date}</TableCell>
                      {stats.platforms.map((platform) => {
                        const day = platform.days.find((item) => item.date === date);
                        return <TableCell key={platform.id}>{day ? day[metric].toLocaleString() : "—"}</TableCell>;
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
