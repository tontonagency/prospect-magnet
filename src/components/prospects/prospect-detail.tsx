"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import {
  ArrowLeft,
  ExternalLink,
  Building2,
  MapPin,
  Mail,
  Phone,
  Send,
  User,
  Briefcase,
  Calendar,
  Clock,
  MessageSquare,
  Target,
  Lightbulb,
  Save,
  Zap,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

import type { Prospect, Message, Conversation } from "@/lib/types";
import { PROSPECT_STATUS_CONFIG } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getScoreColor(score: number | null): string {
  if (score === null) return "text-gray-400";
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  return "text-red-400";
}

function getScoreRingColor(score: number | null): string {
  if (score === null) return "stroke-muted-foreground/40";
  if (score >= 80) return "stroke-emerald-500";
  if (score >= 60) return "stroke-amber-500";
  return "stroke-red-500";
}

function getScoreTrackColor(score: number | null): string {
  if (score === null) return "stroke-muted-foreground/15";
  if (score >= 80) return "stroke-emerald-500/15";
  if (score >= 60) return "stroke-amber-500/15";
  return "stroke-red-500/15";
}

function getScoreGlow(score: number | null): string {
  if (score === null) return "";
  if (score >= 80) return "drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]";
  if (score >= 60) return "drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]";
  return "drop-shadow-[0_0_8px_rgba(248,113,113,0.3)]";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  return format(new Date(dateStr), "dd MMM yyyy", { locale: fr });
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "-";
  return format(new Date(dateStr), "dd MMM yyyy HH:mm", { locale: fr });
}

// ---------------------------------------------------------------------------
// Score Circle component
// ---------------------------------------------------------------------------

