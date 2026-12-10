import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/admin";

const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Admin-only image upload. The browser shrinks photos before sending them. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  if (!TYPES.has(file.type)) return Response.json({ error: "That isn't a picture" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Picture is too big" }, { status: 400 });

  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const blob = await put(`images/${crypto.randomUUID()}.${ext}`, file, {
    access: "public",
    contentType: file.type,
  });
  return Response.json({ url: blob.url });
}
