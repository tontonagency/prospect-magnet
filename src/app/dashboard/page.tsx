import { createClient } from "@/lib/supabase/server";
import { DashboardStatsCards } from "@/components/dashboard/dashboard-stats";
import { PipelineFunnel } from "@/components/dashboard/pipeline-funnel";
import { RecentActivity } from "@/components/dashboard/recent-activity";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { count: totalProspects } = await supabase
    .from("prospects")
    .select("*", { count: "exact", head: true });

  const { count: qualified } = await supabase
    .from("prospects")
    .select("*", { count: "exact", head: true })
    .in("status", [
      "qualified",
      "connection_sent",
      "connected",
      "message_sent",
      "in_conversation",
      "meeting_booked",
    ]);

  const { count: meetingsBooked } = await supabase
    .from("prospects")
    .select("*", { count: "exact", head: true })
    .eq("status", "meeting_booked");

  const { count: messagesSent } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("status", "sent")
    .eq("direction", "outbound");

  const { count: replies } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("direction", "inbound");

  const { count: activeConversations } = await supabase
    .from("conversations")
    .select("*", { count: "exact", head: true })
    .in("status", [
      "active",
      "waiting_reply",
      "to_followup",
      "meeting_proposed",
    ]);

  const responseRate =
    messagesSent && messagesSent > 0
      ? Math.round(((replies || 0) / messagesSent) * 100)
      : 0;

  const { data: pipelineData } = await supabase
    .from("prospects")
    .select("status");

  const pipelineCounts = (pipelineData || []).reduce(
    (acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const { data: recentProspects } = await supabase
    .from("prospects")
    .select(
      "id, first_name, last_name, company_name, status, updated_at"
    )
    .order("updated_at", { ascending: false })
    .limit(10);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Vue d&apos;ensemble de votre prospection LinkedIn
        </p>
      </div>

      <DashboardStatsCards
        stats={{
          total_prospects: totalProspects || 0,
          qualified: qualified || 0,
          response_rate: responseRate,
          meetings_booked: meetingsBooked || 0,
          messages_sent: messagesSent || 0,
          conversations_active: activeConversations || 0,
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PipelineFunnel counts={pipelineCounts} />
        <RecentActivity prospects={recentProspects || []} />
      </div>
    </div>
  );
}
