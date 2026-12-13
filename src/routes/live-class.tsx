import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/app/AppShell";
import { VoiceConversation } from "@/components/app/VoiceConversation";
import { useActiveTutor } from "@/lib/use-tutor";

/**
 * Independent live classroom:
 * - avatar is rendered locally by the Urinara tutor UI
 * - speech output uses the browser/device speech engine
 * - speech input uses browser SpeechRecognition when supported
 * - AI conversation continues through Urinara's existing learning service
 * No HeyGen/LiveAvatar SDK, approval, avatar ID, or LiveAvatar session token.
 */
export const Route = createFileRoute("/live-class")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Live AI Class — Urinara Academy" }] }),
  component: LiveClass,
});

function LiveClass() {
  const { tutorId, persona } = useActiveTutor();

  return (
    <>
      <PageHeader
        title="Live AI Class"
        korean="실시간 AI 수업"
        description="Practice Korean with Urinara's independent animated tutor and device voice."
      />
      <VoiceConversation
        kind="free_talk"
        tutorId={tutorId}
        tutor={persona}
        topic="Live Korean classroom"
        title="Live Korean class"
      />
    </>
  );
}
