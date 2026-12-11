import { SITE } from "@/lib/sites";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="rf-eyebrow mx-auto">{SITE.first}</p>
      <h1 className="rf-display text-fg mt-3">Game over.</h1>
      <p className="text-fg-muted mt-4 text-base">This page burned down, or it never existed.</p>
      <Link href="/" className="rf-btn rf-btn-primary mt-8">
        Back to the start
      </Link>
    </div>
  );
}
