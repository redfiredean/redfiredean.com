import type { Metadata, Viewport } from "next";
import { Geist, Poppins } from "next/font/google";
import { FocusMode } from "@/components/FocusMode";
import { SignatureBackground } from "@/components/signature-background";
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
  metadataBase: new URL("https://redfiredean.com"),
  title: { default: "Red Fire Dean", template: "%s · Red Fire Dean" },
  description: "Games Dean built, videos of him playing, and his reviews of everything else.",
  applicationName: "Red Fire Dean",
  openGraph: { siteName: "Red Fire Dean", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: "Red Fire", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#121215",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${geist.variable}`} suppressHydrationWarning>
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
