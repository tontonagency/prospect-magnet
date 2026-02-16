"use client";

import { Users, UserCheck, MessageSquare, CalendarCheck, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/types";

interface DashboardStatsProps {
  stats: DashboardStats;
}

const statCards = [
  {
    key: "total_prospects" as const,
    label: "Total Prospects",
    icon: Users,
    format: (v: number) => v.toLocaleString(),
    trend: "+12%",
    iconGradient: "from-violet-500/20 to-violet-600/20",
    iconColor: "text-violet-400",
    borderColor: "border-l-violet-500",
    trendColor: "text-violet-400",
  },
  {
    key: "qualified" as const,
    label: "Qualifies",
    icon: UserCheck,
    format: (v: number) => v.toLocaleString(),
    trend: "+8%",
    iconGradient: "from-emerald-500/20 to-emerald-600/20",
    iconColor: "text-emerald-400",
    borderColor: "border-l-emerald-500",
    trendColor: "text-emerald-400",
  },
  {
    key: "response_rate" as const,
    label: "Taux de reponse",
    icon: MessageSquare,
    format: (v: number) => `${v}%`,
    trend: "+5%",
    iconGradient: "from-blue-500/20 to-blue-600/20",
    iconColor: "text-blue-400",
    borderColor: "border-l-blue-500",
    trendColor: "text-blue-400",
  },
  {
    key: "meetings_booked" as const,
    label: "RDV bookes",
    icon: CalendarCheck,
    format: (v: number) => v.toLocaleString(),
    trend: "+18%",
    iconGradient: "from-amber-500/20 to-amber-600/20",
    iconColor: "text-amber-400",
    borderColor: "border-l-amber-500",
    trendColor: "text-amber-400",
  },
];

export function DashboardStatsCards({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map(
        ({
          key,
          label,
          icon: Icon,
          format,
          trend,
          iconGradient,
          iconColor,
          borderColor,
          trendColor,
        }) => (
          <Card
            key={key}
            className={`stat-card group relative overflow-hidden border-l-4 ${borderColor} border border-border/10 bg-card hover:bg-accent/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-500/5`}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
                    {label}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight text-foreground">
                      {format(stats[key])}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-semibold ${trendColor}`}
                    >
                      <TrendingUp className="h-3 w-3" />
                      {trend}
                    </span>
                  </div>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${iconGradient} ring-1 ring-border/20`}
                >
                  <Icon className={`h-5 w-5 ${iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
