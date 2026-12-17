import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter, MobileTabBar } from "@/components/Nav";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

// Fewer font weights = fewer bytes before text looks right.
const FONT_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Manrope:wght@400;600;700&family=Noto+Sans+KR:wght@400;700&display=swap";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Urinara Academy — Learn Korean, Hangul to TOPIK II" },
      {
        name: "description",
        content:
          "Urinara Academy is a mobile-first Korean learning platform for Indian learners: Hangul, grammar, speaking practice and TOPIK preparation.",
      },
      { property: "og:title", content: "Urinara Academy — Learn Korean, Hangul to TOPIK II" },
      {
        property: "og:description",
        content:
          "Structured Korean lessons, AI practice and TOPIK prep, designed mobile-first for Indian learners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": "https://urinara.in/#organization",
          name: "Urinara Academy",
          url: "https://urinara.in/",
          description:
            "A Korean language learning platform offering Hangul, vocabulary, grammar, speaking practice and TOPIK preparation for learners, including Indian learners.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": "https://urinara.in/#person",
          name: "Sheetal Agarwal",
          url: "https://urinara.in/",
          worksFor: { "@id": "https://urinara.in/#organization" },
        }),
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.png`, type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const GTM_IDS = ["GTM-54NCKC64", "GTM-WVDS76CS"];

// Google Ads (gtag.js)
const GOOGLE_ADS_ID = "AW-18400139322";

// Meta (Facebook) Pixel
const META_PIXEL_ID = "1011006421899217";

const META_PIXEL_SCRIPT = `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

const gtmSnippet = (id: string) => `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');`;

const CLARITY_SCRIPT = `(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "ymnqoqi1ib");`;

// Speed: tracking tags (GTM x2, Meta Pixel, Clarity, Google Ads) used to start
// downloading before the page was usable. They now start once the page has
// loaded and the browser is idle, or on the visitor's first touch/scroll/key,
// whichever comes first. The same tags run, only later.
const DEFERRED_TRACKING_SCRIPT = `(function(){var started=false;
function start(){if(started)return;started=true;
${GTM_IDS.map(gtmSnippet).join("\n")}
${META_PIXEL_SCRIPT}
${CLARITY_SCRIPT}
var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}';document.head.appendChild(g);
window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');}
['pointerdown','keydown','scroll','touchstart'].forEach(function(e){addEventListener(e,start,{once:true,passive:true})});
addEventListener('load',function(){(window.requestIdleCallback||function(f){setTimeout(f,1500)})(start,{timeout:4000})});
})();`;

// Fonts load without blocking the first paint (text shows in a fallback font, then swaps).
const FONT_LOADER_SCRIPT = `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='${FONT_CSS_URL}';document.head.appendChild(l);})();`;

const ROUTES_WITH_EXPLICIT_CANONICAL = new Set([
  "/",
  "/exam-prep",
  "/certificates",
  "/free-courses",
  "/learn-korean-online",
  "/free-korean-lessons",
  "/korean-language-app",
  "/korean-degree-online",
  "/class-101-alternative",
  "/learn-korean-language",
  "/korean-classes-near-me",
  "/korean-learning-website",
  "/beginner-korean-lessons",
  "/learn-korean-online-free",
  "/interactive-korean-learning",
  "/sitemap",
  "/korean-courses-with-certificate",
  "/king-sejong-institute-alternative",
]);

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const needsCanonical = !ROUTES_WITH_EXPLICIT_CANONICAL.has(pathname);
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: FONT_LOADER_SCRIPT }} />
        <noscript>
          <link rel="stylesheet" href={FONT_CSS_URL} />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: DEFERRED_TRACKING_SCRIPT }} />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        {needsCanonical && (
          <link
            rel="canonical"
            href={`https://urinara.in${pathname === "/" ? "/" : pathname}`} 
          />
        )}
        <HeadContent />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        {GTM_IDS.map((id) => (
          <noscript key={id}>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${id}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        ))}
        {/* End Google Tag Manager (noscript) */}
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Push SPA route changes to GTM's dataLayer, Meta Pixel and Google Ads so every navigated route is tracked.
  useEffect(() => {
    const w = window as unknown as {
      dataLayer?: Record<string, unknown>[];
      fbq?: (...args: unknown[]) => void;
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      event: "page_view",
      page_path: window.location.pathname + window.location.search,
      page_title: document.title,
    });
    w.fbq?.("track", "PageView");
    w.gtag?.("event", "page_view", {
      page_path: window.location.pathname + window.location.search,
      page_title: document.title,
    });
  }, [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main" className="flex-1 pb-20 lg:pb-0">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      <StickyLearnCta />
      <MobileTabBar />
      <Toaster position="top-center" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function StickyLearnCta() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/learn") return null;
  return (
    <div className="fixed bottom-6 right-6 z-40 hidden lg:block">
      <Link
        to="/learn"
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
      >
        Continue learning
      </Link>
    </div>
  );
}
