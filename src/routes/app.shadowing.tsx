import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { VoiceConversation } from "@/components/app/VoiceConversation";
import { useActiveTutor } from "@/lib/use-tutor";

export const Route = createFileRoute("/app/shadowing")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Korean shadowing — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { tutorId, persona } = useActiveTutor();
  return <>
    <PageHeader title="Shadowing practice" korean="따라 말하기" description="Listen to your tutor, repeat the Korean phrase, and practise speaking clearly." />
    <VoiceConversation kind="shadowing" tutorId={tutorId} tutor={persona} topic="Korean shadowing and pronunciation" title="Shadowing practice" />
  </>;
}
