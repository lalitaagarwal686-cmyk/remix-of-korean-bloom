import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { RealisticAITutor, type TutorPersona } from "@/components/app/RealisticAITutor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSpeechRecognition, useTutorVoice } from "@/hooks/use-voice";
import type { TutorState } from "@/lib/ai/types";
import {
  analyzeAttempt,
  endConversation,
  sendTurn,
  startConversation,
} from "@/lib/learning.functions";
import { cn } from "@/lib/utils";

type Breakdown = { ko: string; meaning?: string; hindi?: string }[];
type Line = {
  role: "tutor" | "user";
  ko: string;
  en?: string;
  romanization?: string;
  hintEn?: string;
  hintHi?: string;
  breakdown?: Breakdown;
};
type Phase = "idle" | "starting" | "ready" | "thinking" | "limit" | "error";

/** Never lets the page wait forever: rejects after `ms`. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

export function AiClass({ tutor, tutorId }: { tutor: TutorPersona; tutorId: string | null }) {
  const start = useServerFn(startConversation);
  const turn = useServerFn(sendTurn);
  const analyze = useServerFn(analyzeAttempt);
  const finish = useServerFn(endConversation);

  const { speakSequence, cancel, speaking } = useTutorVoice();
  const stt = useSpeechRecognition();

  const [phase, setPhase] = useState<Phase>("idle");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [demo, setDemo] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [explainIn, setExplainIn] = useState<"en" | "hi">("en");
  const [voiceOn, setVoiceOn] = useState(true);
  const [handsFree, setHandsFree] = useState(true);
  const [typed, setTyped] = useState("");
  const [amp, setAmp] = useState(0);
  const busy = useRef(false);
  const notes = useRef<HTMLDivElement | null>(null);

  const lastTutor = [...lines].reverse().find((l) => l.role === "tutor");

  const sayLine = useCallback(
    (line: Line) => {
      if (!voiceOn) return;
      const explanation = explainIn === "hi" ? line.hintHi : [line.en, line.hintEn].filter(Boolean).join(". ");
      speakSequence(
        [
          { text: line.ko, language: "ko-KR" },
          ...(explanation ? [{ text: explanation, language: explainIn === "hi" ? "hi-IN" : "en-IN" }] : []),
        ],
        "normal",
      );
    },
    [voiceOn, explainIn, speakSequence],
  );

  const addTutor = useCallback(
    (t: {
      contentKo: string;
      contentEn?: string;
      romanization?: string;
      hintEn?: string;
      hintHi?: string;
      breakdown?: Breakdown;
      demoMode?: boolean;
    }) => {
      const line: Line = {
        role: "tutor",
        ko: t.contentKo,
        ...(t.contentEn !== undefined ? { en: t.contentEn } : {}),
        ...(t.romanization !== undefined ? { romanization: t.romanization } : {}),
        ...(t.hintEn !== undefined ? { hintEn: t.hintEn } : {}),
        ...(t.hintHi !== undefined ? { hintHi: t.hintHi } : {}),
        ...(t.breakdown !== undefined ? { breakdown: t.breakdown } : {}),
      };
      setDemo(Boolean(t.demoMode));
      setLines((all) => [...all, line]);
      sayLine(line);
    },
    [sayLine],
  );

  const begin = useCallback(async () => {
    setPhase("starting");
    try {
      const res = await withTimeout(
        start({
          data: {
            kind: "free_talk",
            scenarioId: null,
            lessonId: null,
            tutorId,
            topic: "Everyday Korean and TOPIK practice",
            speechSpeed: "normal",
          },
        }),
        30_000,
      );
      if (res.error === "limit_reached") {
        setPhase("limit");
        return;
      }
      setSessionId(res.session?.id ?? null);
      setPhase("ready");
      if (res.opening) addTutor(res.opening);
    } catch (error) {
      console.error(error);
      setPhase("error");
    }
  }, [start, tutorId, addTutor]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!sessionId || !text || busy.current) return;
      busy.current = true;
      cancel();
      setTyped("");
      stt.setTranscript("");
      setLines((all) => [...all, { role: "user", ko: text }]);
      setPhase("thinking");
      const target = lastTutor?.ko ?? text;
      try {
        // The tutor's reply is shown as soon as it arrives; scoring never blocks it.
        const reply = await withTimeout(turn({ data: { sessionId, userText: text } }), 30_000);
        addTutor(reply);
        void analyze({
          data: { sessionId, lessonId: null, targetText: target, transcript: text, mode: "free" as const },
        })
          .then((r) => setScore(r.overall))
          .catch(() => undefined);
      } catch (error) {
        console.error(error);
        toast.error("The tutor is taking too long. Please send that again.");
      } finally {
        busy.current = false;
        setPhase("ready");
      }
    },
    [sessionId, lastTutor, cancel, stt, turn, analyze, addTutor],
  );

  const end = useCallback(async () => {
    cancel();
    stt.stop();
    if (sessionId) {
      try {
        await withTimeout(finish({ data: { sessionId, seconds: 0 } }), 15_000);
        toast.success("Class saved to your history.");
      } catch {
        toast.error("Could not save this class, but you can start a new one.");
      }
    }
    setSessionId(null);
    setLines([]);
    setScore(null);
    setPhase("idle");
  }, [cancel, stt, sessionId, finish]);

  // Hands-free: listen once the tutor stops speaking, send after a short pause.
  const sendRef = useRef(send);
  sendRef.current = send;
  const sttRef = useRef(stt);
  sttRef.current = stt;
  const wasSpeaking = useRef(false);

  useEffect(() => {
    const finished = wasSpeaking.current && !speaking;
    wasSpeaking.current = speaking;
    if (finished && handsFree && sessionId && phase === "ready" && !sttRef.current.listening) {
      sttRef.current.start();
    }
  }, [speaking, handsFree, sessionId, phase]);

  useEffect(() => {
    if (!handsFree || !stt.listening || !stt.transcript.trim()) return;
    const timer = setTimeout(() => {
      const text = sttRef.current.transcript.trim();
      sttRef.current.stop();
      if (text) void sendRef.current(text);
    }, 1800);
    return () => clearTimeout(timer);
  }, [handsFree, stt.listening, stt.transcript]);

  useEffect(() => {
    if (!speaking) {
      setAmp(0);
      return;
    }
    const id = setInterval(() => setAmp(Math.random()), 120);
    return () => clearInterval(id);
  }, [speaking]);

  useEffect(() => {
    notes.current?.scrollTo({ top: notes.current.scrollHeight });
  }, [lines]);

  const state: TutorState = speaking
    ? "speaking"
    : stt.listening
      ? "listening"
      : phase === "thinking" || phase === "starting"
        ? "thinking"
        : "idle";
  const live = phase === "ready" || phase === "thinking";

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <div className="space-y-4">
        <RealisticAITutor persona={tutor} state={state} amplitude={amp} />

        <section className="surface-card p-4" aria-label="Teaching board">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold">
              Board <span className="font-kr text-xs text-muted-foreground">칠판</span>
            </h2>
            <div className="flex gap-1">
              {(["en", "hi"] as const).map((l) => (
                <Button key={l} size="sm" variant={explainIn === l ? "secondary" : "ghost"} onClick={() => setExplainIn(l)}>
                  {l === "en" ? "English" : "हिंदी"}
                </Button>
              ))}
              <Button
                size="icon"
                variant="outline"
                aria-label={voiceOn ? "Turn tutor voice off" : "Turn tutor voice on"}
                onClick={() => {
                  if (voiceOn) cancel();
                  setVoiceOn((v) => !v);
                }}
              >
                {voiceOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </Button>
            </div>
          </div>
          {lastTutor ? (
            <div className="mt-3 rounded-lg border border-border bg-background/70 p-3">
              <p className="font-kr text-xl font-semibold leading-relaxed">{lastTutor.ko}</p>
              {lastTutor.romanization ? <p className="mt-1 text-xs text-muted-foreground">{lastTutor.romanization}</p> : null}
              <p className="mt-2 text-sm">
                {explainIn === "hi" ? lastTutor.hintHi || lastTutor.en : lastTutor.en}
              </p>
              {lastTutor.breakdown?.length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lastTutor.breakdown.map((b, i) => (
                    <span key={`${b.ko}${i}`} className="rounded-md bg-secondary px-2 py-1 text-xs">
                      <span className="font-kr font-semibold">{b.ko}</span>{" "}
                      <span className="text-muted-foreground">{explainIn === "hi" ? b.hindi : b.meaning}</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-3 rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              Start the class and each Korean phrase will appear here.
            </p>
          )}
        </section>
      </div>

      <div className="surface-card flex min-h-[520px] flex-col p-4">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Korean conversation class</h2>
            <p className="text-xs text-muted-foreground">
              {live ? "Live · speak when your tutor finishes" : "Your tutor is ready"}
              {score !== null ? ` · last match ${score}%` : ""}
            </p>
          </div>
          {live ? (
            <Button variant="outline" size="sm" onClick={end}>
              End &amp; save
            </Button>
          ) : null}
        </header>

        {demo && live ? (
          <p className="mt-3 rounded-lg bg-amber-500/15 p-2 text-xs">
            Demo mode: the AI is not connected yet, so replies are practice samples.
          </p>
        ) : null}

        <div ref={notes} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto py-4">
          {phase === "idle" || phase === "starting" || phase === "error" || phase === "limit" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              {phase === "limit" ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    You have used today's free AI conversation. Lessons and word practice stay free.
                  </p>
                  <Button asChild>
                    <Link to="/app/pricing">See Premium</Link>
                  </Button>
                </>
              ) : (
                <>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    {phase === "error"
                      ? "The tutor could not start. Check your connection and try again."
                      : "Your tutor greets you in Korean, then listens. Everything you say is saved here as notes."}
                  </p>
                  <Button size="lg" onClick={begin} disabled={phase === "starting"}>
                    <Mic className="size-4" />
                    {phase === "starting" ? "Connecting…" : phase === "error" ? "Try again" : "Start class"}
                  </Button>
                </>
              )}
            </div>
          ) : null}

          {lines.map((l, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                l.role === "tutor" ? "bg-secondary" : "ml-auto bg-primary text-primary-foreground",
              )}
            >
              <p className="font-kr text-base leading-relaxed">{l.ko}</p>
              {l.en ? <p className="mt-1 text-xs opacity-80">{l.en}</p> : null}
            </div>
          ))}
          {phase === "thinking" ? <p className="text-xs text-muted-foreground">Tutor is replying…</p> : null}
        </div>

        {live ? (
          <div className="space-y-3 border-t border-border/70 pt-3">
            {stt.listening ? <p className="text-center font-kr text-sm text-muted-foreground">{stt.transcript || "Listening…"}</p> : null}
            {stt.error ? <p className="text-center text-xs text-destructive">Microphone is not available here. You can type below.</p> : null}
            <div className="flex gap-2">
              <Button
                className={cn("flex-1", stt.listening && "bg-destructive hover:bg-destructive/90")}
                disabled={phase === "thinking"}
                onClick={() => {
                  if (stt.listening) {
                    const text = stt.transcript.trim();
                    stt.stop();
                    if (text) void send(text);
                  } else {
                    cancel();
                    stt.start();
                  }
                }}
              >
                {stt.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                {stt.listening ? "Stop & send" : "Speak"}
              </Button>
              <Button variant={handsFree ? "secondary" : "outline"} aria-pressed={handsFree} onClick={() => setHandsFree((v) => !v)}>
                Hands-free {handsFree ? "on" : "off"}
              </Button>
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send(typed);
              }}
            >
              <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="…or type your answer" className="font-kr" aria-label="Type your answer" />
              <Button type="submit" variant="secondary" disabled={phase === "thinking" || !typed.trim()}>
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
