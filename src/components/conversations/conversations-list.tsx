"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  ExternalLink,
  MessageCircle,
  Calendar,
  StickyNote,
  User,
  Sparkles,
  Linkedin,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CONV_STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bgColor: string; dot: string }
> = {
  active: {
    label: "Active",
    color: "text-emerald-300",
    bgColor: "bg-emerald-500/15",
    dot: "bg-emerald-400",
  },
  waiting_reply: {
    label: "En attente",
    color: "text-amber-300",
    bgColor: "bg-amber-500/15",
    dot: "bg-amber-400",
  },
  to_followup: {
    label: "A relancer",
    color: "text-orange-300",
    bgColor: "bg-orange-500/15",
    dot: "bg-orange-400",
  },
  meeting_proposed: {
    label: "RDV propose",
    color: "text-blue-300",
    bgColor: "bg-blue-500/15",
    dot: "bg-blue-400",
  },
  meeting_booked: {
    label: "RDV booke",
    color: "text-emerald-300",
    bgColor: "bg-emerald-500/15",
    dot: "bg-emerald-400",
  },
  closed: {
    label: "Fermee",
    color: "text-slate-400",
    bgColor: "bg-slate-500/15",
    dot: "bg-slate-400",
  },
  lost: {
    label: "Perdue",
    color: "text-red-300",
    bgColor: "bg-red-500/15",
    dot: "bg-red-400",
  },
};

function getScoreBadgeClasses(score: number | null): string {
  if (score === null) return "bg-slate-800 text-slate-400 border border-slate-700";
  if (score >= 80)
    return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30";
  if (score >= 60)
    return "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30";
  return "bg-red-500/15 text-red-400 border border-red-500/30";
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

interface ConversationProspect {
  id: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  job_title: string | null;
  ai_score: number | null;
  linkedin_url: string;
}

interface ConversationItem {
  id: string;
  prospect_id: string;
  status: string;
  followup_count: number;
  max_followups: number;
  next_action_at: string | null;
  meeting_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  prospect: ConversationProspect | null;
}

interface ConversationsListProps {
  conversations: ConversationItem[];
}

type FilterKey = "all" | "active" | "to_followup" | "waiting_reply";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "active", label: "Actives" },
  { key: "to_followup", label: "A relancer" },
  { key: "waiting_reply", label: "En attente" },
];

