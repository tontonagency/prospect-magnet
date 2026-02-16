import { createClient } from "@/lib/supabase/server";
import { SettingsTabs } from "@/components/settings/settings-tabs";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: icpConfig } = await supabase
    .from("icp_config")
    .select("*")
    .eq("is_active", true)
    .single();

  const { data: prompts } = await supabase
    .from("prompt_templates")
    .select("*")
    .order("category", { ascending: true });

  const { data: settings } = await supabase.from("settings").select("*");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Parametres</h1>
        <p className="text-muted-foreground mt-1">
          Configurez votre ICP, prompts IA et timings de relance
        </p>
      </div>

      <SettingsTabs
        icpConfig={icpConfig}
        prompts={prompts || []}
        settings={settings || []}
      />
    </div>
  );
}
