import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/onboarding")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Getting started — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { data: profile, isLoading, error } = useQuery({
    ...learnerQueries.profile(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });

  return <>
    <PageHeader title="Your Korean learning setup" korean="학습 시작하기" description="A quick guide to setting up a useful daily routine in Urinara." />
    {isLoading ? <p className="text-sm text-muted-foreground">Loading your learning profile…</p> : null}
    {error ? <p role="alert" className="text-sm text-destructive">Your profile could not be loaded.</p> : null}
    {profile ? <section className="surface-card max-w-2xl p-5">
      <h2 className="font-semibold">Your current learning settings</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4 text-sm">
        <div><dt className="text-muted-foreground">Current level</dt><dd className="mt-1 font-medium capitalize">{profile.level.replace(/_/g, " ")}</dd></div>
        <div><dt className="text-muted-foreground">Daily goal</dt><dd className="mt-1 font-medium">{profile.daily_goal_minutes} minutes</dd></div>
        <div><dt className="text-muted-foreground">Explanation language</dt><dd className="mt-1 font-medium uppercase">{profile.explanation_language}</dd></div>
        <div><dt className="text-muted-foreground">Speech speed</dt><dd className="mt-1 font-medium capitalize">{profile.speech_speed}</dd></div>
      </dl>
    </section> : null}
    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      <article className="surface-card p-4"><h2 className="font-semibold">1. Learn</h2><p className="mt-2 text-sm text-muted-foreground">Start with a structured lesson and complete each step in order.</p><Button asChild className="mt-4 w-full"><Link to="/app/learn">Browse lessons</Link></Button></article>
      <article className="surface-card p-4"><h2 className="font-semibold">2. Speak</h2><p className="mt-2 text-sm text-muted-foreground">Practise everyday Korean with guided speaking activities and feedback.</p><Button asChild className="mt-4 w-full"><Link to="/app/speak">Start speaking</Link></Button></article>
      <article className="surface-card p-4"><h2 className="font-semibold">3. Review</h2><p className="mt-2 text-sm text-muted-foreground">Build vocabulary with saved words and spaced review.</p><Button asChild className="mt-4 w-full"><Link to="/app/vocabulary">Review vocabulary</Link></Button></article>
    </div>
    <p className="mt-4 text-xs text-muted-foreground">This page displays your saved settings and learning links. Profile editing and an adaptive placement assessment are not implemented here yet.</p>
  </>;
}
