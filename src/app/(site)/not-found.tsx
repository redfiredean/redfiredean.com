import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="eyebrow">Red Fire</p>
      <h1 className="font-display mt-2 text-5xl font-extrabold">Game over.</h1>
      <p className="mt-4 text-lg text-text-muted">This page burned down, or it never existed.</p>
      <Link href="/" className="btn btn-primary mt-8">Back to the start</Link>
    </div>
  );
}
