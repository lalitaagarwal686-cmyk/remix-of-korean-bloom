import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Login required, so strangers cannot spend your LiveAvatar credits.
export const createLiveSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ language: z.string().min(2).max(10) }).parse(input))
  .handler(async ({ data }) => {
    const { LIVEAVATAR_API_KEY, LIVEAVATAR_AVATAR_ID, LIVEAVATAR_CONTEXT_ID } = process.env;
    if (!LIVEAVATAR_API_KEY || !LIVEAVATAR_AVATAR_ID || !LIVEAVATAR_CONTEXT_ID) {
      throw new Error("LiveAvatar secrets are missing");
    }
    const res = await fetch("https://api.liveavatar.com/v1/sessions/token", {
      method: "POST",
      headers: { "X-API-KEY": LIVEAVATAR_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "FULL",
        avatar_id: LIVEAVATAR_AVATAR_ID,
        avatar_persona: { context_id: LIVEAVATAR_CONTEXT_ID, language: data.language },
        is_sandbox: false,
      }),
    });
    const json = await res.json();
    const token: string | undefined = (json.data ?? json).session_token;
    if (!res.ok || !token) throw new Error(`LiveAvatar error: ${json.message ?? res.status}`);
    return { token };
  });
