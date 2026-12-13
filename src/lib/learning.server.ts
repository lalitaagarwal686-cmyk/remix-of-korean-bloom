import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { analyzePronunciation, awardProgress, generateTutorTurn, FREE_DAILY_AI_CONVERSATIONS } from "./ai.server";
import { demoTurn, romanize } from "./ai/demo";

type Db = SupabaseClient<Database>;

const today = () => new Date().toISOString().slice(0, 10);

export async function getEntitlementFor(db: Db, userId: string) {
  const { data: sub, error: subscriptionError } = await db
    .from("subscriptions")
    .select("plan, status, billing_period, current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (subscriptionError) throw new Error("Could not load subscription status");
  const { data: usage, error: usageError } = await db
    .from("ai_usage")
    .select("conversations_started")
    .eq("user_id", userId)
    .eq("usage_date", today())
    .maybeSingle();
  if (usageError) throw new Error("Could not load AI usage");

  const premium =
    sub?.plan === "premium" &&
    sub?.status === "active" &&
    (!sub.current_period_end || new Date(sub.current_period_end).getTime() > Date.now());
  const used = usage?.conversations_started ?? 0;
  return {
    plan: premium ? "premium" : "free",
    status: sub?.status ?? "none",
    billingPeriod: sub?.billing_period ?? "monthly",
    currentPeriodEnd: sub?.current_period_end ?? null,
    conversationsUsedToday: used,
    dailyLimit: premium ? null : FREE_DAILY_AI_CONVERSATIONS,
    canStartConversation: premium || used < FREE_DAILY_AI_CONVERSATIONS,
    // GEMINI_API_KEY (Google AI Studio) or LOVABLE_API_KEY both count as "AI connected".
    aiConnected: Boolean(process.env["GEMINI_API_KEY"] ?? process.env["LOVABLE_API_KEY"]),
  };
}

export async function createSession(
  db: Db,
  userId: string,
  input: {
    kind: "scenario" | "free_talk" | "lesson" | "shadowing";
    scenarioId?: string | null | undefined;
    lessonId?: string | null | undefined;
    tutorId?: string | null | undefined;
    topic: string;
    speechSpeed: string;
  },
) {
  const entitlement = await getEntitlementFor(db, userId);
  if (!entitlement.canStartConversation) {
    return { error: "limit_reached" as const, entitlement, session: null, opening: null };
  }

  const { data: startAllowed, error: startLimitError } = await db.rpc("consume_ai_request", {
    p_operation: "tutor_start",
  });
  if (startLimitError) throw new Error("Could not verify tutor session request limit");
  if (!startAllowed) throw new Error("Too many tutor sessions. Please wait a minute.");

  const { data: scenario, error: scenarioError } = input.scenarioId
    ? await db.from("scenarios").select("*").eq("id", input.scenarioId).maybeSingle()
    : { data: null, error: null };
  if (scenarioError) throw new Error("Could not load conversation scenario");

  const { data: session, error } = await db
    .from("conversation_sessions")
    .insert({
      user_id: userId,
      kind: input.kind,
      scenario_id: input.scenarioId ?? null,
      lesson_id: input.lessonId ?? null,
      tutor_id: input.tutorId ?? null,
      topic: input.topic || scenario?.title || "",
      speech_speed: input.speechSpeed,
      demo_mode: !entitlement.aiConnected,
    })
    .select("*")
    .single();
  if (error || !session) throw new Error(error?.message ?? "Could not start the conversation");

  const openingKo = scenario?.opening_line_ko || "안녕하세요! 오늘 기분 어때요?";
  const openingEn = scenario?.opening_line_en || "Hello! How are you feeling today?";
  const opening = {
    ...demoTurn("", openingKo),
    contentEn: openingEn,
    demoMode: !entitlement.aiConnected,
  };

  const { error: openingError } = await db.from("conversation_messages").insert({
    session_id: session.id,
    user_id: userId,
    role: "tutor",
    content_ko: opening.contentKo,
    content_en: opening.contentEn,
    romanization: opening.romanization,
    breakdown: opening.breakdown,
  });
  if (openingError) {
    await db.from("conversation_sessions").delete().eq("id", session.id).eq("user_id", userId);
    throw new Error("Could not save the opening tutor message");
  }

  // The database derives the UTC date and enforces the free limit itself;
  // callers cannot raise the limit or consume a different day's quota.
  const { data: quotaConsumed, error: quotaError } = await db.rpc("consume_daily_ai_conversation");
  if (quotaError || !quotaConsumed) {
    await db.from("conversation_messages").delete().eq("session_id", session.id).eq("user_id", userId);
    await db.from("conversation_sessions").delete().eq("id", session.id).eq("user_id", userId);
    if (quotaError) throw new Error("Could not verify daily AI conversation quota");
    return { error: "limit_reached" as const, entitlement, session: null, opening: null };
  }

  return {
    error: null,
    entitlement: {
      ...entitlement,
      conversationsUsedToday: entitlement.conversationsUsedToday + 1,
      canStartConversation:
        entitlement.plan === "premium" ||
        entitlement.conversationsUsedToday + 1 < FREE_DAILY_AI_CONVERSATIONS,
    },
    session,
    opening,
  };
}

export async function respondToTurn(db: Db, userId: string, sessionId: string, userText: string) {
  const { data: session, error: sessionError } = await db
    .from("conversation_sessions")
    .select("*, scenarios(*), tutors(*)")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .is("ended_at", null)
    .maybeSingle();
  if (sessionError) throw new Error("Could not load conversation");
  if (!session) throw new Error("Conversation not found or already ended");
  if (!userText.trim()) throw new Error("A learner response is required");

  const { data: turnAllowed, error: turnLimitError } = await db.rpc("consume_ai_request", {
    p_operation: "tutor_turn",
  });
  if (turnLimitError) throw new Error("Could not verify tutor request limit");
  if (!turnAllowed) throw new Error("Too many tutor messages. Please wait a minute.");

  if (userText.trim()) {
    const { error: userMessageError } = await db.from("conversation_messages").insert({
      session_id: sessionId,
      user_id: userId,
      role: "user",
      content_ko: userText,
      romanization: romanize(userText),
    });
    if (userMessageError) throw new Error("Could not save your message");
  }

  const { data: history, error: historyError } = await db
    .from("conversation_messages")
    .select("role, content_ko")
    .eq("session_id", sessionId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(20);
  if (historyError) throw new Error("Could not load conversation history");

  const { data: profile, error: learnerError } = await db
    .from("profiles")
    .select("level")
    .eq("id", userId)
    .maybeSingle();
  if (learnerError) throw new Error("Could not load learner settings");
  const { data: mistakes, error: mistakesError } = await db
    .from("mistakes")
    .select("original, correction")
    .eq("user_id", userId)
    .eq("resolved", false)
    .order("created_at", { ascending: false })
    .limit(5);
  if (mistakesError) throw new Error("Could not load learner corrections");

  const scenario = session.scenarios;
  const tutor = session.tutors;
  const turn = await generateTutorTurn(userText, {
    tutorName: tutor?.name ?? "Seo-yeon",
    personality: tutor?.personality ?? "friendly teacher",
    scenario: scenario
      ? {
          title: scenario.title,
          learnerRole: scenario.learner_role,
          tutorRole: scenario.tutor_role,
          objective: scenario.objective,
        }
      : null,
    topic: session.topic,
    speechSpeed: session.speech_speed,
    level: profile?.level ?? "beginner",
    history: (history ?? []).map((m) => ({ role: m.role, content: m.content_ko })),
    weaknesses: (mistakes ?? []).map((m) => `${m.original} → ${m.correction}`),
  });

  const { error: tutorMessageError } = await db.from("conversation_messages").insert({
    session_id: sessionId,
    user_id: userId,
    role: "tutor",
    content_ko: turn.contentKo,
    content_en: turn.contentEn,
    romanization: turn.romanization,
    breakdown: turn.breakdown,
  });
  if (tutorMessageError) throw new Error("Could not save tutor response");

  const { error: sessionUpdateError } = await db
    .from("conversation_sessions")
    .update({ turns: (session.turns ?? 0) + 1, demo_mode: turn.demoMode })
    .eq("id", sessionId)
    .eq("user_id", userId);
  if (sessionUpdateError) throw new Error("Could not update conversation progress");

  return turn;
}

export async function scoreAttempt(
  db: Db,
  userId: string,
  input: {
    sessionId?: string | null | undefined;
    lessonId?: string | null | undefined;
    targetText: string;
    transcript: string;
    mode: "repeat" | "free" | "shadowing";
  },
) {
  if (!input.transcript.trim()) {
    throw new Error("A speech transcript is required to score an attempt");
  }

  if (input.sessionId) {
    const { data: ownedSession, error: sessionError } = await db
      .from("conversation_sessions")
      .select("id")
      .eq("id", input.sessionId)
      .eq("user_id", userId)
      .is("ended_at", null)
      .maybeSingle();
    if (sessionError) throw new Error("Could not verify conversation ownership");
    if (!ownedSession) throw new Error("Conversation not found");
  }

  const { data: pronunciationAllowed, error: pronunciationLimitError } = await db.rpc(
    "consume_ai_request",
    { p_operation: "pronunciation" },
  );
  if (pronunciationLimitError) throw new Error("Could not verify speaking attempt rate limit");
  if (!pronunciationAllowed) throw new Error("Please wait a minute before more speaking attempts");

  const result = await analyzePronunciation(input.targetText, input.transcript);

  const { data: attempt, error: attemptError } = await db
    .from("speaking_attempts")
    .insert({
      user_id: userId,
      session_id: input.sessionId ?? null,
      lesson_id: input.lessonId ?? null,
      target_text: input.targetText,
      transcript: input.transcript,
      mode: input.mode,
      demo_mode: result.demoMode,
    })
    .select("id")
    .single();
  if (attemptError) throw new Error("Could not save speaking attempt");

  if (attempt) {
    const { error: feedbackError } = await db.from("pronunciation_feedback").insert({
      attempt_id: attempt.id,
      user_id: userId,
      pronunciation: result.pronunciation,
      grammar: result.grammar,
      vocabulary: result.vocabulary,
      fluency: result.fluency,
      naturalness: result.naturalness,
      confidence: result.confidence,
      overall: result.overall,
      problem_tokens: result.problemTokens,
      correction_ko: result.correctionKo,
      coaching_note: result.coachingNote,
      demo_mode: result.demoMode,
    });
    if (feedbackError) throw new Error("Could not save speaking feedback");
  }

  for (const token of result.problemTokens.slice(0, 2)) {
    const { error: mistakeError } = await db.from("mistakes").insert({
      user_id: userId,
      kind: "pronunciation",
      original: token.token,
      correction: input.targetText,
      explanation: token.tip,
    });
    if (mistakeError) throw new Error("Could not save speaking correction");
  }

  await awardProgress(db, userId, { xp: 10, attempts: 1, minutes: 1 });
  return result;
}

export async function finishSession(db: Db, userId: string, sessionId: string, seconds: number) {
  const { data: attempts, error: attemptsError } = await db
    .from("speaking_attempts")
    .select("pronunciation_feedback(overall)")
    .eq("user_id", userId)
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .limit(5);
  if (attemptsError) throw new Error("Could not load session speaking feedback");
  const feedbackScores = (attempts ?? []).flatMap((attempt) =>
    attempt.pronunciation_feedback.map((feedback) => feedback.overall ?? 0),
  );
  const overall = feedbackScores.length
    ? Math.round(feedbackScores.reduce((sum, score) => sum + score, 0) / feedbackScores.length)
    : null;

  const { data: activeSession, error: activeSessionError } = await db
    .from("conversation_sessions")
    .select("created_at")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .is("ended_at", null)
    .maybeSingle();
  if (activeSessionError) throw new Error("Could not verify conversation ownership");
  if (!activeSession) throw new Error("Conversation not found");
  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(activeSession.created_at).getTime()) / 1000),
  );
  const verifiedSeconds = Math.min(seconds, elapsedSeconds);

  const { data: session, error: finishError } = await db
    .from("conversation_sessions")
    .update({
      ended_at: new Date().toISOString(),
      seconds_spent: verifiedSeconds,
      overall_score: overall,
      summary: overall
        ? `Average speaking score ${overall}. Keep practising the highlighted syllables.`
        : "Conversation completed.",
    })
    .eq("id", sessionId)
    .eq("user_id", userId)
    .is("ended_at", null)
    .select("turns")
    .maybeSingle();
  if (finishError) throw new Error("Could not finish conversation");
  if (!session) throw new Error("Conversation not found");

  await awardProgress(db, userId, {
    xp: (session.turns ?? 0) > 0 ? 40 + session.turns * 5 : 0,
    coins: (session.turns ?? 0) > 0 ? 10 : 0,
    minutes: Math.max(1, Math.round(verifiedSeconds / 60)),
  });
  await rebuildRecommendations(db, userId);
  return { overall };
}

