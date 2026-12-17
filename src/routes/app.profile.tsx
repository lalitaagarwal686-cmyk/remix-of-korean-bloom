import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/profile")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Profile — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { data: profile, isLoading, error } = useQuery({ ...learnerQueries.profile(user?.id ?? ""), enabled: Boolean(user?.id) });
  return (
    <>
      <PageHeader title="My profile" korean="내 프로필" description="Your saved learning preferences and account details." />
      {isLoading ? <p className="text-sm text-muted-foreground">Loading your profile…</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">Profile could not be loaded.</p> : null}
      {profile ? (
        <section className="surface-card max-w-2xl p-6">
          <div className="flex items-center gap-4">
            {profile.avatar_url ? <img src={profile.avatar_url} alt={`${profile.display_name} profile photo`} className="size-16 rounded-full object-cover" /> : <div className="grid size-16 place-items-center rounded-full bg-secondary text-2xl font-semibold">{profile.display_name.slice(0, 1).toUpperCase()}</div>}
            <div><h2 className="text-xl font-semibold">{profile.display_name}</h2><p className="text-sm text-muted-foreground">{user?.email}</p></div>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-muted-foreground">Korean level</dt><dd className="mt-1 font-medium capitalize">{profile.level.replace(/_/g, " ")}</dd></div>
            <div><dt className="text-muted-foreground">Explanation language</dt><dd className="mt-1 font-medium uppercase">{profile.explanation_language}</dd></div>
            <div><dt className="text-muted-foreground">Daily goal</dt><dd className="mt-1 font-medium">{profile.daily_goal_minutes} minutes</dd></div>
            <div><dt className="text-muted-foreground">Speech speed</dt><dd className="mt-1 font-medium capitalize">{profile.speech_speed}</dd></div>
            <div><dt className="text-muted-foreground">Streak</dt><dd className="mt-1 font-medium">{profile.streak_days} days</dd></div>
            <div><dt className="text-muted-foreground">Total XP</dt><dd className="mt-1 font-medium">{profile.xp}</dd></div>
          </dl>
          <Button asChild className="mt-5"><Link to="/profile">Edit study settings</Link></Button>
        </section>
      ) : null}
    </>
  );
}
