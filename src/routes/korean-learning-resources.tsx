import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, ClipboardCheck, Headphones, Languages, Library, PenLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/Reveal";
import { Section, SectionHeading } from "@/components/Section";

export const Route = createFileRoute("/korean-learning-resources")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Free Korean Learning Resources & TOPIK Study Guide | Urinara" },
      {
        name: "description",
        content:
          "A practical Korean study resource hub: official King Sejong courses, TOPIK information, dictionaries, listening practice and a level-by-level self-study plan.",
      },
      { property: "og:title", content: "Free Korean Learning Resources & TOPIK Study Guide | Urinara" },
      {
        property: "og:description",
        content: "Explore trusted Korean-learning resources and build a practical study routine from Hangul to TOPIK II.",
      },
      { property: "og:type", content: "article" },
    ],
  }),
  component: KoreanLearningResourcesPage,
});

const resources = [
  {
    category: "Official courses",
    icon: Library,
    items: [
      {
        name: "Online King Sejong Institute",
        description: "Free online Korean courses for learners, with introductory through advanced study options and multilingual beginner content.",
        url: "https://www.iksi.or.kr/",
        label: "Official course platform",
      },
      {
        name: "Nuri King Sejong Institute",
        description: "A learning-materials portal for Korean language and culture resources, including learner materials and textbooks.",
        url: "https://nuri.iksi.or.kr/",
        label: "Official learning materials",
      },
      {
        name: "Study in Korea — Korean language and TOPIK",
        description: "Government information for international students about language proficiency, TOPIK and studying in Korea.",
        url: "https://www.studyinkorea.go.kr/",
        label: "Government information",
      },
    ],
  },
  {
    category: "TOPIK preparation",
    icon: ClipboardCheck,
    items: [
      {
        name: "Official TOPIK website",
        description: "Check official test announcements, registration information, test types and notices. Always confirm dates and rules here.",
        url: "https://www.topik.go.kr/",
        label: "Official exam source",
      },
      {
        name: "TOPIK information on Study in Korea",
        description: "Understand TOPIK I and TOPIK II, score validity and how Korean proficiency may be used for study and other purposes.",
        url: "https://www.studyinkorea.go.kr/en/plan/examAndKoreanStudy.do",
        label: "Exam overview",
      },
    ],
  },
  {
    category: "Vocabulary and reference",
    icon: Languages,
    items: [
      {
        name: "National Institute of Korean Language — Korean-English Learners’ Dictionary",
        description: "Look up Korean words, meanings and example usage in a learner-focused dictionary.",
        url: "https://krdict.korean.go.kr/eng/",
        label: "Learner dictionary",
      },
      {
        name: "NAVER Korean-English Dictionary",
        description: "Use an additional dictionary to compare translations, example phrases and common expressions.",
        url: "https://en.dict.naver.com/",
        label: "Bilingual dictionary",
      },
    ],
  },
];

const studyPlan = [
  {
    level: "Beginner · Start here",
    title: "Build your Hangul foundation",
    details: "Learn consonants and vowels, syllable blocks, sound changes and basic greetings. Practise reading aloud every day.",
    focus: "Hangul · pronunciation · everyday phrases",
  },
  {
    level: "Beginner · TOPIK I",
    title: "Grow useful vocabulary and grammar",
    details: "Study common verbs, particles, sentence endings, numbers, time, places and daily-life expressions. Review with short listening and reading tasks.",
    focus: "Vocabulary · basic grammar · listening · reading",
  },
  {
    level: "Intermediate · TOPIK II",
    title: "Read longer texts and explain ideas",
    details: "Expand topic-based vocabulary, connect clauses, understand announcements and articles, and practise structured writing.",
    focus: "Reading speed · grammar range · writing",
  },
  {
    level: "Advanced · TOPIK II",
    title: "Improve accuracy and expression",
    details: "Work with formal and academic language, longer listening passages, nuanced connectors and timed writing practice.",
    focus: "Advanced vocabulary · inference · timed practice",
  },
];