export async function markLessonComplete(
  db: Db,
  userId: string,
  input: { lessonId: string },
) {
  const { data: lesson } = await db
    .from("lessons")
    .select("id, xp_reward, coin_reward, minutes")
    .eq("id", input.lessonId)
    .maybeSingle();
  if (!lesson) return { ok: false as const, reason: "lesson_not_found" as const };

  const { data: steps, error: stepsError } = await db
    .from("lesson_steps")
    .select("step_index")
    .eq("lesson_id", input.lessonId)
    .order("step_index", { ascending: true });
  if (stepsError) throw new Error("Could not verify lesson steps");
  if (!steps?.length) return { ok: false as const, reason: "lesson_steps_missing" as const };

  const lastStep = steps[steps.length - 1]!.step_index;
  const { data: progress, error: progressError } = await db
    .from("user_progress")
    .select("status, current_step")
    .eq("user_id", userId)
    .eq("lesson_id", input.lessonId)
    .maybeSingle();
  if (progressError) throw new Error("Could not verify lesson progress");
  if (progress?.status !== "in_progress" || progress.current_step < lastStep) {
    return { ok: false as const, reason: "lesson_incomplete" as const };
  }

  // A conditional state transition makes completion and its rewards one-time,
  // including when duplicate requests arrive at the same time.
  const { data: completed, error: completionError } = await db
    .from("user_progress")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      seconds_spent: Math.max(1, lesson.minutes ?? 1) * 60,
    })
    .eq("user_id", userId)
    .eq("lesson_id", input.lessonId)
    .eq("status", "in_progress")
    .gte("current_step", lastStep)
    .select("id")
    .maybeSingle();
  if (completionError) throw new Error("Could not complete lesson");
  if (!completed) return { ok: false as const, reason: "lesson_already_completed" as const };

  await awardProgress(db, userId, {
    xp: lesson.xp_reward,
    coins: lesson.coin_reward,
    lessons: 1,
    minutes: Math.max(1, lesson.minutes ?? 1),
  });
  await rebuildRecommendations(db, userId);
  return { ok: true as const, xp: lesson.xp_reward, coins: lesson.coin_reward };
}

