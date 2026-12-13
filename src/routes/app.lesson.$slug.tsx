import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { VoiceConversation } from "@/components/app/VoiceConversation";
import { useActiveTutor } from "@/lib/use-tutor";
import { useAuth } from "@/lib/auth";
import { curriculumQueries, learnerQueries } from "@/lib/queries";
import { completeLesson, saveLessonStep } from "@/lib/learning.functions";

export const Route = createFileRoute("/app/lesson/$slug")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Lesson — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const { tutorId, persona } = useActiveTutor();
  const { data: lesson, isLoading, error } = useQuery(curriculumQueries.lesson(slug));
  const { data: progress } = useQuery({ ...learnerQueries.progress(user?.id ?? ""), enabled: Boolean(user?.id) });
  const saveStep = useServerFn(saveLessonStep);
  const complete = useServerFn(completeLesson);
  const [busy, setBusy] = useState(false);
  const current = lesson ? progress?.find((row) => row.lesson_id === lesson.id) : undefined;
  const done = current?.status === "completed";
  const steps = [...(lesson?.lesson_steps ?? [])].sort((a, b) => a.step_index - b.step_index);

  if (isLoading) return <><PageHeader title="Lesson" korean="레슨" description="Loading your lesson content." /><p className="text-sm text-muted-foreground">Loading lesson…</p></>;
  if (error || !lesson) return <><PageHeader title="Lesson unavailable" korean="레슨" description="This lesson could not be found." /><p role="alert" className="text-sm text-destructive">Please return to Learn and choose an available lesson.</p></>;

  const advance = async (step: number) => {
    setBusy(true);
    try {
      const result = await saveStep({ data: { lessonId: lesson.id, step } });
      if (!result.ok) toast.error("Complete the previous step first.");
      else toast.success("Lesson progress saved.");
    } catch { toast.error("Could not save lesson progress."); }
    finally { setBusy(false); }
  };
  const finish = async () => {
    setBusy(true);
    try {
      const result = await complete({ data: { lessonId: lesson.id } });
      if (result.ok) toast.success("Lesson completed! XP and coins added.");
      else toast.error("Finish every lesson step before completing this lesson.");
    } catch { toast.error("Could not complete this lesson."); }
    finally { setBusy(false); }
  };

  return <>
    <PageHeader title={lesson.title} korean={lesson.korean_title} description={lesson.summary} />
    <section className="surface-card p-5">
      <p className="text-sm text-muted-foreground">{lesson.level.replace(/_/g, " ")} · {lesson.minutes} min · {lesson.xp_reward} XP</p>
      <h2 className="mt-2 font-semibold">Lesson objective</h2><p className="mt-1 text-sm">{lesson.objective}</p>
      <div className="mt-4 space-y-3">
        {steps.map((step) => {
          const passed = (current?.current_step ?? -1) >= step.step_index || done;
          return <article key={step.id} className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Step {step.step_index + 1} · {step.kind}</p>
            <h3 className="mt-1 font-semibold">{step.title}</h3>
            {step.prompt_ko ? <p className="mt-2 font-kr text-lg">{step.prompt_ko}</p> : null}
            {step.romanization ? <p className="text-xs text-muted-foreground">{step.romanization}</p> : null}
            {step.prompt_en ? <p className="mt-2 text-sm">{step.prompt_en}</p> : null}
            {step.prompt_hi ? <p className="mt-1 text-sm text-muted-foreground">{step.prompt_hi}</p> : null}
            <Button className="mt-3" size="sm" variant={passed ? "secondary" : "default"} disabled={busy || passed || done} onClick={() => void advance(step.step_index)}>{passed ? "Completed" : "Mark step complete"}</Button>
          </article>;
        })}
      </div>
      {steps.length ? <Button className="mt-4" disabled={busy || done || (current?.current_step ?? -1) < steps[steps.length - 1]!.step_index} onClick={() => void finish()}>{done ? "Lesson completed" : "Complete lesson"}</Button> : <p className="mt-4 text-sm text-muted-foreground">Lesson steps are not published yet.</p>}
    </section>
    <div className="mt-6"><h2 className="mb-3 font-display text-lg font-semibold">Practise with your AI tutor</h2><VoiceConversation kind="lesson" lessonId={lesson.id} tutorId={tutorId} tutor={persona} topic={lesson.title} title={lesson.title} /></div>
  </>;
}
