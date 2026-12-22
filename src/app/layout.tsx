import type { Metadata } from "next";
import { Bricolage_Grotesque, Outfit, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./interface.css";
import { AppProviders } from "@/components/providers";
import { NetworkBackground } from "@/components/visuals/network-background";
import { Navbar } from "@/components/layout/navbar";

const heroSans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-hero", display: "swap" });
const heroItalic = Fraunces({ subsets: ["latin"], style: "italic", weight: "400", variable: "--font-script", display: "swap" });
const outfit = Outfit({
  subsets: ["latin"], variable: "--font-outfit", display: "swap",
});
const displayFont = Bricolage_Grotesque({
  subsets: ["latin"], variable: "--font-display", display: "swap",
});
const jetBrainsMono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  style: "normal",
  display: "swap",
});

const siteUrl = "https://uncensoredlabs.work";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Uncensored Labs",
  title: {
    default: "Uncensored Labs | Open Model Chat",
    template: "%s | Uncensored Labs",
  },
  description:
    "Chat on Uncensored Labs without an API key, save conversations in your browser and compare AI models.",
  keywords: ["Uncensored AI", "Uncensored Labs", "AI chat", "open models"],
  authors: [{ name: "Uncensored Labs" }],
  creator: "Uncensored Labs",
  publisher: "Uncensored Labs",
  icons: { icon: [{ url: "/icon.svg?v=eye-v1", type: "image/svg+xml" }] },
  openGraph: {
    title: "Uncensored Labs | Open Model Chat",
    description: "Chat on Uncensored Labs without an API key, save conversations in your browser and compare AI models.",
    type: "website",
    url: siteUrl,
    siteName: "Uncensored Labs",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image?v=eye-v1"],
    title: "Uncensored Labs | Open Model Chat",
    description: "Chat on Uncensored Labs without an API key, save conversations in your browser and compare AI models.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${outfit.variable} ${jetBrainsMono.variable} ${displayFont.variable} ${heroSans.variable} ${heroItalic.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <NetworkBackground />
        <AppProviders>
          <Navbar />
          <div id="main-content">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}