export async function upsertLessonStep(db: Db, userId: string, lessonId: string, step: number) {
  const { data: steps, error: stepsError } = await db
    .from("lesson_steps")
    .select("step_index")
    .eq("lesson_id", lessonId)
    .order("step_index", { ascending: true });
  if (stepsError) throw new Error("Could not verify lesson steps");
  if (!steps?.length || !steps.some((row) => row.step_index === step)) {
    return { ok: false as const, reason: "invalid_lesson_step" as const };
  }

  const { data: progress, error: progressError } = await db
    .from("user_progress")
    .select("status, current_step")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .maybeSingle();
  if (progressError) throw new Error("Could not verify lesson progress");
  if (progress?.status === "completed") {
    return { ok: false as const, reason: "lesson_already_completed" as const };
  }

  const expectedStep = progress ? progress.current_step + 1 : steps[0]!.step_index;
  if (step !== expectedStep) return { ok: false as const, reason: "lesson_step_out_of_order" as const };

  const { error } = await db.from("user_progress").upsert(
    { user_id: userId, lesson_id: lessonId, status: "in_progress", current_step: step },
    { onConflict: "user_id,lesson_id" },
  );
  if (error) throw new Error("Could not save lesson progress");
  return { ok: true };
}

/** Spaced review: mastered words move further out, forgotten words come back fast. */
export async function applyReview(db: Db, userId: string, id: string, correct: boolean) {
  const { data: row, error: readError } = await db
    .from("user_vocabulary")
    .select("mastery, review_count, correct_count, due_at")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (readError) throw new Error("Could not load saved vocabulary progress");
  if (!row) return { ok: false, reason: "word_not_found" as const };

  const now = new Date();
  const nowIso = now.toISOString();
  if (new Date(row.due_at).getTime() > now.getTime()) {
    return { ok: false, reason: "not_due" as const };
  }

  const mastery = Math.max(0, Math.min(5, (row.mastery ?? 0) + (correct ? 1 : -1)));
  const intervals = [0.25, 1, 3, 7, 16, 35];
  const days = intervals[mastery] ?? 1;
  const { data: updated, error: updateError } = await db
    .from("user_vocabulary")
    .update({
      mastery,
      review_count: (row.review_count ?? 0) + 1,
      correct_count: (row.correct_count ?? 0) + (correct ? 1 : 0),
      last_reviewed_at: nowIso,
      due_at: new Date(now.getTime() + days * 86400000).toISOString(),
    })
    .eq("id", id)
    .eq("user_id", userId)
    .lte("due_at", nowIso)
    .select("id")
    .maybeSingle();
  if (updateError) throw new Error("Could not save vocabulary review");
  if (!updated) return { ok: false, reason: "already_reviewed" as const };

  await awardProgress(db, userId, { xp: correct ? 5 : 2, words: 1 });
  return { ok: true, mastery };
}