export function ConversationsList({ conversations }: ConversationsListProps) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const filteredConversations = useMemo(() => {
    if (filter === "all") return conversations;
    return conversations.filter((c) => c.status === filter);
  }, [conversations, filter]);

  return (
    <div className="space-y-4">
      {/* Filter buttons - pill style */}
      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map(({ key, label }) => {
          const count =
            key !== "all"
              ? conversations.filter((c) => c.status === key).length
              : conversations.length;
          const isActive = filter === key;

          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`
                inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
                transition-all duration-200 border
                ${
                  isActive
                    ? "bg-primary/15 text-primary border-primary/40 shadow-[0_0_12px_rgba(139,92,246,0.2)]"
                    : "bg-card/80 text-muted-foreground border-border/50 hover:border-primary/30 hover:text-foreground"
                }
              `}
            >
              {label}
              {key !== "all" && (
                <span
                  className={`
                    inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full text-xs font-semibold
                    ${
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground/70"
                    }
                  `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Conversations list */}
      {filteredConversations.length === 0 ? (
        <Card className="bg-card border-border/15 backdrop-blur-sm">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="relative mb-5">
              <div className="absolute inset-0 bg-violet-500/20 rounded-full blur-xl" />
              <div className="relative rounded-full bg-violet-500/10 border border-violet-500/20 p-4">
                <MessageCircle className="size-8 text-violet-400" />
              </div>
            </div>
            <p className="text-lg font-semibold bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
              Aucune conversation trouvee
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1.5">
              Les conversations apparaitront ici une fois les echanges inities
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredConversations.map((conversation) => {
            const statusConfig = CONV_STATUS_CONFIG[conversation.status] ?? {
              label: conversation.status,
              color: "text-slate-400",
              bgColor: "bg-slate-500/15",
              dot: "bg-slate-400",
            };
            const followupPercent =
              conversation.max_followups > 0
                ? Math.round(
                    (conversation.followup_count /
                      conversation.max_followups) *
                      100
                  )
                : 0;

            return (
              <Card
                key={conversation.id}
                className="bg-card border-border/15 backdrop-blur-sm hover:border-primary/25 transition-all duration-200"
              >
                <CardContent className="space-y-3">
                  {/* Header row: prospect info + status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Avatar initials */}
                      <div className="shrink-0 size-10 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/10">
                        {conversation.prospect ? (
                          <span className="text-sm font-bold text-white">
                            {getInitials(
                              conversation.prospect.first_name,
                              conversation.prospect.last_name
                            )}
                          </span>
                        ) : (
                          <User className="size-4 text-violet-200" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {conversation.prospect ? (
                            <Link
                              href={`/prospects/${conversation.prospect.id}`}
                              className="font-semibold text-foreground hover:text-violet-300 transition-colors"
                            >
                              {conversation.prospect.first_name}{" "}
                              {conversation.prospect.last_name}
                            </Link>
                          ) : (
                            <span className="font-semibold text-muted-foreground/70">
                              Prospect inconnu
                            </span>
                          )}
                          {conversation.prospect?.company_name && (
                            <span className="text-sm text-muted-foreground">
                              {conversation.prospect.company_name}
                            </span>
                          )}
                          {conversation.prospect?.ai_score !== null &&
                            conversation.prospect?.ai_score !== undefined && (
                              <Badge
                                variant="secondary"
                                className={`text-xs font-mono ${getScoreBadgeClasses(conversation.prospect.ai_score)}`}
                              >
                                <Sparkles className="size-3 mr-1" />
                                {conversation.prospect.ai_score}
                              </Badge>
                            )}
                        </div>
                        {conversation.prospect?.job_title && (
                          <p className="text-xs text-muted-foreground/70 mt-0.5">
                            {conversation.prospect.job_title}
                          </p>
                        )}
                      </div>
                    </div>
                    {/* Status badge with dot indicator */}
                    <Badge
                      variant="secondary"
                      className={`${statusConfig.bgColor} ${statusConfig.color} border border-current/10 shrink-0 gap-1.5`}
                    >
                      <span
                        className={`size-2 rounded-full ${statusConfig.dot} animate-pulse`}
                      />
                      {statusConfig.label}
                    </Badge>
                  </div>

                  {/* Details row */}
                  <div className="flex items-center gap-4 flex-wrap text-sm pl-[52px]">
                    {/* Followup counter with gradient progress bar */}
                    <div className="flex items-center gap-2.5">
                      <span className="text-muted-foreground">
                        Relance {conversation.followup_count}/
                        {conversation.max_followups}
                      </span>
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-violet-500 to-purple-500"
                          style={{
                            width: `${Math.min(followupPercent, 100)}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Next action date with calendar icon and subtle bg */}
                    {conversation.next_action_at && (
                      <div className="flex items-center gap-1.5 bg-muted border border-border/50 rounded-md px-2 py-1">
                        <Calendar className="size-3.5 text-violet-400" />
                        <span className="text-foreground/80 text-xs">
                          {format(
                            new Date(conversation.next_action_at),
                            "dd/MM/yyyy"
                          )}
                        </span>
                      </div>
                    )}

                    {/* LinkedIn link - small pill button */}
                    {conversation.prospect?.linkedin_url && (
                      <a
                        href={conversation.prospect.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#0a66c2]/15 text-[#60a5fa] border border-[#0a66c2]/30 rounded-full px-2.5 py-1 text-xs font-medium hover:bg-[#0a66c2]/25 transition-colors"
                      >
                        <Linkedin className="size-3" />
                        LinkedIn
                      </a>
                    )}
                  </div>

                  {/* Notes preview */}
                  {conversation.notes && (
                    <div className="flex items-start gap-2 text-sm pl-[52px]">
                      <div className="shrink-0 mt-0.5 rounded bg-muted p-1">
                        <StickyNote className="size-3 text-muted-foreground/70" />
                      </div>
                      <p className="text-muted-foreground/70 line-clamp-1">
                        {conversation.notes.length > 120
                          ? `${conversation.notes.slice(0, 120)}...`
                          : conversation.notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
