import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { VoiceConversation } from "@/components/app/VoiceConversation";
import { useActiveTutor } from "@/lib/use-tutor";

export const Route = createFileRoute("/app/speak")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Speaking practice — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { tutorId, persona } = useActiveTutor();
  return <>
    <PageHeader title="Speaking practice" korean="말하기 연습" description="Start a guided Korean speaking session and receive feedback on your responses." />
    <VoiceConversation kind="free_talk" tutorId={tutorId} tutor={persona} topic="Guided Korean speaking practice" title="Speaking practice" />
  </>;
}