function ScoreCircle({ score }: { score: number | null }) {
  const size = 80;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = score !== null ? (score / 100) * circumference : 0;
  const offset = circumference - progress;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        className={`-rotate-90 ${getScoreGlow(score)}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={getScoreTrackColor(score)}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${getScoreRingColor(score)} transition-all duration-700 ease-out`}
        />
      </svg>
      <span
        className={`absolute text-2xl font-bold ${getScoreColor(score)}`}
      >
        {score ?? "-"}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Message type & direction labels
// ---------------------------------------------------------------------------

const MESSAGE_TYPE_LABELS: Record<string, string> = {
  connection_note: "Note de connexion",
  intro: "Introduction",
  followup_1: "Relance 1",
  followup_2: "Relance 2",
  followup_3: "Relance 3",
  reply: "Reponse",
  custom: "Personnalise",
};

const MESSAGE_STATUS_LABELS: Record<string, { label: string; className: string }> = {
  draft: { label: "Brouillon", className: "bg-gray-500/10 text-gray-400 border-0" },
  approved: { label: "Approuve", className: "bg-blue-500/10 text-blue-400 border-0" },
  sent: { label: "Envoye", className: "bg-emerald-500/10 text-emerald-400 border-0" },
  replied: { label: "Repondu", className: "bg-violet-500/10 text-violet-400 border-0" },
};

const CONVERSATION_STATUS_LABELS: Record<string, string> = {
  active: "Active",
  waiting_reply: "En attente de reponse",
  to_followup: "A relancer",
  meeting_proposed: "RDV propose",
  meeting_booked: "RDV confirme",
  closed: "Ferme",
  lost: "Perdu",
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ProspectDetailProps {
  prospect: Prospect;
  messages: Message[];
  conversation: Conversation | null;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ProspectDetail({
  prospect,
  messages,
  conversation,
}: ProspectDetailProps) {
  const [notes, setNotes] = useState(prospect.notes ?? "");
  const [savingNotes, setSavingNotes] = useState(false);

  const statusConfig = PROSPECT_STATUS_CONFIG[prospect.status];
  const fullName = `${prospect.first_name} ${prospect.last_name}`;

  // ---- Save notes handler ----
  async function handleSaveNotes() {
    setSavingNotes(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("prospects")
        .update({ notes })
        .eq("id", prospect.id);

      if (error) throw error;
      toast.success("Notes enregistrees");
    } catch {
      toast.error("Erreur lors de la sauvegarde des notes");
    } finally {
      setSavingNotes(false);
    }
  }

  // ---- Conversation messages (for the thread) ----
  const conversationMessages = messages.filter(
    (m) => m.direction === "inbound" || m.direction === "outbound"
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ------------------------------------------------------------------ */}
      {/* Back link                                                           */}
      {/* ------------------------------------------------------------------ */}
      <Link
        href="/prospects"
        className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-violet-400 transition-colors duration-200"
      >
        <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
        <span className="font-medium">Retour aux prospects</span>
      </Link>

      {/* ------------------------------------------------------------------ */}
      {/* Header                                                              */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-5">
          {/* Score circle */}
          <div className="shrink-0 hidden sm:block">
            <ScoreCircle score={prospect.ai_score} />
          </div>

          <div className="space-y-2.5">
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground to-violet-400 bg-clip-text text-transparent">
              {fullName}
            </h1>

            {prospect.headline && (
              <p className="text-muted-foreground/80 text-sm max-w-lg">{prospect.headline}</p>
            )}

            {(prospect.job_title || prospect.company_name) && (
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <div className="flex size-6 items-center justify-center rounded-md bg-violet-500/10">
                  <Briefcase className="size-3.5 text-violet-400" />
                </div>
                <span>
                  {prospect.job_title}
                  {prospect.job_title && prospect.company_name && " @ "}
                  {prospect.company_name && (
                    <span className="font-semibold text-foreground/90">{prospect.company_name}</span>
                  )}
                </span>
              </p>
            )}

            {prospect.location && (
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <div className="flex size-6 items-center justify-center rounded-md bg-blue-500/10">
                  <MapPin className="size-3.5 text-blue-400" />
                </div>
                {prospect.location}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {/* Mobile score badge */}
              <div className="sm:hidden">
                <Badge
                  variant="secondary"
                  className={`${getScoreColor(prospect.ai_score)} bg-transparent border border-current/20 font-bold text-sm`}
                >
                  Score : {prospect.ai_score !== null ? prospect.ai_score : "N/A"}
                </Badge>
              </div>
              <Badge
                variant="secondary"
                className={`${statusConfig.bgColor} ${statusConfig.color} border-0`}
              >
                {statusConfig.label}
              </Badge>
            </div>
          </div>
        </div>

        {prospect.linkedin_url && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="border-violet-500/20 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-300 transition-all duration-200"
          >
            <a
              href={prospect.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="size-4" />
              Voir sur LinkedIn
            </a>
          </Button>
        )}
      </div>

      <Separator className="bg-border/40" />

      {/* ------------------------------------------------------------------ */}
      {/* Tabs                                                                */}
      {/* ------------------------------------------------------------------ */}
      <Tabs defaultValue="profil" className="space-y-6">
        <TabsList className="bg-card border border-border/60 p-1 h-auto gap-1">
          <TabsTrigger
            value="profil"
            className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
          >
            <User className="size-4" />
            <span className="font-medium">Profil</span>
          </TabsTrigger>
          <TabsTrigger
            value="messages"
            className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
          >
            <MessageSquare className="size-4" />
            <span className="font-medium">Messages</span>
          </TabsTrigger>
          <TabsTrigger
            value="conversation"
            className="gap-2 px-4 py-2.5 data-[state=active]:bg-violet-500/15 data-[state=active]:text-violet-300 data-[state=active]:shadow-none rounded-lg transition-all duration-200"
          >
            <Send className="size-4" />
            <span className="font-medium">Conversation</span>
          </TabsTrigger>
        </TabsList>

        {/* ============================================================== */}
        {/* TAB : Profil                                                    */}
        {/* ============================================================== */}
        <TabsContent value="profil" className="space-y-6">
          {/* -- Informations ---------------------------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
                  <User className="size-4 text-violet-400" />
                </div>
                Informations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoRow
                  icon={<Building2 className="size-4" />}
                  iconBg="bg-blue-500/10"
                  iconColor="text-blue-400"
                  label="Entreprise"
                  value={prospect.company_name}
                />
                <InfoRow
                  icon={<Briefcase className="size-4" />}
                  iconBg="bg-violet-500/10"
                  iconColor="text-violet-400"
                  label="Industrie"
                  value={prospect.industry}
                />
                <InfoRow
                  icon={<User className="size-4" />}
                  iconBg="bg-emerald-500/10"
                  iconColor="text-emerald-400"
                  label="Taille entreprise"
                  value={prospect.company_size}
                />
                <InfoRow
                  icon={<MapPin className="size-4" />}
                  iconBg="bg-amber-500/10"
                  iconColor="text-amber-400"
                  label="Localisation"
                  value={prospect.location}
                />
                <InfoRow
                  icon={<Mail className="size-4" />}
                  iconBg="bg-pink-500/10"
                  iconColor="text-pink-400"
                  label="Email"
                  value={prospect.email}
                />
                <InfoRow
                  icon={<Phone className="size-4" />}
                  iconBg="bg-cyan-500/10"
                  iconColor="text-cyan-400"
                  label="Telephone"
                  value={prospect.phone}
                />
              </div>
            </CardContent>
          </Card>

          {/* -- Analyse IA ------------------------------------------------ */}
          {prospect.analyzed_at && (
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
                    <Target className="size-4 text-violet-400" />
                  </div>
                  Analyse IA
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Score + reasoning */}
                <div className="flex items-start gap-5">
                  <div className="shrink-0">
                    <ScoreCircle score={prospect.ai_score} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground/90 mb-1.5">Raisonnement</p>
                    <p className="text-sm text-muted-foreground/80 leading-relaxed">
                      {prospect.ai_reasoning ?? "Aucun raisonnement disponible."}
                    </p>
                  </div>
                </div>

                <Separator className="bg-border/40" />

                {/* Pain points */}
                {prospect.ai_pain_points && prospect.ai_pain_points.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <div className="flex size-6 items-center justify-center rounded-md bg-red-500/10">
                        <AlertCircle className="size-3.5 text-red-400" />
                      </div>
                      Pain points
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {prospect.ai_pain_points.map((point, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="bg-red-500/10 text-red-300 border border-red-500/20 hover:bg-red-500/15 transition-colors gap-1.5 py-1 px-2.5"
                        >
                          <Lightbulb className="size-3" />
                          {point}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Signals */}
                {prospect.ai_signals && prospect.ai_signals.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <div className="flex size-6 items-center justify-center rounded-md bg-blue-500/10">
                        <TrendingUp className="size-3.5 text-blue-400" />
                      </div>
                      Signaux
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {prospect.ai_signals.map((signal, i) => (
                        <Badge
                          key={i}
                          variant="secondary"
                          className="bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:bg-blue-500/15 transition-colors gap-1.5 py-1 px-2.5"
                        >
                          <Zap className="size-3" />
                          {signal}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommended angle */}
                {prospect.ai_recommended_angle && (
                  <div>
                    <p className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <div className="flex size-6 items-center justify-center rounded-md bg-violet-500/10">
                        <Send className="size-3.5 text-violet-400" />
                      </div>
                      Angle recommande
                    </p>
                    <div className="rounded-xl bg-violet-500/[0.06] border border-violet-500/15 p-4">
                      <p className="text-sm text-foreground/85 leading-relaxed">
                        {prospect.ai_recommended_angle}
                      </p>
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground/50 flex items-center gap-1.5">
                  <Clock className="size-3" />
                  Analyse effectuee le {formatDate(prospect.analyzed_at)}
                </p>
              </CardContent>
            </Card>
          )}

          {/* -- Notes ----------------------------------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10">
                  <Lightbulb className="size-4 text-amber-400" />
                </div>
                Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Ajouter des notes sur ce prospect..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="bg-background/50 border-border/60 focus:border-violet-500/50 focus:ring-violet-500/20 placeholder:text-muted-foreground/30 text-sm"
              />
              <Button
                size="sm"
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all duration-200"
              >
                <Save className="size-4" />
                {savingNotes ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB : Messages                                                  */}
        {/* ============================================================== */}
        <TabsContent value="messages" className="space-y-4">
          {messages.length === 0 ? (
            <Card className="border-dashed border-violet-500/20 bg-violet-500/[0.03]">
              <CardContent className="py-16 flex flex-col items-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
                  <MessageSquare className="size-8 text-violet-400/60" />
                </div>
                <p className="text-muted-foreground font-semibold text-lg">
                  Aucun message pour ce prospect
                </p>
                <p className="text-sm text-muted-foreground/60 mt-1.5">
                  Les messages apparaitront ici une fois generes
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="relative space-y-4 pl-8">
              {/* Vertical timeline line */}
              <div className="absolute left-[13px] top-3 bottom-3 w-px bg-gradient-to-b from-violet-500/40 via-border/40 to-transparent" />

              {messages.map((msg) => {
                const typeLabel =
                  MESSAGE_TYPE_LABELS[msg.message_type] ?? msg.message_type;
                const statusCfg = MESSAGE_STATUS_LABELS[msg.status] ?? {
                  label: msg.status,
                  className: "bg-gray-500/10 text-gray-400 border-0",
                };
                const isOutbound = msg.direction === "outbound";

                return (
                  <div key={msg.id} className="relative">
                    {/* Timeline dot */}
                    <div className="absolute -left-8 top-5 flex items-center justify-center">
                      <div
                        className={`size-[11px] rounded-full ring-[3px] ring-background ${
                          isOutbound
                            ? "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.4)]"
                            : "bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.4)]"
                        }`}
                      />
                    </div>

                    <Card className="transition-all duration-200 hover:shadow-md hover:shadow-black/10 hover:border-violet-500/10">
                      <CardContent className="py-4 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary" className="bg-violet-500/10 text-violet-300 border-0 text-[11px] font-medium">
                            {typeLabel}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className={
                              isOutbound
                                ? "bg-blue-500/10 text-blue-300 border-0 text-[11px]"
                                : "bg-emerald-500/10 text-emerald-300 border-0 text-[11px]"
                            }
                          >
                            {isOutbound ? "Sortant" : "Entrant"}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className={`${statusCfg.className} text-[11px]`}
                          >
                            {statusCfg.label}
                          </Badge>
                          <span className="ml-auto text-[11px] text-muted-foreground/50 font-medium">
                            {formatDateTime(msg.sent_at ?? msg.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/85 whitespace-pre-wrap leading-relaxed">
                          {msg.content}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ============================================================== */}
        {/* TAB : Conversation                                              */}
        {/* ============================================================== */}
        <TabsContent value="conversation" className="space-y-6">
          {!conversation ? (
            <Card className="border-dashed border-violet-500/20 bg-violet-500/[0.03]">
              <CardContent className="py-16 flex flex-col items-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-violet-500/10 mb-4">
                  <Send className="size-8 text-violet-400/60" />
                </div>
                <p className="text-muted-foreground font-semibold text-lg">
                  Pas de conversation en cours
                </p>
                <p className="text-sm text-muted-foreground/60 mt-1.5">
                  La conversation demarrera une fois le prospect contacte
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Conversation meta */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
                      <Send className="size-4 text-violet-400" />
                    </div>
                    Conversation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
                        <Zap className="size-4 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground/50 font-medium uppercase tracking-wider">Statut</p>
                        <Badge variant="secondary" className="mt-1 bg-violet-500/10 text-violet-300 border-0">
                          {CONVERSATION_STATUS_LABELS[conversation.status] ??
                            conversation.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                        <MessageSquare className="size-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground/50 font-medium uppercase tracking-wider">Relances</p>
                        <p className="text-sm font-semibold mt-1">
                          <span className="text-foreground">{conversation.followup_count}</span>
                          <span className="text-muted-foreground/50"> / {conversation.max_followups}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                        <Clock className="size-4 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground/50 font-medium uppercase tracking-wider">Prochaine action</p>
                        <p className="text-sm font-medium mt-1 text-foreground/80">
                          {formatDate(conversation.next_action_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-pink-500/10">
                        <Calendar className="size-4 text-pink-400" />
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground/50 font-medium uppercase tracking-wider">Date de RDV</p>
                        <p className="text-sm font-medium mt-1 text-foreground/80">
                          {formatDate(conversation.meeting_date)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Message thread (chat bubbles) */}
              {conversationMessages.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2.5">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10">
                        <MessageSquare className="size-4 text-blue-400" />
                      </div>
                      Fil de discussion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {conversationMessages.map((msg) => {
                      const isOutbound = msg.direction === "outbound";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isOutbound ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                              isOutbound
                                ? "bg-gradient-to-br from-violet-600 to-purple-700 text-white rounded-br-md shadow-lg shadow-violet-500/15"
                                : "bg-muted/60 border border-border/60 rounded-bl-md"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">
                              {msg.content}
                            </p>
                            <p
                              className={`text-[10px] mt-1.5 ${
                                isOutbound
                                  ? "text-white/50"
                                  : "text-muted-foreground/50"
                              }`}
                            >
                              {formatDateTime(msg.sent_at ?? msg.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Conversation notes */}
              {conversation.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2.5">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10">
                        <Lightbulb className="size-4 text-amber-400" />
                      </div>
                      Notes de conversation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-xl bg-amber-500/[0.04] border border-amber-500/10 p-4">
                      <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                        {conversation.notes}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function InfoRow({
  icon,
  iconBg,
  iconColor,
  label,
  value,
}: {
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-start gap-3 group">
      <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconBg} ${iconColor} transition-colors group-hover:scale-105 duration-200`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground/50 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-sm font-medium text-foreground/85 mt-0.5 truncate">{value ?? "-"}</p>
      </div>
    </div>
  );
}
