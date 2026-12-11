import { Suspense } from "react";
import { ModalFrame, ModalSkeleton } from "@/components/Modal";

/** The modal's frame stays mounted while next/previous swap the item inside. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ModalFrame>
      <Suspense fallback={<ModalSkeleton />}>{children}</Suspense>
    </ModalFrame>
  );
}
