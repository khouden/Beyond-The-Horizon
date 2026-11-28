import type { Metadata } from "next";
import { Nunito_Sans, Outfit } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TooltipProvider } from "@/components/ui/tooltip";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://beyondthehorizon.science"),
  title: {
    default: "Beyond the Horizon — Is Earth Really Round?",
    template: "%s | Beyond the Horizon",
  },
  description:
    "Play with eight interactive scientific experiments to discover why Earth looks flat, where ships go at the horizon, how shadows measure a planet, and which way is down.",
  openGraph: {
    type: "website",
    title: "Beyond the Horizon — Discover the Shape of Our World",
    description:
      "A playful interactive science playground with eight hands-on experiments about Earth's shape.",
    siteName: "Beyond the Horizon",
  },
  twitter: {
    card: "summary_large_image",
    title: "Beyond the Horizon — Discover the Shape of Our World",
    description:
      "Eight interactive science mini-games exploring Earth's curvature, rotation, stars, and gravity.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${nunitoSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white shadow-md"
        >
          Skip to main content
        </a>
        <TooltipProvider>
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </TooltipProvider>
      </body>
    </html>
  );
}
