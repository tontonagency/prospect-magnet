import { createClient } from "@/lib/supabase/server";
import { ConversationsList } from "@/components/conversations/conversations-list";

export default async function ConversationsPage() {
  const supabase = await createClient();

  const { data: conversations } = await supabase
    .from("conversations")
    .select(
      "*, prospect:prospects(id, first_name, last_name, company_name, job_title, ai_score, linkedin_url)"
    )
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Conversations</h1>
        <p className="text-muted-foreground mt-1">
          Suivez vos echanges en cours avec les prospects
        </p>
      </div>

      <ConversationsList conversations={conversations || []} />
    </div>
  );
}
