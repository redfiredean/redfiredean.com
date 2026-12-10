import type { ReactNode } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-[860px] flex-1 px-8 pt-12 pb-28 max-md:px-4 max-md:pt-6">{children}</main>
    </>
  );
}
