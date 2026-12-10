import { AdminBody, AdminTitle } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { Shell } from "../../Shell";
import { ReviewForm } from "../ReviewForm";

export default async function NewReview() {
  await requireAdmin();
  return (
    <Shell>
      <AdminTitle title="New review" back={{ href: "/admin/reviews", label: "Reviews" }} />
      <AdminBody>
        <ReviewForm />
      </AdminBody>
    </Shell>
  );
}
