import { createServerSupabase as createServerSupabaseDefault } from "../../../../lib/supabase/ssr.js";

const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" }
  });

const unauthorized = () => json({ user: null }, 401);

export const createSessionGetHandler = ({ createServerSupabase = createServerSupabaseDefault } = {}) =>
  async function GET(request) {
    // Do not trust client-supplied internal headers. Verify the server-side
    // cookie session with Supabase Auth (signature/expiry checked by Supabase).
    const supabase = createServerSupabase({ request });
    if (!supabase) return unauthorized();

    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return unauthorized();

    return json({
      user: {
        id: data.user.id,
        email: data.user.email || null
      }
    });
  };

export const GET = createSessionGetHandler();
