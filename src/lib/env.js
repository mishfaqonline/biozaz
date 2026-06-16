const REQUIRED_PUBLIC = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];
const REQUIRED_SERVER = ["SUPABASE_SERVICE_ROLE_KEY"];

export const getMissingPublicEnv = () =>
  REQUIRED_PUBLIC.filter((key) => !process.env[key]);

export const getMissingServerEnv = () =>
  REQUIRED_SERVER.filter((key) => !process.env[key]);

export const isProduction = process.env.NODE_ENV === "production";
