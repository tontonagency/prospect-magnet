"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PROSPECT_STATUS_CONFIG } from "@/lib/constants";
import type { ProspectStatus } from "@/lib/types";

interface RecentProspect {
  id: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  status: string;
  updated_at: string;
}

interface RecentActivityProps {
  prospects: RecentProspect[];
}

const AVATAR_COLORS = [
  "from-violet-500 to-violet-600",
  "from-emerald-500 to-emerald-600",
  "from-blue-500 to-blue-600",
  "from-amber-500 to-amber-600",
  "from-pink-500 to-pink-600",
  "from-cyan-500 to-cyan-600",
  "from-rose-500 to-rose-600",
  "from-indigo-500 to-indigo-600",
];

const STATUS_ACCENT: Record<string, string> = {
  imported: "bg-slate-500",
  analyzed: "bg-blue-500",
  qualified: "bg-emerald-500",
  disqualified: "bg-red-500",
  connection_sent: "bg-amber-500",
  connected: "bg-violet-500",
  message_sent: "bg-orange-500",
  in_conversation: "bg-pink-500",
  meeting_booked: "bg-green-500",
  lost: "bg-gray-500",
};

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function RecentActivity({ prospects }: RecentActivityProps) {
  return (
    <Card className="border border-border/10 bg-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-foreground">
            Activite recente
          </CardTitle>
          <span className="text-xs text-muted-foreground/60 font-medium">
            {prospects.length} derniers
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {prospects.length === 0 ? (
          <p className="text-sm text-muted-foreground/60 text-center py-10">
            Aucune activite recente
          </p>
        ) : (
          <div className="space-y-1">
            {prospects.map((prospect) => {
              const statusConfig =
                PROSPECT_STATUS_CONFIG[prospect.status as ProspectStatus];
              const fullName = `${prospect.first_name} ${prospect.last_name}`;
              const avatarGradient = getAvatarColor(fullName);
              const accentColor =
                STATUS_ACCENT[prospect.status] ?? "bg-gray-500";

              return (
                <div
                  key={prospect.id}
                  className="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-200 hover:bg-accent/50"
                >
                  {/* Left status accent */}
                  <div
                    className={`absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-full ${accentColor} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
                  />

                  {/* Avatar */}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient} text-xs font-bold text-white ring-1 ring-border/30`}
                  >
                    {getInitials(prospect.first_name, prospect.last_name)}
                  </div>

                  {/* Name & Company */}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/prospects/${prospect.id}`}
                      className="text-sm font-medium text-foreground/90 hover:text-foreground truncate block transition-colors"
                    >
                      {fullName}
                    </Link>
                    {prospect.company_name && (
                      <p className="text-xs text-muted-foreground/50 truncate">
                        {prospect.company_name}
                      </p>
                    )}
                  </div>

                  {/* Status Badge & Time */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {statusConfig && (
                      <Badge
                        variant="secondary"
                        className={`${statusConfig.bgColor} ${statusConfig.color} border-0 text-[10px] font-semibold px-2 py-0.5`}
                      >
                        {statusConfig.label}
                      </Badge>
                    )}
                    <span className="text-[11px] text-muted-foreground/40 whitespace-nowrap tabular-nums">
                      {formatDistanceToNow(new Date(prospect.updated_at), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
