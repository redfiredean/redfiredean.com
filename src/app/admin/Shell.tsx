import type { ReactNode } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pt-8 pb-16">{children}</main>
    </>
  );
}
