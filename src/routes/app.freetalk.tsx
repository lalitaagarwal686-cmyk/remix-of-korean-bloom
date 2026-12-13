import { createFileRoute } from "@tanstack/react-router";

import { AiClass } from "@/components/app/AiClass";
import { PageHeader } from "@/components/app/AppShell";
import { useActiveTutor } from "@/lib/use-tutor";

export const Route = createFileRoute("/app/freetalk")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "AI Korean Tutor Classroom — Urinara Academy" },
      {
        name: "description",
        content:
          "Practise Korean with an animated AI tutor: voice conversation, a teaching board, and explanations in Hindi or English.",
      },
      { property: "og:title", content: "AI Korean Tutor Classroom — Urinara Academy" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Page,
});

function Page() {
  const { tutorId, persona } = useActiveTutor();
  return (
    <>
      <PageHeader
        title="AI Korean Tutor"
        korean="AI 한국어 교실"
        description="Speak Korean with your tutor. Switch explanations between Hindi and English."
      />
      <AiClass tutor={persona} tutorId={tutorId} />
    </>
  );
}
