import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Headphones,
  Languages,
  Mic,
  PenLine,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import heroImage from "@/assets/hero-korean.jpg";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section, SectionHeading } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { StreakStrip } from "@/components/StreakStrip";
import { courses, faqs, grammarPoints, learningPath } from "@/lib/content";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Learn Korean Online | Hangul, TOPIK & Speaking | Urinara" },
      {
        name: "description",
        content:
          "Learn Korean online with structured Hangul lessons, Korean vocabulary, grammar, speaking practice and TOPIK I & II preparation for Indian learners.",
      },
      { property: "og:title", content: "Learn Korean Online | Hangul, TOPIK & Speaking | Urinara" },
      { property: "og:url", content: "https://urinara.in/" },
      {
        property: "og:description",
        content:
          "Structured Korean courses, AI speaking practice and TOPIK prep built mobile-first for Indian learners.",
      },
      {
        name: "google-site-verification",
        content: "FcxCBi77bhPZ-wtP2A67VnCBpkojY-bchX4w42SC5ZY",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": "https://urinara.in/#faq",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a,
            },
          })),
        }),
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero />
      <PathSection />
      <LevelsSection />
      <ExploreSection />
      <GrammarSection />
      <SpeakingSection />
      <TopikSection />
      <AiSection />
      <DashboardPreview />
      <ProcessSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden hero-gradient">
      <div className="container-page grid gap-8 py-10 sm:gap-10 sm:py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <Reveal>
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            <span className="font-kr">한국어</span> · Built for Indian learners
          </Badge>
          <h1 className="mt-5 text-3xl leading-[1.12] font-semibold text-balance sm:text-4xl lg:text-5xl xl:text-6xl">
            Learn Korean online. <span className="text-gradient">Start with Hangul</span> and build speaking confidence.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-base lg:text-lg">
            A calm, structured path from your first letter to TOPIK II — with English and Hindi
            explanations, flexible study sessions and pronunciation feedback.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="min-h-12 w-full sm:w-auto">
              <Link to="/learn">
                Start Learning <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-12 w-full sm:w-auto">
              <Link to="/topik">Explore TOPIK guidance</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="min-h-12 w-full sm:w-auto">
              <Link to="/courses">Explore Courses</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="min-h-12 w-full sm:w-auto">
              <Link to="/korean-learning-resources">Free Korean resources</Link>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={120} className="relative">
          <div className="overflow-hidden rounded-3xl border border-border shadow-lift">
            <img
              src={heroImage}
              alt="A quiet Korean study desk with celadon vases, ink brushes and urinara paper at golden hour"
              width={1280}
              height={960}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 glass rounded-2xl p-4 shadow-lift sm:left-8 sm:right-auto sm:w-72">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="font-kr text-xl font-semibold">안녕하세요</p>
                <p className="truncate text-xs text-muted-foreground">
                  annyeonghaseyo · Hello · नमस्ते
                </p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Volume2 className="size-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function PathSection() {
  return (
    <Section id="path">
      <SectionHeading
        eyebrow="Learning path"
        korean="학습 경로"
        title="One clear road, from first letter to fluent conversation"
        description="Use a guided sequence that moves from beginner learning guides and practice to review and real usage."
      />
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {learningPath.map((item, i) => (
          <Reveal as="li" key={item.step} delay={i * 90} className="surface-card hover-lift p-6">
            <span className="font-display text-3xl font-semibold text-primary/40">
              {item.step}
            </span>
            <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
            <p className="font-kr text-sm text-muted-foreground">{item.korean}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

function LevelsSection() {
  return (
    <Section id="levels" tone="muted">
      <SectionHeading
        eyebrow="Course levels"
        korean="레벨"
        title="Six levels, each with a finish line you can feel"
        description="Beginner through advanced, mapped to TOPIK bands so you always know where you stand."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course, i) => (
          <Reveal key={course.id} delay={i * 70}>
            <article className="surface-card hover-lift flex h-full flex-col p-6">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold">{course.title}</h3>
                  <p className="font-kr text-sm text-muted-foreground">{course.koreanTitle}</p>
                </div>
                <Badge className="shrink-0">{course.level}</Badge>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                {course.summary}
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>{course.lessons} lessons</span>
                <span aria-hidden="true">·</span>
                <span>{course.hours} hrs</span>
                <span aria-hidden="true">·</span>
                <span>{course.topik}</span>
              </div>
              <Button asChild variant="outline" className="mt-5 min-h-11">
                <Link to="/courses">View syllabus</Link>
              </Button>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function ExploreCard({
  icon: Icon,
  title,
  korean,
  body,
  delay,
  children,
}: {
  icon: LucideIcon;
  title: string;
  korean: string;
  body: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <Reveal delay={delay} className="surface-card hover-lift flex flex-col p-6">
      <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold">
        {title} <span className="font-kr text-sm text-muted-foreground">{korean}</span>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
      <div className="mt-5">{children}</div>
    </Reveal>
  );
}

function ExploreSection() {
  return (
    <Section id="explore">
      <SectionHeading
        eyebrow="Start here"
        korean="시작"
        title="Letters, words and grammar — pick where to begin"
        description="Each one opens its own page, with lessons, search, flashcards, quizzes and speaking practice."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        <ExploreCard
          icon={PenLine}
          title="Hangul"
          korean="한글"
          body="Learn every letter and its sound, then practise reading syllables."
          delay={0}
        >
          <Button asChild className="min-h-11 w-full">
            <Link to="/learn">Practice Hangul</Link>
          </Button>
        </ExploreCard>
        <ExploreCard
          icon={BookOpen}
          title="Vocabulary"
          korean="어휘"
          body="Browse the available Korean words by level, with meanings, example sentences, flashcards and speaking practice."
          delay={80}
        >
          <Button asChild className="min-h-11 w-full">
            <Link to="/vocabulary">Browse vocabulary</Link>
          </Button>
        </ExploreCard>
        <ExploreCard
          icon={Languages}
          title="Grammar"
          korean="문법"
          body="Look up grammar patterns and expressions, then practise them in real sentences."
          delay={160}
        >
          <Button asChild className="min-h-11 w-full">
            <Link to="/vocabulary" search={{ kind: "grammar" }}>
              Browse grammar
            </Link>
          </Button>
        </ExploreCard>
      </div>
    </Section>
  );
}

function GrammarSection() {
  return (
    <Section id="grammar" tone="muted">
      <SectionHeading
        eyebrow="Grammar"
        korean="문법"
        title="Patterns explained the way they are actually used"
        description="No grammar-table dumps. One pattern at a time, contrasted with familiar structures, then drilled in context."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {grammarPoints.map((point, i) => (
          <Reveal key={point.pattern} delay={i * 70} className="surface-card hover-lift p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-kr text-2xl font-semibold text-primary">{point.pattern}</span>
              <Badge variant="secondary">{point.meaning}</Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{point.note}</p>
            <div className="mt-4 rounded-xl bg-secondary/70 p-3">
              <p className="font-kr text-sm">{point.example}</p>
              <p className="mt-1 text-xs text-muted-foreground">{point.exampleEnglish}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-8 text-center">
        <Button asChild size="lg" variant="outline" className="min-h-12">
          <Link to="/vocabulary" search={{ kind: "grammar" }}>
            Browse all grammar
          </Link>
        </Button>
      </Reveal>
    </Section>
  );
}

function SpeakingSection() {
  const items = [
    {
      icon: Mic,
      title: "Speaking drills",
      body: "Use browser speech playback, speak a phrase and compare the speech-to-text transcript. This is not acoustic pronunciation scoring.",
    },
    {
      icon: Headphones,
      title: "Listening practice", 
      body: "Use Korean speech playback and repeat short phrases at a comfortable pace.",
    },
    {
      icon: PenLine,
      title: "Writing practice", 
      body: "Practise short Korean sentences and review grammar and vocabulary guidance.",
    },
  ];
  return (
    <Section id="practice">
      <SectionHeading
        eyebrow="Practice"
        korean="연습"
        title="Output practice, not just recognition"
        description="Understanding Korean and producing Korean are different skills. We train both every session."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {items.map((item, i) => (
          <Reveal key={item.title} delay={i * 80} className="surface-card hover-lift p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
              <item.icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="min-h-12">
          <Link to="/practice">Open practice hub</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="min-h-12">
          <Link to="/word-practice">Word flashcards &amp; quiz</Link>
        </Button>
      </Reveal>
    </Section>
  );
}

function TopikSection() {
  return (
    <Section id="topik" tone="muted">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <SectionHeading
          align="left"
          className="max-w-none"
          eyebrow="TOPIK preparation"
          korean="토픽 대비"
          title="Walk into the exam knowing the paper"
          description="TOPIK study guidance and available practice categories, with question banks added as exam content is published."
        />
        <Reveal delay={100} className="surface-card p-6">
          <ul className="grid gap-4">
            {[
              "TOPIK I and TOPIK II preparation guidance",
              "Listening and reading strategy guides",
              "Writing guidance for TOPIK II tasks",
              "Progress tracking as practice content becomes available",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Button asChild className="mt-6 min-h-11 w-full sm:w-auto">
            <Link to="/topik">Explore TOPIK track</Link>
          </Button>
        </Reveal>
      </div>
    </Section>
  );
}

function AiSection() {
  return (
    <Section>
      <SectionHeading
        eyebrow="AI practice"
        korean="AI 연습"
        title="A patient AI conversation partner"
        description="Role-play ordering food, an interview, or a first meeting. Get corrections in plain English, then try again."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Brain, t: "Adaptive difficulty", b: "Practice at a level suited to your learning goals." },
          { icon: Mic, t: "Transcript feedback", b: "Review speech-to-text results and text-based language suggestions; audio pronunciation scoring is not available." },
          { icon: Sparkles, t: "Instant corrections", b: "Why it was wrong, not just that it was." },
          { icon: BookOpen, t: "Saved mistakes", b: "Errors return automatically in tomorrow's review." },
        ].map((item, i) => (
          <Reveal key={item.t} delay={i * 70} className="surface-card hover-lift p-6">
            <item.icon className="size-5 text-accent" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold">{item.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.b}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function DashboardPreview() {
  return (
    <Section id="progress" tone="muted">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <SectionHeading
          align="left"
          className="max-w-none"
          eyebrow="Progress"
          korean="진도"
          title="Streaks that reward consistency, not cramming"
          description="XP, level badges and skill breakdowns show exactly where reading is racing ahead of speaking — and what to do about it."
        />
        <Reveal delay={100}>
          <StreakStrip />
          <Button asChild variant="outline" className="mt-4 min-h-11 w-full sm:w-auto">
            <Link to="/progress">Open dashboard</Link>
          </Button>
        </Reveal>
      </div>
    </Section>
  );
}

function ProcessSection() {
  const steps = [
    { t: "Choose a level", b: "Select a starting level that matches your current Korean experience." },
    { t: "Plan", b: "Choose a study routine that fits your available time." },
    { t: "Practice", b: "Lessons, drills and AI role-play stack into short sessions." },
    { t: "Track", b: "Follow saved lessons, vocabulary reviews and your learning progress." },
  ];
  return (
    <Section>
      <SectionHeading
        eyebrow="How it works"
        korean="학습 과정"
        title="Four steps, repeated until Korean feels ordinary"
      />
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.t} delay={i * 80} className="surface-card p-6">
            <span className="grid size-9 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
              {i + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.b}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

function FaqSection() {
  return (
    <Section id="faq" tone="muted">
      <SectionHeading eyebrow="FAQ" korean="자주 묻는 질문" title="Questions before you start" />
      <Reveal className="mx-auto mt-10 max-w-3xl">
        <Accordion type="single" collapsible className="surface-card px-5">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </Section>
  );
}

function FinalCta() {
  return (
    <Section>
      <Reveal className="surface-card hero-gradient overflow-hidden p-8 text-center sm:p-14">
        <p className="font-kr text-base text-primary">시작해 볼까요?</p>
        <h2 className="mt-3 text-3xl font-semibold text-balance sm:text-4xl">
          Your first Korean lesson takes twenty minutes
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Start with Hangul guides and available practice activities. Upgrade only when you are
          ready for the full TOPIK track.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="min-h-12">
            <Link to="/learn">
              Start Learning <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-12">
            <Link to="/topik">Take Placement Test</Link>
          </Button>
        </div>
      </Reveal>
    </Section>
  );
}