function KoreanLearningResourcesPage() {
  return (
    <>
      <Section className="pt-10 sm:pt-14">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="secondary" className="mb-4 rounded-full px-3 py-1">Urinara study guide · Updated December 2026</Badge>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
            Korean learning resources: a clear path from Hangul to TOPIK II
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            A curated starting point for independent Korean learners. Find trusted official courses,
            exam information and reference tools, then use the study plan to turn those resources
            into a consistent routine.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="min-h-12">
              <Link to="/learn">Start learning with Urinara <ArrowUpRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-12">
              <Link to="/topik">Explore TOPIK guidance</Link>
            </Button>
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeading
          align="left"
          eyebrow="Trusted external references"
          korean="학습 자료"
          title="Useful Korean-learning resources"
          description="These independent resources are selected for their direct usefulness to Korean learners. External websites have their own terms, course availability and update schedules."
        />
        <div className="mt-9 space-y-10">
          {resources.map((group, groupIndex) => (
            <div key={group.category}>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <group.icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-xl font-semibold">{group.category}</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {group.items.map((item, itemIndex) => (
                  <Reveal key={item.url} delay={(groupIndex * 2 + itemIndex) * 45}>
                    <article className="surface-card flex h-full flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="outline">{item.label}</Badge>
                        <span className="text-xs text-muted-foreground">External resource</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold">{item.name}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        Visit resource <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          align="left"
          eyebrow="Self-study roadmap"
          korean="학습 계획"
          title="A practical study path by level"
          description="Use this sequence as a guide, not an official equivalence chart. Move forward when you can understand and use the material—not only when you have finished a list."
        />
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {studyPlan.map((step, index) => (
            <Reveal key={step.level} delay={index * 60}>
              <article className="surface-card h-full p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">{step.level}</p>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.details}</p>
                <p className="mt-4 rounded-lg bg-secondary/70 px-3 py-2 text-xs font-medium">{step.focus}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeading
          align="left"
          eyebrow="Build a balanced routine"
          korean="매일 연습"
          title="A simple 45-minute Korean study session"
          description="Consistency is more useful than trying to study everything in one sitting."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { time: "10 min", title: "Vocabulary review", text: "Recall words from memory and make one sentence with each." },
            { time: "15 min", title: "Grammar and reading", text: "Study one pattern and notice it in a short passage." },
            { time: "10 min", title: "Listening", text: "Listen once for meaning, then again for details." },
            { time: "10 min", title: "Speaking or writing", text: "Describe your day aloud or write a short paragraph." },
          ].map((item, index) => (
            <Reveal key={item.title} delay={index * 50} className="surface-card p-5">
              <p className="text-sm font-semibold text-primary">{item.time}</p>
              <h3 className="mt-2 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="surface-card grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-primary">
              <BookOpen className="size-5" aria-hidden="true" />
              <p className="text-sm font-semibold">Keep learning with Urinara</p>
            </div>
            <h2 className="mt-3 text-2xl font-semibold">Turn your resource list into daily practice</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Explore structured lessons, vocabulary, grammar and practice areas on Urinara.
              Use official exam and course websites for current rules, registration and source materials.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Button asChild className="min-h-11"><Link to="/courses">Browse courses</Link></Button>
            <Button asChild variant="outline" className="min-h-11"><Link to="/vocabulary">Study vocabulary</Link></Button>
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-xl font-semibold">How this page is maintained</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Urinara is an independent learning platform and is not affiliated with or endorsed by
            the King Sejong Institute Foundation, the National Institute for International Education
            or NAVER. External links are provided for learner convenience. Course availability,
            registration windows, exam formats and policies can change; confirm current details on
            the relevant official website before making decisions.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This guide is intended as an educational starting point, not an official TOPIK syllabus
            or a guarantee of exam results. We review the resource list periodically and welcome
            corrections or suggestions.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm">
            <Link to="/topik" className="font-medium text-primary underline-offset-4 hover:underline">TOPIK guide</Link>
            <Link to="/free-korean-lessons" className="font-medium text-primary underline-offset-4 hover:underline">Free Korean lessons</Link>
            <Link to="/courses" className="font-medium text-primary underline-offset-4 hover:underline">Korean courses</Link>
          </div>
        </div>
      </Section>
    </>
  );
}
