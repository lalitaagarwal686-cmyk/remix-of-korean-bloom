import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";
import { updateLearnerSettings } from "@/lib/learning.functions";

export const Route = createFileRoute("/profile")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Profile & Study Settings | Urinara Academy Korean" },
      { name: "description", content: "Manage your Urinara Korean study preferences and daily learning goal." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, error } = useQuery({
    ...learnerQueries.profile(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });
  const save = useServerFn(updateLearnerSettings);
  const [saving, setSaving] = useState(false);

  if (!user) return <div className="container-page py-12"><section className="surface-card mx-auto max-w-lg p-6 text-center"><h1 className="text-2xl font-semibold">Sign in to view your profile</h1><p className="mt-2 text-sm text-muted-foreground">Your learning settings are private to your Urinara account.</p><Button asChild className="mt-5"><Link to="/auth">Log in</Link></Button></section></div>;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await save({ data: {
        displayName: String(form.get("displayName") ?? ""),
        level: String(form.get("level") ?? "beginner") as "beginner" | "topik_i" | "intermediate" | "topik_ii" | "advanced",
        dailyGoalMinutes: Number(form.get("dailyGoalMinutes")),
        explanationLanguage: String(form.get("explanationLanguage") ?? "en") as "en" | "hi",
        speechSpeed: String(form.get("speechSpeed") ?? "normal") as "slow" | "normal" | "fast",
        reminderTime: String(form.get("reminderTime") ?? "07:30"),
        hintsEnabled: form.get("hintsEnabled") === "on",
        notificationsEnabled: form.get("notificationsEnabled") === "on",
      }});
      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      toast.success("Your study settings have been saved.");
    } catch {
      toast.error("Could not save your settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return <div className="container-page py-8 sm:py-12">
    <header><h1 className="text-2xl font-semibold sm:text-3xl">Profile & study settings</h1><p className="mt-1 text-sm text-muted-foreground">Update the preferences used by your Korean tutor.</p></header>
    {isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading your profile…</p> : null}
    {error ? <p role="alert" className="mt-6 text-sm text-destructive">Your profile could not be loaded.</p> : null}
    {profile ? <form key={profile.updated_at} onSubmit={submit} className="mt-8 grid gap-5 lg:grid-cols-2">
      <section className="surface-card grid content-start gap-4 p-6">
        <h2 className="text-lg font-semibold">Study plan</h2>
        <label className="grid gap-2 text-sm">Display name<input name="displayName" required maxLength={60} defaultValue={profile.display_name} className="min-h-11 rounded-lg border border-input bg-background px-3" /></label>
        <label className="grid gap-2 text-sm">Current Korean level<select name="level" defaultValue={profile.level} className="min-h-11 rounded-lg border border-input bg-background px-3">{[["beginner","Beginner"],["topik_i","TOPIK I"],["intermediate","Intermediate"],["topik_ii","TOPIK II"],["advanced","Advanced"]].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
        <label className="grid gap-2 text-sm">Daily goal (5–180 minutes)<input name="dailyGoalMinutes" type="number" min={5} max={180} required defaultValue={profile.daily_goal_minutes} className="min-h-11 rounded-lg border border-input bg-background px-3" /></label>
        <label className="grid gap-2 text-sm">Reminder time<input name="reminderTime" type="time" required defaultValue={profile.reminder_time} className="min-h-11 rounded-lg border border-input bg-background px-3" /></label>
      </section>
      <section className="surface-card grid content-start gap-4 p-6">
        <h2 className="text-lg font-semibold">Tutor preferences</h2>
        <label className="grid gap-2 text-sm">Explanation language<select name="explanationLanguage" defaultValue={profile.explanation_language} className="min-h-11 rounded-lg border border-input bg-background px-3"><option value="en">English</option><option value="hi">Hindi</option></select></label>
        <label className="grid gap-2 text-sm">Speech speed<select name="speechSpeed" defaultValue={profile.speech_speed} className="min-h-11 rounded-lg border border-input bg-background px-3"><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label>
        <label className="flex items-center gap-3 text-sm"><input name="hintsEnabled" type="checkbox" defaultChecked={profile.hints_enabled} className="size-4" /> Show learning hints</label>
        <label className="flex items-center gap-3 text-sm"><input name="notificationsEnabled" type="checkbox" defaultChecked={profile.notifications_enabled} className="size-4" /> Enable reminders and notifications</label>
        <Button type="submit" disabled={saving} className="mt-2 min-h-11">{saving ? "Saving…" : "Save settings"}</Button>
      </section>
    </form> : null}
  </div>;
}
