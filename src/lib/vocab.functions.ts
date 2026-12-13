import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { explainTerm } from "./explain.server";

export const explainKoreanTerm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ term: z.string().trim().min(1).max(80) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: allowed, error } = await context.supabase.rpc("consume_ai_request", {
      p_operation: "explain",
    });
    if (error) throw new Error("Could not verify dictionary explanation limit");
    if (!allowed) throw new Error("AI explanation limit reached. Please wait a minute.");
    return explainTerm(data.term);
  });
