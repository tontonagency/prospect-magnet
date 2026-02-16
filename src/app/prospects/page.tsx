import { createClient } from "@/lib/supabase/server";
import { ProspectsTable } from "@/components/prospects/prospects-table";

export default async function ProspectsPage() {
  const supabase = await createClient();

  const { data: prospects, count } = await supabase
    .from("prospects")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prospects</h1>
          <p className="text-muted-foreground mt-1">
            <span className="text-foreground font-semibold">{count || 0}</span> prospects au total
          </p>
        </div>
      </div>

      <ProspectsTable prospects={prospects || []} />
    </div>
  );
}
