"use client";

import { useState, useCallback } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";
import { toast } from "sonner";
import { Building2, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { PIPELINE_STATUSES, PROSPECT_STATUS_CONFIG } from "@/lib/constants";
import type { ProspectStatus } from "@/lib/types";

interface KanbanProspect {
  id: string;
  first_name: string;
  last_name: string;
  company_name: string | null;
  job_title: string | null;
  ai_score: number | null;
  status: string;
  last_activity_at: string | null;
  updated_at: string;
}

interface KanbanBoardProps {
  prospects: KanbanProspect[];
}

function getScoreDotColor(score: number | null): string {
  if (score === null) return "bg-zinc-600 ring-zinc-600/30";
  if (score >= 80)
    return "bg-emerald-400 ring-emerald-400/30 shadow-[0_0_6px_rgba(52,211,153,0.4)]";
  if (score >= 60)
    return "bg-amber-400 ring-amber-400/30 shadow-[0_0_6px_rgba(251,191,36,0.4)]";
  return "bg-red-400 ring-red-400/30 shadow-[0_0_6px_rgba(248,113,113,0.4)]";
}

function getColumnGradient(status: ProspectStatus): string {
  const gradients: Record<string, string> = {
    imported:
      "bg-gradient-to-r from-slate-500/15 to-slate-500/5 border-slate-500/20",
    analyzed:
      "bg-gradient-to-r from-blue-500/15 to-blue-500/5 border-blue-500/20",
    qualified:
      "bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 border-emerald-500/20",
    disqualified:
      "bg-gradient-to-r from-red-500/15 to-red-500/5 border-red-500/20",
    connection_sent:
      "bg-gradient-to-r from-amber-500/15 to-amber-500/5 border-amber-500/20",
    connected:
      "bg-gradient-to-r from-violet-500/15 to-violet-500/5 border-violet-500/20",
    message_sent:
      "bg-gradient-to-r from-orange-500/15 to-orange-500/5 border-orange-500/20",
    in_conversation:
      "bg-gradient-to-r from-pink-500/15 to-pink-500/5 border-pink-500/20",
    meeting_booked:
      "bg-gradient-to-r from-green-500/15 to-green-500/5 border-green-500/20",
    lost: "bg-gradient-to-r from-gray-500/15 to-gray-500/5 border-gray-500/20",
  };
  return gradients[status] ?? "bg-white/5 border-white/10";
}

function getColumnBg(status: ProspectStatus): string {
  const bgs: Record<string, string> = {
    imported: "bg-slate-500/[0.03]",
    analyzed: "bg-blue-500/[0.03]",
    qualified: "bg-emerald-500/[0.03]",
    disqualified: "bg-red-500/[0.03]",
    connection_sent: "bg-amber-500/[0.03]",
    connected: "bg-violet-500/[0.03]",
    message_sent: "bg-orange-500/[0.03]",
    in_conversation: "bg-pink-500/[0.03]",
    meeting_booked: "bg-green-500/[0.03]",
    lost: "bg-gray-500/[0.03]",
  };
  return bgs[status] ?? "bg-white/[0.02]";
}

function getStatusTextColor(status: ProspectStatus): string {
  const colors: Record<string, string> = {
    imported: "text-slate-400",
    analyzed: "text-blue-400",
    qualified: "text-emerald-400",
    disqualified: "text-red-400",
    connection_sent: "text-amber-400",
    connected: "text-violet-400",
    message_sent: "text-orange-400",
    in_conversation: "text-pink-400",
    meeting_booked: "text-green-400",
    lost: "text-gray-400",
  };
  return colors[status] ?? "text-zinc-400";
}

export function KanbanBoard({
  prospects: initialProspects,
}: KanbanBoardProps) {
  const [prospects, setProspects] =
    useState<KanbanProspect[]>(initialProspects);

  const getColumnProspects = useCallback(
    (status: ProspectStatus) =>
      prospects.filter((p) => p.status === status),
    [prospects]
  );

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, draggableId } = result;

      if (!destination) return;
      if (
        destination.droppableId === source.droppableId &&
        destination.index === source.index
      ) {
        return;
      }

      const newStatus = destination.droppableId as ProspectStatus;
      const prospectId = draggableId;

      const prospect = prospects.find((p) => p.id === prospectId);
      if (!prospect) return;

      const previousStatus = prospect.status;

      // Optimistic update
      setProspects((prev) =>
        prev.map((p) =>
          p.id === prospectId ? { ...p, status: newStatus } : p
        )
      );

      try {
        const supabase = createClient();
        const { error } = await supabase
          .from("prospects")
          .update({ status: newStatus })
          .eq("id", prospectId);

        if (error) throw error;

        const statusConfig = PROSPECT_STATUS_CONFIG[newStatus];
        toast.success(
          `${prospect.first_name} ${prospect.last_name} deplace vers "${statusConfig.label}"`
        );
      } catch {
        // Revert on failure
        setProspects((prev) =>
          prev.map((p) =>
            p.id === prospectId ? { ...p, status: previousStatus } : p
          )
        );
        toast.error("Erreur lors du deplacement du prospect");
      }
    },
    [prospects]
  );

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3" style={{ minWidth: "fit-content" }}>
          {PIPELINE_STATUSES.map((status) => {
            const config = PROSPECT_STATUS_CONFIG[status];
            const columnProspects = getColumnProspects(status);

            return (
              <div
                key={status}
                className={`min-w-[260px] rounded-xl border border-border/15 ${getColumnBg(status)} p-2 flex flex-col`}
              >
                {/* Column header */}
                <div
                  className={`flex items-center justify-between mb-3 px-3 py-2 rounded-lg border ${getColumnGradient(status)}`}
                >
                  <span
                    className={`text-sm font-semibold ${getStatusTextColor(status)}`}
                  >
                    {config.label}
                  </span>
                  <Badge
                    variant="secondary"
                    className="bg-accent/50 text-muted-foreground text-xs h-5 min-w-[20px] justify-center border-0"
                  >
                    {columnProspects.length}
                  </Badge>
                </div>

                {/* Droppable area */}
                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-[100px] space-y-2 rounded-lg p-1 transition-colors ${
                        snapshot.isDraggingOver
                          ? "bg-violet-500/[0.06] ring-1 ring-violet-500/20"
                          : ""
                      }`}
                    >
                      {columnProspects.map((prospect, index) => (
                        <Draggable
                          key={prospect.id}
                          draggableId={prospect.id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`kanban-card rounded-lg p-3 cursor-grab active:cursor-grabbing border transition-all ${
                                snapshot.isDragging
                                  ? "bg-card border-violet-500/40 shadow-xl shadow-violet-500/10 ring-1 ring-violet-500/30"
                                  : "bg-card/90 border-border/15 hover:border-border/30 hover:bg-card hover:shadow-lg hover:shadow-black/10"
                              }`}
                            >
                              {/* Name + Score dot */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-500/10 ring-1 ring-violet-500/20">
                                    <span className="text-[10px] font-bold text-violet-400">
                                      {prospect.first_name[0]}
                                      {prospect.last_name[0]}
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-foreground leading-tight truncate">
                                    {prospect.first_name} {prospect.last_name}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {prospect.ai_score !== null && (
                                    <span className="text-[10px] font-mono font-bold text-muted-foreground/70">
                                      {prospect.ai_score}
                                    </span>
                                  )}
                                  <div
                                    className={`size-2.5 rounded-full ring-2 ${getScoreDotColor(prospect.ai_score)}`}
                                    title={
                                      prospect.ai_score !== null
                                        ? `Score: ${prospect.ai_score}`
                                        : "Non evalue"
                                    }
                                  />
                                </div>
                              </div>

                              {/* Company */}
                              {prospect.company_name && (
                                <div className="flex items-center gap-1.5 mt-2">
                                  <Building2 className="size-3 shrink-0 text-muted-foreground/50" />
                                  <p className="text-xs text-muted-foreground truncate">
                                    {prospect.company_name}
                                  </p>
                                </div>
                              )}

                              {/* Job title */}
                              {prospect.job_title && (
                                <div className="flex items-center gap-1.5 mt-1">
                                  <Briefcase className="size-3 shrink-0 text-muted-foreground/50" />
                                  <p className="text-xs text-muted-foreground/70 truncate">
                                    {prospect.job_title}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </div>
    </DragDropContext>
  );
}
