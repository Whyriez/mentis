import type { ReactNode } from "react";
import { Localized } from "@/components/ui/localized";
import { Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TrendDataPoint } from "../types";

function TrendChart({ title, icon, points, maximum, unit, tone }: {
  title: ReactNode;
  icon: ReactNode;
  points: { date: string; value: number }[];
  maximum: number;
  unit: string;
  tone: string;
}) {
  return (
    <Card>
      <CardHeader className="border-b border-border">
        <CardTitle className="flex items-center gap-2 text-base">{icon}{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-4 sm:pt-5">
        <ol className="flex gap-2 sm:gap-3">
          {points.map(({ date, value }, index) => (
            <li key={index} className="flex min-w-0 flex-1 flex-col items-center gap-2 text-xs">
              <span className="font-semibold tabular-nums">{value}{unit}</span>
              <div className="relative h-28 w-full max-w-10 overflow-hidden rounded-md bg-muted" aria-hidden="true">
                <div className={`absolute inset-x-0 bottom-0 rounded-t-md ${tone}`} style={{ height: `${Math.max(0, Math.min(100, value / maximum * 100))}%` }} />
              </div>
              <span className="truncate text-muted-foreground">{date}</span>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

export function TrendCharts({ trends }: { trends: TrendDataPoint[] }) {
  if (!trends.length) return null;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <TrendChart
        title={<Localized id="Akurasi latihan" en="Practice accuracy" />}
        icon={<TrendingUp className="size-4 text-primary" aria-hidden="true" />}
        points={trends.map(({ date, accuracy }) => ({ date, value: accuracy }))}
        maximum={100}
        unit="%"
        tone="bg-primary"
      />
      <TrendChart
        title={<Localized id="Perkiraan waktu menjawab" en="Estimated response time" />}
        icon={<Clock className="size-4 text-info" aria-hidden="true" />}
        points={trends.map(({ date, avgTimeSec }) => ({ date, value: avgTimeSec }))}
        maximum={Math.max(8, ...trends.map(({ avgTimeSec }) => avgTimeSec))}
        unit="s"
        tone="bg-info"
      />
    </div>
  );
}
