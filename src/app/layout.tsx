import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-700-italic.css";
import "@fontsource/playfair-display/latin-800.css";
import "@fontsource/playfair-display/latin-900.css";
import "@fontsource/inter/latin-300.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "./globals.css";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Snowfall } from "@/components/Snowfall";
import { clerkEnabled } from "@/lib/session";

export const metadata: Metadata = {
  title: {
    default: "Wishing Tree — a Christmas tree full of wishes",
    template: "%s · Wishing Tree",
  },
  description:
    "Plant a tree, share one link, and let the people you love hang sealed Christmas wishes. Open them together on Christmas morning.",
};

export const viewport: Viewport = {
  themeColor: "#fbf7ee",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const page = (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Snowfall />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <SiteHeader />
        <div id="content">{children}</div>
        <SiteFooter />
        <BackgroundMusic />
      </body>
    </html>
  );

  return clerkEnabled ? <ClerkProvider>{page}</ClerkProvider> : page;
}
