import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/**
 * Server-only helper that connects the AI SDK to an AI provider.
 * - If GEMINI_API_KEY is set, it talks to Google's Gemini API directly (a free key from
 *   Google AI Studio works, within Google's free limits). Lovable credits are not used.
 * - Otherwise it uses the Lovable AI Gateway (needs Lovable credits).
 */
export function createLovableAiGatewayProvider(apiKey: string) {
  const geminiKey = process.env["GEMINI_API_KEY"];
  if (geminiKey) {
    const google = createOpenAICompatible({
      name: "gemini",
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
      headers: { Authorization: `Bearer ${geminiKey}` },
    });
    // The Lovable gateway names models "google/<name>"; Google's own API uses "<name>".
    return (modelId: string) => google(modelId.replace(/^google\//, ""));
  }
  return createOpenAICompatible({
    name: "lovable-ai-gateway",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: { "Lovable-API-Key": apiKey },
  });
}

export const TUTOR_MODEL = "google/gemini-3.6-flash";
