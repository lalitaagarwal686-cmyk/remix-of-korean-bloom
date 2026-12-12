import type { TutorState } from "@/lib/ai/types";
import { cn } from "@/lib/utils";

/** Original chibi-style teacher. Eyes blink, gaze drifts, lips follow `mouthOpen`. */
export function ChibiTeacher({
  state,
  blink,
  gaze,
  mouthOpen,
  mouthWidth,
  accent,
  className,
}: {
  state: TutorState;
  blink: boolean;
  gaze: { x: number; y: number };
  mouthOpen: number;
  mouthWidth: number;
  accent: string;
  className?: string;
}) {
  const ink = "#2a2230";
  return (
    <svg viewBox="0 0 200 250" className={cn("w-full", className)} aria-hidden>
      {/* body */}
      <path d="M58 250 V196 q0-34 42-34 t42 34 V250 Z" fill={accent} />
      <path d="M84 166 L100 192 L116 166 Z" fill="#fff" />
      <circle cx="56" cy="236" r="9" fill="#fde2cc" />
      <circle cx="144" cy="236" r="9" fill="#fde2cc" />
      {/* hair back and ears */}
      <ellipse cx="100" cy="88" rx="66" ry="62" fill={ink} />
      <circle cx="43" cy="112" r="9" fill="#fde2cc" />
      <circle cx="157" cy="112" r="9" fill="#fde2cc" />
      {/* face */}
      <ellipse cx="100" cy="110" rx="57" ry="50" fill="#fde2cc" />
      {/* messy fringe */}
      <path d="M40 96 C38 40 84 28 100 30 C124 28 164 44 160 96 C150 76 142 66 130 72 C124 56 112 64 104 54 C98 68 86 58 76 74 C64 66 52 76 40 96 Z" fill={ink} />
      <path d="M60 50 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill="#fff" opacity="0.8" />
      <path d="M132 44 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 Z" fill="#fff" opacity="0.8" />
      {/* eyes */}
      <g transform={`translate(${gaze.x} ${gaze.y})`}>
        {blink ? (
          <>
            <path d="M64 112 q14 8 28 0" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M108 112 q14 8 28 0" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="78" cy="112" rx="12" ry="14" fill={ink} />
            <ellipse cx="122" cy="112" rx="12" ry="14" fill={ink} />
            <circle cx="82" cy="106" r="4.5" fill="#fff" />
            <circle cx="126" cy="106" r="4.5" fill="#fff" />
            <circle cx="74" cy="118" r="2" fill="#fff" />
            <circle cx="118" cy="118" r="2" fill="#fff" />
          </>
        )}
      </g>
      {/* round glasses */}
      <g stroke="#8a5a32" strokeWidth="2.5" fill="none">
        <circle cx="78" cy="112" r="21" />
        <circle cx="122" cy="112" r="21" />
        <path d="M99 110 h2" />
      </g>
      {/* brows */}
      <path d={state === "thinking" ? "M62 80 q16 -10 32 -2" : "M62 84 q16 -8 32 -2"} stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M106 82 q16 -6 32 2" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx="62" cy="136" rx="9" ry="5" fill="#ff7a9a" opacity={state === "celebrating" ? 0.6 : 0.35} />
      <ellipse cx="138" cy="136" rx="9" ry="5" fill="#ff7a9a" opacity={state === "celebrating" ? 0.6 : 0.35} />
      {/* mouth follows amplitude */}
      {state === "speaking" ? (
        <ellipse cx="100" cy="140" rx={mouthWidth / 3} ry={Math.max(2, mouthOpen / 1.6)} fill="#8d3a3a" />
      ) : (
        <path
          d={state === "celebrating" ? "M84 136 q16 18 32 0" : "M88 140 q12 7 24 0"}
          stroke="#8d3a3a"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
