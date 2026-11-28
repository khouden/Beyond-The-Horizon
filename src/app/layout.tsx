import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TooltipProvider } from "@/components/ui/tooltip";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://beyondthehorizon.science"),
  title: {
    default: "Beyond the Horizon — Discover the Shape of Our World",
    template: "%s | Beyond the Horizon",
  },
  description:
    "Explore eight interactive scientific experiments that reveal Earth's curvature, gravity, rotation, and shape through animations, observations, and mathematics.",
  openGraph: {
    type: "website",
    title: "Beyond the Horizon — Discover the Shape of Our World",
    description:
      "An interactive digital science museum demonstrating Earth's shape through eight hands-on experiments, 3D models, and geometry.",
    siteName: "Beyond the Horizon",
  },
  twitter: {
    card: "summary_large_image",
    title: "Beyond the Horizon — Discover the Shape of Our World",
    description:
      "Explore eight interactive scientific experiments that reveal Earth's curvature, gravity, rotation, and shape.",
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
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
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
