import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/data";
import { SiteProvider } from "@/components/site-provider";
import { ToastProvider } from "@/components/toast-provider";
import { AnalyticsTracker } from "@/components/analytics-tracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: "./",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon", sizes: "96x96", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-icon",
    },
    title: {
      default: `${settings.fullName} — ${settings.roleLabel}`,
      template: `%s | ${settings.fullName}`,
    },
    description: settings.bio,
    openGraph: {
      title: `${settings.fullName} — ${settings.roleLabel}`,
      description: settings.bio,
      type: "website",
      siteName: settings.domainLabel,
    },
    twitter: {
      card: "summary_large_image",
      title: `${settings.fullName} — ${settings.roleLabel}`,
      description: settings.bio,
    },
  };
}

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  // Zero-FOUC inline script applies saved theme/design/motion before first paint
  const initScript = `
    (function () {
      try {
        var html = document.documentElement;
        var defTheme = ${JSON.stringify(settings.defaultTheme)};
        var defDesign = ${JSON.stringify(settings.defaultDesign)};
        var defMotion = ${JSON.stringify(settings.defaultMotion)};
        var allowSwitch = ${JSON.stringify(settings.allowDesignSwitch)};
        var allowMotion = ${JSON.stringify(settings.allowMotionToggle)};

        var theme = localStorage.getItem('portfolio_theme') || defTheme;
        if (theme !== 'dark' && theme !== 'light') theme = defTheme;
        html.setAttribute('data-theme', theme);

        var design = allowSwitch ? (localStorage.getItem('portfolio_design') || defDesign) : defDesign;
        if (['hybrid','mono','swiss','glass'].indexOf(design) === -1) design = defDesign;
        html.setAttribute('data-design', design);

        var savedMotion = allowMotion ? localStorage.getItem('portfolio_motion') : null;
        var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var motion = savedMotion === 'on' ? 'on' : savedMotion === 'off' ? 'off' : (prefersReduced ? 'off' : (defMotion ? 'on' : 'off'));
        html.setAttribute('data-motion', motion);
      } catch (e) {}
    })();
  `;

  return (
    <html
      lang="en"
      data-theme={settings.defaultTheme}
      data-design={settings.defaultDesign}
      data-motion={settings.defaultMotion ? "on" : "off"}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} min-h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        {/* Ambient Aurora Layer (visible in Hybrid & Glass designs) */}
        <div className="aurora-layer fixed inset-0 pointer-events-none z-0 overflow-hidden no-print" aria-hidden="true">
          <div
            className="orb-a absolute -top-32 -left-24 h-96 w-96 rounded-full blur-3xl"
            style={{ background: "rgba(62, 207, 142, 0.14)" }}
          />
          <div
            className="orb-b absolute top-1/3 -right-32 h-96 w-96 rounded-full blur-3xl"
            style={{ background: "rgba(56, 189, 248, 0.13)" }}
          />
          <div
            className="orb-a absolute -bottom-24 left-1/3 h-80 w-80 rounded-full blur-3xl"
            style={{ background: "rgba(99, 102, 241, 0.11)" }}
          />
        </div>

        <ToastProvider>
          <SiteProvider
            defaultDesign={settings.defaultDesign}
            allowDesignSwitch={settings.allowDesignSwitch}
            defaultTheme={settings.defaultTheme}
            defaultMotion={settings.defaultMotion}
            allowMotionToggle={settings.allowMotionToggle}
          >
            <AnalyticsTracker />
            <div className="relative z-10 flex flex-col min-h-screen">{children}</div>
          </SiteProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
