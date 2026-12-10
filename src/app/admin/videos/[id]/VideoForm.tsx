"use client";

import type { Video } from "@/db/schema";
import { saveVideo } from "../../actions";
import { ActionForm, Label, TextArea, TextInput, Toggle } from "@/components/admin/fields";

export function VideoForm({ video }: { video: Video }) {
  return (
    <ActionForm action={saveVideo}>
      <input type="hidden" name="id" value={video.id} />
      <Toggle name="visible" defaultChecked={video.visible} label="Show this video" />
      <label className="block">
        <Label help="Only changes it on your site, not on YouTube.">Title</Label>
        <TextInput name="title" defaultValue={video.title} required />
      </label>
      <label className="block">
        <Label>Description</Label>
        <TextArea name="description" defaultValue={video.description} rows={6} />
      </label>
    </ActionForm>
  );
}
