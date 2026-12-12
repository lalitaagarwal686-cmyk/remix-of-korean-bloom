import { useEffect, useState } from "react";

import { ChibiTeacher } from "@/components/app/ChibiTeacher";
import { cn } from "@/lib/utils";
import type { TutorState } from "@/lib/ai/types";

/**
 * Reusable tutor stage. When a live avatar provider is connected, pass its
 * `streamUrl` and the stage plays that video. Otherwise it shows an ORIGINAL
 * animated chibi teacher driven by the same state machine.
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

  const accent = persona.accentColor || "var(--primary)";
  const mouthOpen =
    state === "speaking" ? 4 + amplitude * 16 : state === "celebrating" ? 8 : 2.5;
  const mouthWidth = state === "speaking" ? 26 - amplitude * 6 : 24;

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
        "relative overflow-hidden rounded-3xl border border-border/60 p-5 text-center shadow-lg",
        className,
      )}
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, ${accent} 22%, transparent), transparent 70%), hsl(var(--card))`,
      }}
      aria-label={`AI tutor ${persona.name}, ${STATE_COPY[state]}`}
      role="img"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25">
        {["가", "나", "다", "한", "글"].map((ch, i) => (
          <span
            key={ch}
            className="absolute font-kr text-2xl animate-float-slow"
            style={{
              left: `${8 + i * 19}%`,
              top: `${12 + ((i * 27) % 60)}%`,
              animationDelay: `${i * 0.7}s`,
            }}
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="relative mx-auto" style={{ width: compact ? 130 : 190 }}>
        <div
          className={cn(
            "absolute inset-0 rounded-full blur-xl transition-opacity",
            state === "listening" ? "opacity-70 animate-pulse" : "opacity-30",
          )}
          style={{ background: accent }}
          aria-hidden
        />
        <ChibiTeacher
          state={state}
          blink={blink}
          gaze={gaze}
          mouthOpen={mouthOpen}
          mouthWidth={mouthWidth}
          accent={accent}
          className={cn(
            "relative transition-transform duration-700",
            state === "speaking" && "animate-breathe",
            state === "celebrating" && "-rotate-2",
          )}
        />
      </div>

      <div className="relative mt-3">
        <p className="font-display text-lg font-semibold">
          {persona.name}
          {persona.koreanName ? (
            <span className="ml-2 font-kr text-sm text-muted-foreground">{persona.koreanName}</span>
          ) : null}
        </p>
        <p className="text-xs capitalize text-muted-foreground">
          {(persona.personality ?? "friendly teacher").replace(/_/g, " ")}
        </p>
        <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
          <span
            className={cn(
              "size-2 rounded-full",
              state === "listening" && "bg-rose-500 animate-pulse",
              state === "thinking" && "bg-amber-500 animate-pulse",
              state === "speaking" && "bg-emerald-500",
              state === "idle" && "bg-muted-foreground/50",
              state === "celebrating" && "bg-fuchsia-500",
            )}
          />
          {STATE_COPY[state]}
        </span>
        <p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground">
          Animated AI teacher
        </p>
      </div>
    </div>
  );
}
