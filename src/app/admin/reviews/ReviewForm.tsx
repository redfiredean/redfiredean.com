"use client";

import { startTransition } from "react";
import type { Review } from "@/db/schema";
import { createReview, deleteReview, saveReview } from "../actions";
import {
  ActionForm,
  ImageField,
  Label,
  PlatformPicker,
  StarPicker,
  TextArea,
  TextInput,
  Toggle,
} from "@/components/admin/fields";
import { TrashIcon } from "@/components/icons";

export function ReviewForm({ review }: { review?: Review }) {
  return (
    <ActionForm
      action={review ? saveReview : createReview}
      submitLabel={review ? "Save" : "Publish review"}
      extra={
        review ? (
          <button
            type="button"
            className="rf-btn rf-btn-danger"
            onClick={() => {
              if (confirm(`Delete your ${review.gameTitle} review for good?`))
                startTransition(() => deleteReview(review.id));
            }}
          >
            <TrashIcon /> Delete
          </button>
        ) : undefined
      }
    >
      {review && <input type="hidden" name="id" value={review.id} />}

      <label className="block">
        <Label>Game name</Label>
        <TextInput name="gameTitle" defaultValue={review?.gameTitle} placeholder="Like: Minecraft" required />
      </label>

      <div>
        <Label help="Upload a screenshot from the game, or its cover art. Tap the box to pick a photo.">
          Picture for your review
        </Label>
        <ImageField name="coverUrl" defaultValue={review?.coverUrl ?? null} aspect="aspect-video" />
      </div>

      <div>
        <Label>Your rating</Label>
        <StarPicker name="rating" defaultValue={review?.rating ?? 5} />
      </div>

      <div>
        <Label help="Pick the one you played it on.">Platform</Label>
        <PlatformPicker
          name="platform"
          defaultValue={review?.platform ? [review.platform] : []}
          multiple={false}
        />
      </div>

      <label className="block">
        <Label help="A sentence or two about the game, for people who've never played it.">
          What&apos;s the game about?
        </Label>
        <TextArea name="gameDescription" defaultValue={review?.gameDescription} rows={3} />
      </label>

      <label className="block">
        <Label help="What did you love? What bugged you? Would you tell a friend to play it? Leave a blank line between paragraphs.">
          Your review
        </Label>
        <TextArea name="body" defaultValue={review?.body} rows={10} required />
      </label>


      <Toggle name="visible" defaultChecked={review?.visible ?? true} label="Show this review" />
    </ActionForm>
  );
}
