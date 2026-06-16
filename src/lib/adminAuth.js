export const getAdminUserByRole = async (supabase, token) => {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.id) return null;

  const { data: profile } = await supabase
    .from("clients")
    .select("id, role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile?.role === "admin") return data.user;
  return null;
};
