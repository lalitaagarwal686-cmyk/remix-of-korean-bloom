import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/** Every AI request gives up after 20 seconds, so a slow provider can never freeze the tutor page. */
const timeoutFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(20_000) });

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
      fetch: timeoutFetch,
    });
    // The Lovable gateway names models "google/<name>"; Google's own API uses "<name>".
    return (modelId: string) => google(modelId.replace(/^google\//, ""));
  }
  return createOpenAICompatible({
    name: "lovable-ai-gateway",
    baseURL: "https://ai.gateway.lovable.dev/v1",
    headers: { "Lovable-API-Key": apiKey },
    fetch: timeoutFetch,
  });
}

export const TUTOR_MODEL = "google/gemini-3.6-flash";
