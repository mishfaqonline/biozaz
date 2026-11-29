import { NextResponse } from "next/server";
import {
  applyPendingCookies,
  clearSupabaseCookies,
  createCookieTarget,
  createServerSupabase
} from "../../../../lib/supabase/ssr";

export async function POST(request) {
  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
  const supabase = createServerSupabase({ request, response: cookieTarget.response });

  if (supabase) {
    await supabase.auth.signOut();
  }
  clearSupabaseCookies(request, cookieTarget.response);

  return applyPendingCookies(
    pendingCookies,
    NextResponse.json({ success: true })
  );
}
