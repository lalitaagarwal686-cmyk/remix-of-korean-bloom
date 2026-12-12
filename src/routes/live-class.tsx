import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AgentEventsEnum, LiveAvatarSession, SessionEvent } from "@heygen/liveavatar-web-sdk";

import { Button } from "@/components/ui/button";
import { createLiveSession } from "@/lib/live-class.functions";

export const Route = createFileRoute("/live-class")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Live AI Class — Urinara Academy" }] }),
  component: LiveClass,
});

const LANGUAGES = { hi: "Hindi", en: "English", ko: "Korean", es: "Spanish", fr: "French", ja: "Japanese" };

function LiveClass() {
  const video = useRef<HTMLVideoElement>(null);
  const session = useRef<LiveAvatarSession | null>(null);
  const [language, setLanguage] = useState("hi");
  const [status, setStatus] = useState("Press Join to start");
  const [live, setLive] = useState(false);
  const [board, setBoard] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);

  const leave = () => {
    void session.current?.stop();
    session.current = null;
    setLive(false);
    setStatus("Class ended");
  };
  // Stop the paid session if the student leaves the page.
  useEffect(() => () => void session.current?.stop(), []);

  const join = async () => {
    setLive(true);
    setStatus("Connecting…");
    setNotes([]);
    setBoard([]);
    try {
      const { token } = await createLiveSession({ data: { language } });
      const s = new LiveAvatarSession(token, { voiceChat: true });
      session.current = s;
      s.on(SessionEvent.SESSION_STREAM_READY, () => {
        if (video.current) s.attach(video.current);
        setStatus("Live: speak when the teacher finishes");
      });
      s.on(AgentEventsEnum.USER_TRANSCRIPTION, ({ text }) => setNotes((n) => [...n, `You: ${text}`]));
      s.on(AgentEventsEnum.AVATAR_TRANSCRIPTION, ({ text }) => {
        setNotes((n) => [...n, `Teacher: ${text}`]);
        const korean = text.match(/[가-힣][가-힣 ?!.,]*/g);
        if (korean) setBoard(korean);
      });
      s.on(AgentEventsEnum.SESSION_STOPPED, () => {
        setLive(false);
        setStatus("Class ended");
      });
      await s.start();
    } catch (error) {
      leave();
      setStatus(error instanceof Error ? error.message : "Could not start the class");
    }
  };

  return (
    <div className="container-page grid gap-4 py-8">
      <h1 className="text-3xl font-semibold">Live AI Class</h1>
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Your language" className="min-h-11 rounded-lg border border-input bg-card px-3"
          value={language} disabled={live} onChange={(e) => setLanguage(e.target.value)}>
          {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
        {live ? <Button variant="destructive" onClick={leave}>Leave</Button> : <Button onClick={join}>Join class</Button>}
        <Link to="/auth" className="text-sm underline">Log in first</Link>
      </div>
      <p role="status" className="font-semibold">{status}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <video ref={video} autoPlay playsInline className="aspect-video w-full rounded-2xl bg-black" />
        <div className="rounded-xl border-8 border-[#8a5a32] bg-[#1f4d3a] p-5 font-kr text-2xl text-white">
          {board.length ? board.map((line, i) => <p key={i}>{line}</p>) : "칠판 · Blackboard"}
        </div>
      </div>
      <h2 className="text-xl font-semibold">Notes</h2>
      <div aria-live="polite" className="surface-card grid max-h-80 gap-2 overflow-auto p-4 text-sm">
        {notes.map((line, i) => <p key={i}>{line}</p>)}
      </div>
    </div>
  );
}
