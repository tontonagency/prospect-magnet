import { createClient } from "@/lib/supabase/server";
import { MessagesQueue } from "@/components/messages/messages-queue";

export default async function MessagesPage() {
  const supabase = await createClient();

  const { data: draftMessages } = await supabase
    .from("messages")
    .select(
      "*, prospect:prospects(id, first_name, last_name, company_name, job_title, ai_score, linkedin_url)"
    )
    .eq("status", "draft")
    .eq("direction", "outbound")
    .order("created_at", { ascending: false });

  const { data: sentMessages } = await supabase
    .from("messages")
    .select(
      "*, prospect:prospects(id, first_name, last_name, company_name, job_title)"
    )
    .eq("status", "sent")
    .eq("direction", "outbound")
    .order("sent_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground mt-1">
          Validez et editez les messages avant envoi sur LinkedIn
        </p>
      </div>

      <MessagesQueue
        draftMessages={draftMessages || []}
        sentMessages={sentMessages || []}
      />
    </div>
  );
}
