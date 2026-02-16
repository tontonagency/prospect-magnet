import { createClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export default async function PipelinePage() {
  const supabase = await createClient();

  const { data: prospects } = await supabase
    .from("prospects")
    .select(
      "id, first_name, last_name, company_name, job_title, ai_score, status, last_activity_at, updated_at"
    )
    .not("status", "eq", "disqualified")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pipeline</h1>
        <p className="text-muted-foreground mt-1">
          Deplacez les prospects entre les etapes par glisser-deposer
        </p>
      </div>

      <KanbanBoard prospects={prospects || []} />
    </div>
  );
}
