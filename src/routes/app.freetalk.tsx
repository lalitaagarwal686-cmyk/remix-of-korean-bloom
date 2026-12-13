import { createFileRoute, Link } from "@tanstack/react-router";

import { VoiceConversation } from "@/components/app/VoiceConversation";
import { PageHeader } from "@/components/app/AppShell";
import { useActiveTutor } from "@/lib/use-tutor";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/freetalk")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "AI Korean Tutor Classroom — Urinara Academy" },
      { name: "description", content: "Practise Korean with an animated 3D tutor, voice conversation, and explanations in Hindi or English." },
      { property: "og:title", content: "AI Korean Tutor Classroom — Urinara Academy" },
      { property: "og:description", content: "Speak Korean with your animated tutor and learn each phrase in Hindi or English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tutorId, persona } = useActiveTutor();

  return (
    <>
      <PageHeader title="AI Korean Tutor" korean="AI 한국어 교실" description="Speak Korean with your tutor. Switch explanations between Hindi and English." />
      <div className="mb-4 flex flex-wrap items-center gap-3"><Button asChild variant="outline"><Link to="/live-class">Open live video classroom</Link></Button><p className="text-xs text-muted-foreground">Uses the separate LiveAvatar session when its server credentials are configured.</p></div>
      <VoiceConversation
        kind="free_talk"
        tutorId={tutorId}
        tutor={persona}
        topic="Everyday Korean and TOPIK practice"
        title="Korean conversation class"
      />
    </>
  );
}
