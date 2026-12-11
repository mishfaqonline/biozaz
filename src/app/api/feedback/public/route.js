import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "../../../../lib/supabase/server";
import { serverError } from "../../../../lib/apiErrors";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";
import { summarizePublicRatings } from "../../../../lib/feedbackPrivacy";

export async function GET(request) {
  const ip = getClientIp(request);
  if (!(await checkRateLimit({ store: "feedback:public", key: ip, max: 60 }))) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Server misconfigured: missing Supabase service role key." },
      { status: 500 }
    );
  }

  // Only ratings are read. Messages and client details never leave the server.
  const { data: feedback, error } = await supabase.from("feedback").select("rating");

  if (error) return serverError(error, "feedback:public");

  const { averageRating, count } = summarizePublicRatings(feedback);

  // Explicit shape: no identifiers, messages or internal database fields.
  return NextResponse.json({
    data: {
      averageRating,
      count
    }
  });
}
