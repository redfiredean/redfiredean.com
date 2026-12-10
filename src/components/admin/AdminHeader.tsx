import Link from "next/link";
import type { Route } from "next";
import { logout } from "@/app/admin/actions";
import { ArrowLeft, ExternalIcon, FlameMark } from "../icons";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-[0.5px] border-edge bg-bg-deep/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <FlameMark size={26} />
          <span className="font-display font-extrabold">
            RED FIRE <span className="text-fire">ADMIN</span>
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <a href="/" target="_blank" className="btn btn-ghost px-3 text-sm">
            <ExternalIcon size={16} /> <span className="hidden sm:inline">View site</span>
          </a>
          <form action={logout}>
            <button type="submit" className="btn btn-ghost px-3 text-sm">
              Log out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

export function AdminTitle({
  title,
  back,
  children,
}: {
  title: string;
  back?: { href: Route; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {back && (
        <Link href={back.href} className="btn btn-ghost -ml-3 mb-2 text-[0.95rem]">
          <ArrowLeft size={18} /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold">{title}</h1>
        {children}
      </div>
    </div>
  );
}
