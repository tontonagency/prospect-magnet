"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Check,
  Pencil,
  Send,
  MessageSquare,
  Inbox,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const MESSAGE_TYPE_CONFIG: Record<
  string,
  { label: string; color: string; bgColor: string; border: string }
> = {
  connection_note: {
    label: "Note connexion",
    color: "text-violet-300",
    bgColor: "bg-violet-500/15",
    border: "border-l-violet-500",
  },
  intro: {
    label: "Intro",
    color: "text-blue-300",
    bgColor: "bg-blue-500/15",
    border: "border-l-blue-500",
  },
  followup_1: {
    label: "Relance 1",
    color: "text-amber-300",
    bgColor: "bg-amber-500/15",
    border: "border-l-amber-500",
  },
  followup_2: {
    label: "Relance 2",
    color: "text-orange-300",
    bgColor: "bg-orange-500/15",
    border: "border-l-orange-500",
  },
  followup_3: {
    label: "Relance 3",
    color: "text-red-300",
    bgColor: "bg-red-500/15",
    border: "border-l-red-500",
  },
  reply: {
    label: "Reponse",
    color: "text-emerald-300",
    bgColor: "bg-emerald-500/15",
    border: "border-l-emerald-500",
  },
  custom: {
    label: "Custom",
    color: "text-slate-300",
    bgColor: "bg-slate-500/15",
    border: "border-l-slate-500",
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

interface DraftMessage {
  id: string;
  prospect_id: string;
  message_type: string;
  content: string;
  direction: string;
  status: string;
  created_at: string;
  prospect: {
    id: string;
    first_name: string;
    last_name: string;
    company_name: string | null;
    job_title: string | null;
    ai_score: number | null;
    linkedin_url: string;
  } | null;
}

interface SentMessage {
  id: string;
  prospect_id: string;
  message_type: string;
  content: string;
  status: string;
  sent_at: string | null;
  created_at: string;
  prospect: {
    id: string;
    first_name: string;
    last_name: string;
    company_name: string | null;
    job_title: string | null;
  } | null;
}

interface MessagesQueueProps {
  draftMessages: DraftMessage[];
  sentMessages: SentMessage[];
}

export function MessagesQueue({
  draftMessages: initialDrafts,
  sentMessages: initialSent,
}: MessagesQueueProps) {
  const [drafts, setDrafts] = useState<DraftMessage[]>(initialDrafts);
  const [sent] = useState<SentMessage[]>(initialSent);
  const [editingMessage, setEditingMessage] = useState<DraftMessage | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isApproving, setIsApproving] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleApprove(messageId: string) {
    setIsApproving(messageId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("messages")
        .update({ status: "approved" })
        .eq("id", messageId);

      if (error) throw error;

      setDrafts((prev) => prev.filter((m) => m.id !== messageId));
      toast.success("Message approuve avec succes");
    } catch {
      toast.error("Erreur lors de l'approbation du message");
    } finally {
      setIsApproving(null);
    }
  }

  function openEditDialog(message: DraftMessage) {
    setEditingMessage(message);
    setEditContent(message.content);
  }

  async function handleEditSave() {
    if (!editingMessage) return;
    setIsSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("messages")
        .update({ content: editContent })
        .eq("id", editingMessage.id);

      if (error) throw error;

      setDrafts((prev) =>
        prev.map((m) =>
          m.id === editingMessage.id ? { ...m, content: editContent } : m
        )
      );
      setEditingMessage(null);
      toast.success("Message modifie avec succes");
    } catch {
      toast.error("Erreur lors de la modification du message");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Tabs defaultValue="drafts">
        <TabsList className="bg-card border border-border/30 p-1 gap-1">
          <TabsTrigger
            value="drafts"
            className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:shadow-[0_0_12px_rgba(139,92,246,0.15)] text-muted-foreground transition-all duration-200"
          >
            <Inbox className="size-4" />
            A valider
            {drafts.length > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 h-5 min-w-[20px] justify-center text-xs bg-violet-500/25 text-violet-300 border border-violet-400/30 shadow-[0_0_8px_rgba(139,92,246,0.3)]"
              >
                {drafts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="sent"
            className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary data-[state=active]:shadow-[0_0_12px_rgba(139,92,246,0.15)] text-muted-foreground transition-all duration-200"
          >
            <Send className="size-4" />
            Envoyes
          </TabsTrigger>
        </TabsList>

        {/* Draft messages tab */}
        <TabsContent value="drafts">
          {drafts.length === 0 ? (
            <Card className="bg-card border-border/15 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="relative mb-5">
                  <div className="absolute inset-0 bg-violet-500/20 rounded-full blur-xl" />
                  <div className="relative rounded-full bg-violet-500/10 border border-violet-500/20 p-4">
                    <MessageSquare className="size-8 text-violet-400" />
                  </div>
                </div>
                <p className="text-lg font-semibold bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
                  Aucun message en attente de validation
                </p>
                <p className="text-sm text-muted-foreground/70 mt-1.5">
                  Les messages generes par l&apos;IA apparaitront ici
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {drafts.map((message) => {
                const typeConfig =
                  MESSAGE_TYPE_CONFIG[message.message_type] ??
                  MESSAGE_TYPE_CONFIG.custom;
                return (
                  <Card
                    key={message.id}
                    className={`bg-card border-border/15 backdrop-blur-sm border-l-[3px] ${typeConfig.border} hover:border-violet-500/25 transition-all duration-200`}
                  >
                    <CardContent className="space-y-3">
                      {/* Header: prospect info + type badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {/* Avatar initials */}
                          <div className="shrink-0 size-10 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/10">
                            {message.prospect ? (
                              <span className="text-sm font-bold text-white">
                                {getInitials(
                                  message.prospect.first_name,
                                  message.prospect.last_name
                                )}
                              </span>
                            ) : (
                              <User className="size-4 text-violet-200" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-foreground">
                                {message.prospect
                                  ? `${message.prospect.first_name} ${message.prospect.last_name}`
                                  : "Prospect inconnu"}
                              </span>
                              {message.prospect?.company_name && (
                                <span className="text-sm text-muted-foreground">
                                  {message.prospect.company_name}
                                </span>
                              )}
                              {message.prospect?.ai_score !== null &&
                                message.prospect?.ai_score !== undefined && (
                                  <Badge
                                    variant="secondary"
                                    className={`text-xs font-mono ${getScoreBadgeClasses(message.prospect.ai_score)}`}
                                  >
                                    <Sparkles className="size-3 mr-1" />
                                    {message.prospect.ai_score}
                                  </Badge>
                                )}
                            </div>
                            {message.prospect?.job_title && (
                              <p className="text-xs text-muted-foreground/70 mt-0.5">
                                {message.prospect.job_title}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant="secondary"
                          className={`${typeConfig.bgColor} ${typeConfig.color} border border-current/10 shrink-0`}
                        >
                          {typeConfig.label}
                        </Badge>
                      </div>

                      {/* Message content */}
                      <div className="rounded-lg bg-muted border border-border/20 p-4">
                        <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed text-foreground/80">
                          {message.content}
                        </pre>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 justify-end pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-border text-foreground/80 hover:bg-accent hover:text-foreground hover:border-violet-500/30 transition-all duration-200"
                          onClick={() => openEditDialog(message)}
                        >
                          <Pencil className="size-3.5 mr-1.5" />
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-lg shadow-emerald-500/20 transition-all duration-200"
                          onClick={() => handleApprove(message.id)}
                          disabled={isApproving === message.id}
                        >
                          <Check className="size-3.5 mr-1.5" />
                          {isApproving === message.id
                            ? "Approbation..."
                            : "Approuver"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Sent messages tab */}
        <TabsContent value="sent">
          {sent.length === 0 ? (
            <Card className="bg-card border-border/15 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="relative mb-5">
                  <div className="absolute inset-0 bg-violet-500/20 rounded-full blur-xl" />
                  <div className="relative rounded-full bg-violet-500/10 border border-violet-500/20 p-4">
                    <Send className="size-8 text-violet-400" />
                  </div>
                </div>
                <p className="text-lg font-semibold bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
                  Aucun message envoye
                </p>
                <p className="text-sm text-muted-foreground/70 mt-1.5">
                  Les messages envoyes apparaitront ici
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {sent.map((message) => {
                const typeConfig =
                  MESSAGE_TYPE_CONFIG[message.message_type] ??
                  MESSAGE_TYPE_CONFIG.custom;
                return (
                  <Card
                    key={message.id}
                    className={`bg-card border-border/15 backdrop-blur-sm border-l-[3px] ${typeConfig.border} hover:border-violet-500/25 transition-all duration-200`}
                  >
                    <CardContent>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {/* Avatar initials */}
                          <div className="shrink-0 size-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center">
                            {message.prospect ? (
                              <span className="text-sm font-bold text-foreground/80">
                                {getInitials(
                                  message.prospect.first_name,
                                  message.prospect.last_name
                                )}
                              </span>
                            ) : (
                              <User className="size-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-foreground">
                                {message.prospect
                                  ? `${message.prospect.first_name} ${message.prospect.last_name}`
                                  : "Prospect inconnu"}
                              </span>
                              {message.prospect?.company_name && (
                                <span className="text-sm text-muted-foreground">
                                  {message.prospect.company_name}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant="secondary"
                                className={`${typeConfig.bgColor} ${typeConfig.color} border border-current/10`}
                              >
                                {typeConfig.label}
                              </Badge>
                              {message.sent_at && (
                                <span className="text-xs text-muted-foreground/70">
                                  Envoye le{" "}
                                  {format(
                                    new Date(message.sent_at),
                                    "dd/MM/yyyy HH:mm"
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2 pl-[52px]">
                        {message.content.length > 100
                          ? `${message.content.slice(0, 100)}...`
                          : message.content}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit dialog */}
      <Dialog
        open={editingMessage !== null}
        onOpenChange={(open) => {
          if (!open) setEditingMessage(null);
        }}
      >
        <DialogContent className="sm:max-w-lg bg-card border-border/30">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Modifier le message
            </DialogTitle>
          </DialogHeader>
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={8}
            className="resize-y bg-muted border-border/30 text-foreground/90 placeholder:text-muted-foreground/50 focus:border-violet-500/40 focus:ring-violet-500/20"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingMessage(null)}
              disabled={isSaving}
              className="border-border text-foreground/80 hover:bg-accent"
            >
              Annuler
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={isSaving}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/20"
            >
              {isSaving ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
