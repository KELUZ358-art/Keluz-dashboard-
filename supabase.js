
/* KELUZ Dashboard — Supabase Connection */

const SUPABASE_URL = "https://rbvjapqkloxwpxzukuwh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_U8w3o-XRPUOA3iz0wPrT5g_fGxLVslb";

const keluzSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
keluzSupabase
  .from("keluz_projects")
  .select("id")
  .limit(1)
  .then(({ error }) => {
    if (error) {
      console.error("KELUZ Supabase test failed:", error.message);
    } else {
      console.log("KELUZ Supabase connection successful!");
    }
  });