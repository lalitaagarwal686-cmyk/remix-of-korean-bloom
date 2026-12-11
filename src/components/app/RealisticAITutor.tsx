import { lazy, Suspense, useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { TutorState } from "@/lib/ai/types";

/**
 * Reusable tutor stage.
 *
 * Production intent: a photoreal Korean teacher with blinking, gaze, lip-sync,
 * expressions and gestures streamed from an avatar provider. The provider is
 * isolated behind `streamUrl` — when a real provider is connected the stage
 * renders its live stream and nothing else in the app changes. Until then we
 * render an ORIGINAL animated stage (clearly labelled a demo avatar) that is
 * driven by the same state machine the real avatar will consume.
 */
export type TutorPersona = {
  name: string;
  koreanName?: string | null;
  personality?: string | null;
  accentColor?: string | null;
  gender?: string | null;
};

const STATE_COPY: Record<TutorState, string> = {
  idle: "Ready when you are",
  listening: "Listening to you…",
  thinking: "Thinking…",
  speaking: "Speaking",
  celebrating: "Nice work!",
};

const TutorAvatar3D = lazy(() => import("./TutorAvatar3D"));

export function RealisticAITutor({
  persona,
  state,
  streamUrl = null,
  amplitude = 0,
  className,
  compact = false,
}: {
  persona: TutorPersona;
  state: TutorState;
  streamUrl?: string | null;
  /** 0–1 loudness, drives lip movement while speaking/listening. */
  amplitude?: number;
  className?: string;
  compact?: boolean;
}) {
  const [blink, setBlink] = useState(false);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 130);
        loop();
      }, 2200 + Math.random() * 2600);
    };
    loop();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setGaze({ x: (Math.random() - 0.5) * 5, y: (Math.random() - 0.5) * 3 });
    }, 1900);
    return () => clearInterval(id);
  }, []);

  if (streamUrl) {
    return (
      <div className={cn("relative overflow-hidden rounded-3xl bg-black", className)}>
        <video src={streamUrl} autoPlay playsInline className="size-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border/70 bg-secondary/40 text-center shadow-soft",
        className,
      )}
      aria-label={`AI tutor ${persona.name}, ${STATE_COPY[state]}`}
      role="group"
    >
      <div className={cn("relative aspect-[4/3] min-h-56 overflow-hidden", compact && "min-h-48")}>
        {hydrated ? (
          <Suspense fallback={<div className="size-full animate-pulse bg-secondary/60" />}>
            <TutorAvatar3D state={state} amplitude={amplitude} />
          </Suspense>
        ) : null}
        <span className="absolute left-3 top-3 rounded-full bg-background/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          Animated 3D tutor
        </span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-background/95 to-transparent px-4 pb-3 pt-10 text-left">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold">
              {persona.name}
              {persona.koreanName ? <span className="ml-2 font-kr text-sm text-muted-foreground">{persona.koreanName}</span> : null}
            </p>
            <p className="text-xs capitalize text-muted-foreground">
              {(persona.personality ?? "friendly teacher").replace(/_/g, " ")}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium">
            <span
              className={cn(
                "size-2 rounded-full",
                state === "listening" && "bg-accent animate-pulse",
                state === "thinking" && "bg-gold animate-pulse",
                state === "speaking" && "bg-success",
                state === "idle" && "bg-muted-foreground/50",
                state === "celebrating" && "bg-primary",
              )}
            />
            {STATE_COPY[state]}
          </span>
        </div>
      </div>
    </div>
  );
}
