"use client";

import type { Video } from "@/db/schema";
import { saveVideo } from "../../actions";
import { ActionForm, ChoicePicker, Label, TextArea, TextInput, Toggle } from "@/components/admin/fields";
import { SITE } from "@/lib/sites";

export function VideoForm({ video }: { video: Video }) {
  return (
    <ActionForm action={saveVideo}>
      <input type="hidden" name="id" value={video.id} />
      <Toggle name="visible" defaultChecked={video.visible} label="Show this video" />
      <label className="block">
        <Label help="Only changes it on your site, not on YouTube.">Title</Label>
        <TextInput name="title" defaultValue={video.title} required />
      </label>
      {SITE.shelves.length > 0 && (
        <div>
          <Label help="Which shelf it sits on in your Content page. Your YouTube playlists pick this on their own, but you can change it here.">
            Shelf
          </Label>
          <ChoicePicker
            name="shelf"
            defaultValue={video.shelf ?? ""}
            options={[...SITE.shelves.map((s) => ({ value: s.key, label: s.title })), { value: "", label: "No shelf" }]}
          />
        </div>
      )}
      <label className="block">
        <Label>Description</Label>
        <TextArea name="description" defaultValue={video.description} rows={6} />
      </label>
    </ActionForm>
  );
}
