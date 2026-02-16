"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PROSPECT_STATUS_CONFIG } from "@/lib/constants";

const FUNNEL_STAGES = [
  "imported",
  "analyzed",
  "qualified",
  "connection_sent",
  "connected",
  "message_sent",
  "in_conversation",
  "meeting_booked",
] as const;

const STAGE_GRADIENTS: Record<string, string> = {
  imported:
    "from-slate-500/80 to-slate-400/60",
  analyzed:
    "from-blue-500/80 to-blue-400/60",
  qualified:
    "from-emerald-500/80 to-emerald-400/60",
  connection_sent:
    "from-amber-500/80 to-amber-400/60",
  connected:
    "from-violet-500/80 to-violet-400/60",
  message_sent:
    "from-orange-500/80 to-orange-400/60",
  in_conversation:
    "from-pink-500/80 to-pink-400/60",
  meeting_booked:
    "from-green-500/80 to-green-400/60",
};

const STAGE_BG: Record<string, string> = {
  imported: "bg-slate-500/10",
  analyzed: "bg-blue-500/10",
  qualified: "bg-emerald-500/10",
  connection_sent: "bg-amber-500/10",
  connected: "bg-violet-500/10",
  message_sent: "bg-orange-500/10",
  in_conversation: "bg-pink-500/10",
  meeting_booked: "bg-green-500/10",
};

interface PipelineFunnelProps {
  counts: Record<string, number>;
}

export function PipelineFunnel({ counts }: PipelineFunnelProps) {
  const maxCount = Math.max(
    ...FUNNEL_STAGES.map((stage) => counts[stage] ?? 0),
    1
  );
  const totalCount = FUNNEL_STAGES.reduce(
    (sum, stage) => sum + (counts[stage] ?? 0),
    0
  );

  return (
    <Card className="border border-border/10 bg-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Pipeline
          </CardTitle>
          <span className="text-xs text-muted-foreground/60 font-medium">
            {totalCount.toLocaleString()} total
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-2">
        {FUNNEL_STAGES.map((stage) => {
          const config = PROSPECT_STATUS_CONFIG[stage];
          const count = counts[stage] ?? 0;
          const widthPercent = (count / maxCount) * 100;
          const sharePercent =
            totalCount > 0 ? ((count / totalCount) * 100).toFixed(1) : "0.0";

          return (
            <div
              key={stage}
              className="group rounded-lg px-3 py-2 transition-colors duration-200 hover:bg-accent/50"
            >
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className={`font-medium ${config.color}`}>
                  {config.label}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground/50 font-medium">
                    {sharePercent}%
                  </span>
                  <span className="font-semibold text-foreground/90 tabular-nums min-w-[2ch] text-right">
                    {count}
                  </span>
                </div>
              </div>
              <div
                className={`h-2.5 w-full rounded-full ${STAGE_BG[stage]} overflow-hidden`}
              >
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${STAGE_GRADIENTS[stage]} transition-all duration-700 ease-out`}
                  style={{
                    width: `${widthPercent}%`,
                    minWidth: count > 0 ? "8px" : "0px",
                  }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
