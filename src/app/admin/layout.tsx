import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AdminGround } from "@/components/admin/AdminGround";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/* NoFocusZoom's job (screenspace-admin): iPad Safari zooms the page when a
   field takes focus; pinning the scale stops it. Pinch-zoom still works on iOS. */
export const viewport: Viewport = { maximumScale: 1 };

// Every admin page reads the login cookie, so none of it can be prerendered.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <AdminGround />
      <Suspense fallback={<div className="text-fg-muted grid min-h-dvh place-items-center text-sm">Loading…</div>}>
        {children}
      </Suspense>
    </>
  );
}
