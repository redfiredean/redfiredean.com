import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Geist, Poppins } from "next/font/google";
import { FocusMode } from "@/components/FocusMode";
import { SignatureBackground } from "@/components/signature-background";
import { SITE } from "@/lib/sites";
import "./globals.css";

/* ScreenSpace's pair, at ScreenSpace's weights: Poppins carries display AND
   body (the kit's body is `font-display`), Geist is the text face. */
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: SITE.first, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#121215",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-site={SITE.id}
      className={`${poppins.variable} ${geist.variable}`}
      // The site's colour dials (lib/sites.ts): empty for Dean, blue for Devon.
      style={SITE.cssVars as CSSProperties}
      suppressHydrationWarning
    >
      <head>
        {/* Gates the staged entrances (red-fire.css): without JS nothing hides. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <SignatureBackground />
        <FocusMode />
        {children}
      </body>
    </html>
  );
}
