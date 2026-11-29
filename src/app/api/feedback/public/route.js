import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import { serverError } from "../../../../lib/apiErrors";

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
    .select("id, rating, message, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) return serverError(error, "feedback:public");

  // Public testimonials are anonymous by design. Client identifiers and
  // hospital names are never exposed to unauthenticated visitors.
  const enriched = (feedback || []).map((f) => ({
    ...f,
    client_name: "Verified client",
    hospital_name: ""
  }));

  return NextResponse.json({ data: enriched });
}