export async function beginCheckout(
  db: Db,
  userId: string,
  plan: "premium",
  billingPeriod: "monthly" | "yearly",
) {
  const { error } = await db.from("subscriptions").upsert(
    {
      user_id: userId,
      plan,
      billing_period: billingPeriod,
      status: "checkout",
      provider: "none",
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error("Could not record checkout request");
  // No payment provider is connected yet: we record the intent and surface a
  // clear "awaiting payment provider" state instead of faking a success.
  return {
    status: "checkout" as const,
    providerConnected: false,
    message:
      "Checkout recorded. Connect a payment provider to complete the purchase — no charge has been made.",
  };
}

export async function cancelPlan(db: Db, userId: string) {
  const { error } = await db.from("subscriptions").update({ status: "cancelled" }).eq("user_id", userId);
  if (error) throw new Error("Could not cancel subscription");
  return { status: "cancelled" as const };
}

export async function rebuildRecommendations(db: Db, userId: string) {
  const { data: profile, error: profileError } = await db.from("profiles").select("level").eq("id", userId).maybeSingle();
  if (profileError) throw new Error("Could not load learner level");
  const { data: done, error: doneError } = await db
    .from("user_progress")
    .select("lesson_id")
    .eq("user_id", userId)
    .eq("status", "completed");
  if (doneError) throw new Error("Could not load completed lessons");
  const completed = new Set((done ?? []).map((d) => d.lesson_id));

  const { data: lessons, error: lessonsError } = await db
    .from("lessons")
    .select("id, title, level, summary")
    .order("sort_order", { ascending: true })
    .limit(30);
  if (lessonsError) throw new Error("Could not load recommended lessons");
  const next = (lessons ?? []).filter((l) => !completed.has(l.id)).slice(0, 3);

  const { data: mistakes, error: mistakesError } = await db
    .from("mistakes")
    .select("kind")
    .eq("user_id", userId)
    .eq("resolved", false)
    .limit(20);
  if (mistakesError) throw new Error("Could not load learner weak areas");
  const weakest = (mistakes ?? []).reduce<Record<string, number>>((acc, m) => {
    acc[m.kind] = (acc[m.kind] ?? 0) + 1;
    return acc;
  }, {});
  const focus = Object.entries(weakest).sort((a, b) => b[1] - a[1])[0]?.[0];

  const { error: deleteError } = await db.from("recommendations").delete().eq("user_id", userId).eq("dismissed", false);
  if (deleteError) throw new Error("Could not refresh learning recommendations");
  if (next.length) {
    const { error: insertError } = await db.from("recommendations").insert(
      next.map((l) => ({
        user_id: userId,
        kind: "lesson",
        lesson_id: l.id,
        title: l.title,
        reason: focus
          ? `Recommended next — it also drills your weakest area right now: ${focus}.`
          : `Next step for your ${profile?.level ?? "beginner"} level.`,
      })),
    );
    if (insertError) throw new Error("Could not save learning recommendations");
  }
  return { created: next.length, focus: focus ?? null };
}

export async function updateLearnerProfile(
  db: Db,
  userId: string,
  input: {
    displayName: string;
    level: "beginner" | "topik_i" | "intermediate" | "topik_ii" | "advanced";
    dailyGoalMinutes: number;
    explanationLanguage: "en" | "hi";
    speechSpeed: "slow" | "normal" | "fast";
    reminderTime: string;
    hintsEnabled: boolean;
    notificationsEnabled: boolean;
  },
) {
  const { error } = await db
    .from("profiles")
    .update({
      display_name: input.displayName,
      level: input.level,
      daily_goal_minutes: input.dailyGoalMinutes,
      explanation_language: input.explanationLanguage,
      speech_speed: input.speechSpeed,
      reminder_time: input.reminderTime,
      hints_enabled: input.hintsEnabled,
      notifications_enabled: input.notificationsEnabled,
    })
    .eq("id", userId);
  if (error) throw new Error("Could not save your learner settings");
  return { ok: true as const };
}
