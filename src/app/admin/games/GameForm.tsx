"use client";

import { startTransition } from "react";
import type { Game } from "@/db/schema";
import { createGame, deleteGame, saveGame } from "../actions";
import { ActionForm, ImageField, Label, PlatformPicker, TextArea, TextInput, Toggle } from "@/components/admin/fields";
import { TrashIcon } from "@/components/icons";

export function GameForm({ game }: { game?: Game }) {
  const fromGitHub = Boolean(game?.repo);
  return (
    <ActionForm
      action={game ? saveGame : createGame}
      submitLabel={game ? "Save" : "Add game"}
      extra={
        game && !fromGitHub ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (confirm(`Delete “${game.title}” for good?`)) startTransition(() => deleteGame(game.id));
            }}
          >
            <TrashIcon size={18} /> Delete
          </button>
        ) : undefined
      }
    >
      {game && <input type="hidden" name="id" value={game.id} />}

      <Toggle name="visible" defaultChecked={game?.visible ?? true} label="Show this game" />

      <label className="block">
        <Label>Name</Label>
        <TextInput name="title" defaultValue={game?.title} required />
      </label>

      <label className="block">
        <Label help="What is it, and what makes it fun?">Description</Label>
        <TextArea name="description" defaultValue={game?.description} rows={5} />
      </label>

      <div>
        <Label help="Tap all that fit.">Platform</Label>
        <PlatformPicker name="platforms" defaultValue={game?.platforms ?? ["Browser"]} multiple />
      </div>

      <label className="block">
        <Label>Release date</Label>
        <input type="date" name="releaseDate" defaultValue={game?.releaseDate ?? ""} className="field max-w-60" />
      </label>

      <div>
        <Label help="Shows on the game's card. Without one, the site makes a title card for you.">
          Cover picture
        </Label>
        <ImageField name="coverUrl" defaultValue={game?.coverUrl ?? null} />
      </div>

      <label className="block">
        <Label
          help={
            fromGitHub
              ? "Filled in from GitHub. Only change this if the game moved."
              : "Where people play it: a website, App Store page, or TestFlight link."
          }
        >
          Play link
        </Label>
        <TextInput name="playUrl" type="url" inputMode="url" defaultValue={game?.playUrl ?? ""} />
      </label>

      {fromGitHub && (
        <p className="text-sm text-text-muted">
          From GitHub: <span className="font-mono">{game!.repo}</span>. To take it off your site, switch it
          to hidden.
        </p>
      )}
    </ActionForm>
  );
}
