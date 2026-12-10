"use client";

import { ActionForm, ImageField, Label, TextArea, TextInput } from "@/components/admin/fields";
import { IMAGE_KEYS, TEXT_GROUPS } from "@/lib/site";
import { saveWords } from "../actions";

export function WordsForm({ values }: { values: Record<string, string> }) {
  return (
    <ActionForm action={saveWords}>
      {TEXT_GROUPS.map((group) => (
        <fieldset key={group.title} className="rf-card space-y-6 p-5">
          <legend className="text-fg float-left mb-1 w-full text-[17px] font-semibold tracking-[-0.01em]">{group.title}</legend>
          {group.fields.map((f) =>
            IMAGE_KEYS.has(f.key) ? (
              <div key={f.key} className="clear-both">
                <Label help={f.help}>{f.label}</Label>
                <ImageField name={f.key} defaultValue={values[f.key] || null} aspect="aspect-square" />
              </div>
            ) : (
              <label key={f.key} className="clear-both block">
                <Label help={f.help}>{f.label}</Label>
                {f.multiline ? (
                  <TextArea name={f.key} defaultValue={values[f.key]} rows={f.key === "about.body" ? 10 : 4} />
                ) : (
                  <TextInput name={f.key} defaultValue={values[f.key]} />
                )}
              </label>
            ),
          )}
        </fieldset>
      ))}
    </ActionForm>
  );
}
