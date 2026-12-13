import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { VoiceConversation } from "@/components/app/VoiceConversation";
import { useActiveTutor } from "@/lib/use-tutor";
import { curriculumQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/scenarios/$slug")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Speaking scenario — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { data: scenario, isLoading, error } = useQuery(curriculumQueries.scenario(slug));
  const { tutorId, persona } = useActiveTutor();
  if (isLoading) return <><PageHeader title="Loading scenario" korean="상황" description="Preparing your role-play." /><p className="text-sm text-muted-foreground">Loading scenario…</p></>;
  if (error || !scenario) return <><PageHeader title="Scenario unavailable" korean="상황" description="This scenario could not be found." /><p role="alert" className="text-sm text-destructive">Please return to the scenario list and choose another activity.</p></>;
  return <>
    <PageHeader title={scenario.title} korean={scenario.korean_title} description={scenario.objective} />
    <div className="surface-card mb-4 grid gap-3 p-4 text-sm sm:grid-cols-2">
      <p><span className="text-muted-foreground">Your role:</span> {scenario.learner_role}</p>
      <p><span className="text-muted-foreground">Tutor role:</span> {scenario.tutor_role}</p>
      <p className="sm:col-span-2"><span className="text-muted-foreground">Useful grammar:</span> {scenario.target_grammar.join(" · ") || "Tutor-guided"}</p>
      <p className="sm:col-span-2"><span className="text-muted-foreground">Vocabulary focus:</span> {scenario.target_vocabulary.join(" · ") || "Tutor-guided"}</p>
    </div>
    <VoiceConversation kind="scenario" scenarioId={scenario.id} tutorId={tutorId} tutor={persona} topic={scenario.title} title={scenario.title} />
  </>;
}
