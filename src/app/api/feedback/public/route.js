import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";

export async function GET() {
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }

  const { data: feedback, error } = await supabase
    .from("feedback")
    .select("id, client_id, rating, message, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name, hospital_name");

  const clientMap = new Map((clients || []).map((c) => [c.id, c]));
  const enriched = (feedback || []).map((f) => ({
    ...f,
    client_name: clientMap.get(f.client_id)?.name || "",
    hospital_name: clientMap.get(f.client_id)?.hospital_name || ""
  }));

  return NextResponse.json({ data: enriched });
}
