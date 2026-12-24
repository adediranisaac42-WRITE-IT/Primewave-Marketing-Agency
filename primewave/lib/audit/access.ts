import { createClient } from "@/lib/supabase/server";

/** True only when a Supabase session exists. Returns false if Supabase isn't configured. */
export async function isSignedIn(): Promise<boolean> {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return false;
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return !!data.user;
  } catch {
    return false;
  }
}

/** How many checks the free preview shows before sign-in. */
export const FREE_PREVIEW_CHECKS = 3;
