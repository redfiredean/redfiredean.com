"use client";

import { startTransition } from "react";
import type { Challenge } from "@/db/schema";
import { createChallenge, deleteChallenge, saveChallenge } from "../actions";
import {
  ActionForm,
  ImageField,
  Label,
  ListEditor,
  TextArea,
  TextInput,
  Toggle,
  VideoPicker,
  type PickableVideo,
} from "@/components/admin/fields";
import { TrashIcon } from "@/components/icons";

export function ChallengeForm({ challenge, videos }: { challenge?: Challenge; videos: PickableVideo[] }) {
  return (
    <ActionForm
      action={challenge ? saveChallenge : createChallenge}
      submitLabel={challenge ? "Save" : "Publish trick shot"}
      extra={
        challenge ? (
          <button
            type="button"
            className="rf-btn rf-btn-danger"
            onClick={() => {
              if (confirm(`Delete “${challenge.title}” for good?`)) startTransition(() => deleteChallenge(challenge.id));
            }}
          >
            <TrashIcon /> Delete
          </button>
        ) : undefined
      }
    >
      {challenge && <input type="hidden" name="id" value={challenge.id} />}

      <label className="block">
        <Label>Name of the trick shot</Label>
        <TextInput name="title" defaultValue={challenge?.title} placeholder="Like: Staircase Cup Drop" required />
      </label>

      <div>
        <Label help="The picture on its card. Skip it and the site uses a frame from your trick shot video.">Thumbnail</Label>
        <ImageField name="coverUrl" defaultValue={challenge?.coverUrl ?? null} aspect="aspect-video" />
      </div>

      <div>
        <Label help="The video of you landing it.">The trick shot</Label>
        <VideoPicker
          name="resultVideo"
          videos={videos}
          defaultId={challenge?.resultVideo ?? null}
          defaultShort={challenge?.resultShort}
          shelf="trick-shots"
        />
      </div>

      <div>
        <Label help="The video where you show how to set it up, step by step.">How-to video</Label>
        <VideoPicker
          name="howtoVideo"
          videos={videos}
          defaultId={challenge?.howtoVideo ?? null}
          defaultShort={challenge?.howtoShort}
          shelf="trick-shots"
        />
      </div>

      <label className="block">
        <Label help="What's the shot, and why is it hard? Leave a blank line between paragraphs.">Description</Label>
        <TextArea name="description" defaultValue={challenge?.description} rows={4} />
      </label>

      <div>
        <Label help="How to set it up, one step per box. Drag the grip to change the order.">Steps</Label>
        <ListEditor
          name="steps"
          defaultValue={challenge?.steps ?? []}
          addLabel="Add a step"
          placeholder="Like: Put a cup on the bottom step"
          numbered
        />
      </div>

      <div>
        <Label help="What counts and what doesn't, one rule per box.">Rules</Label>
        <ListEditor
          name="rules"
          defaultValue={challenge?.rules ?? []}
          addLabel="Add a rule"
          placeholder="Like: One throw. No do-overs."
        />
      </div>

      <Toggle name="visible" defaultChecked={challenge?.visible ?? true} label="Show this trick shot" />
    </ActionForm>
  );
}
