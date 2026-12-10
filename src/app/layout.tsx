import type { Metadata, Viewport } from "next";
import { Geist, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://redfiredean.com"),
  title: {
    default: "Red Fire Dean",
    template: "%s · Red Fire Dean",
  },
  description: "Games Dean built, videos of him playing, and his reviews of everything else.",
  openGraph: { siteName: "Red Fire Dean", type: "website" },
  appleWebApp: { title: "Red Fire", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#151213",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
