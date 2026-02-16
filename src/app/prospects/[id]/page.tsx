import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProspectDetail } from "@/components/prospects/prospect-detail";

export default async function ProspectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: prospect } = await supabase
    .from("prospects")
    .select("*")
    .eq("id", id)
    .single();

  if (!prospect) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("prospect_id", id)
    .order("created_at", { ascending: true });

  const { data: conversation } = await supabase
    .from("conversations")
    .select("*")
    .eq("prospect_id", id)
    .maybeSingle();

  return (
    <ProspectDetail
      prospect={prospect}
      messages={messages || []}
      conversation={conversation}
    />
  );
}
