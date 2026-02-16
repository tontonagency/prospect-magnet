import { ProspectStatus } from "./types";

export const PROSPECT_STATUS_CONFIG: Record<
  ProspectStatus,
  { label: string; color: string; bgColor: string; order: number }
> = {
  imported: {
    label: "Importe",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    order: 1,
  },
  analyzed: {
    label: "Analyse",
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    order: 2,
  },
  qualified: {
    label: "Qualifie",
    color: "text-emerald-600",
    bgColor: "bg-emerald-100",
    order: 3,
  },
  disqualified: {
    label: "Disqualifie",
    color: "text-red-600",
    bgColor: "bg-red-100",
    order: 4,
  },
  connection_sent: {
    label: "Connexion envoyee",
    color: "text-amber-600",
    bgColor: "bg-amber-100",
    order: 5,
  },
  connected: {
    label: "Connecte",
    color: "text-violet-600",
    bgColor: "bg-violet-100",
    order: 6,
  },
  message_sent: {
    label: "Message envoye",
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    order: 7,
  },
  in_conversation: {
    label: "En conversation",
    color: "text-pink-600",
    bgColor: "bg-pink-100",
    order: 8,
  },
  meeting_booked: {
    label: "RDV booke",
    color: "text-green-600",
    bgColor: "bg-green-100",
    order: 9,
  },
  lost: {
    label: "Perdu",
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    order: 10,
  },
};

export const PIPELINE_STATUSES: ProspectStatus[] = [
  "imported",
  "analyzed",
  "qualified",
  "connection_sent",
  "connected",
  "message_sent",
  "in_conversation",
  "meeting_booked",
];

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/prospects", label: "Prospects", icon: "Users" },
  { href: "/pipeline", label: "Pipeline", icon: "Kanban" },
  { href: "/messages", label: "Messages", icon: "MessageSquare" },
  { href: "/conversations", label: "Conversations", icon: "MessagesSquare" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;
