import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "../globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { TransitionProvider } from "@/components/Transition";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { LangProvider } from "@/components/LangProvider";
import { LANGS, SITE } from "@/lib/data";
import { getI18n } from "@/lib/lang-server";

const display = Big_Shoulders({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-big-shoulders",
  display: "swap",
});
const sans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-instrument",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang, d } = await getI18n();
  return {
    metadataBase: new URL(SITE.url),
    title: { default: d.meta.title, template: `%s · Heredeu Gold Gym ${lang === "en" ? "Oradea" : "Oradea"}` },
    description: d.meta.description,
    alternates: { canonical: lang === "en" ? "/en" : "/", languages: { ro: "/", en: "/en" } },
    openGraph: { locale: lang === "en" ? "en_GB" : "ro_RO", type: "website", siteName: "Heredeu Gold Gym" },
    robots: { index: false, follow: false }, // demo build — remove for production
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0a08",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, d } = await getI18n();
  return (
    <html lang={lang} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
        >
          {d.skip}
        </a>
        <LangProvider lang={lang}>
          <SmoothScroll />
          <RevealObserver />
          <TransitionProvider>
            <Header />
            <main id="main">{children}</main>
            <Footer />
          </TransitionProvider>
        </LangProvider>
      </body>
    </html>
  );
}
