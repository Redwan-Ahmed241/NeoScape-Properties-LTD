import { supabase } from "../services/supabaseClient";

let inflightRefresh: Promise<string | null> | null = null;

/**
 * Coalesces parallel 401 session refreshes into a single Supabase refreshSession() call.
 */
export async function refreshAccessTokenOnce(): Promise<string | null> {
  if (inflightRefresh) {
    return inflightRefresh;
  }

  inflightRefresh = (async () => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.refreshSession();
      if (error || !session) {
        console.error("[sessionRefresh] Session refresh failed:", error);
        await supabase.auth.signOut();
        return null;
      }
      return session.access_token;
    } catch (err) {
      console.error("[sessionRefresh] Unexpected refresh error:", err);
      await supabase.auth.signOut().catch(() => {});
      return null;
    }
  })().finally(() => {
    inflightRefresh = null;
  });

  return inflightRefresh;
}
