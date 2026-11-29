import { NextResponse } from "next/server";
import {
  applyPendingCookies,
  createCookieTarget,
  createServerSupabase
} from "../../../../lib/supabase/ssr";

export async function GET(request) {
  const { cookies: pendingCookies, response: cookieTarget } = createCookieTarget();
  const supabase = createServerSupabase({ request, response: cookieTarget.response });
  if (!supabase) {
    return NextResponse.json({ user: null });
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    return NextResponse.json({ user: null });
  }

  return applyPendingCookies(
    pendingCookies,
    NextResponse.json({
      user: {
        id: data.user.id,
        email: data.user.email || null
      }
    })
  );
}
