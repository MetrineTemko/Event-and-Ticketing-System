"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateProfileAction, type ProfileFormState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";

type Profile = {
  name: string;
  username: string;
  location: string | null;
  avatar: string | null;
};

type Category = { id: string; name: string };

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}

export function ProfileForm({
  profile,
  categories,
  selectedInterestIds,
  onSuccess,
}: {
  profile: Profile;
  categories: Category[];
  selectedInterestIds: string[];
  onSuccess?: () => void;
}) {
  const selected = new Set(selectedInterestIds);
  const [state, action] = useActionState<ProfileFormState, FormData>(
    updateProfileAction,
    {},
  );
  const [avatar, setAvatar] = useState(profile.avatar ?? "");

  useEffect(() => {
    if (state.message) onSuccess?.();
  }, [state.message, onSuccess]);

  return (
    <form action={action} className="space-y-4">
      {state.message && (
        <p className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          {state.message}
        </p>
      )}
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" defaultValue={profile.name} required />
        <FieldError>{state.errors?.name?.[0]}</FieldError>
      </div>
      <div>
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" defaultValue={profile.username} required />
        <FieldError>{state.errors?.username?.[0]}</FieldError>
      </div>
      <div>
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          defaultValue={profile.location ?? ""}
          placeholder="e.g. Nairobi"
        />
        <FieldError>{state.errors?.location?.[0]}</FieldError>
      </div>
      <div>
        <input type="hidden" name="avatar" value={avatar} />
        <ImageUpload id="avatar" label="Avatar" value={avatar} onChange={setAvatar} />
        <FieldError>{state.errors?.avatar?.[0]}</FieldError>
      </div>
      <div>
        <Label>Interests</Label>
        <p className="mb-2 text-xs text-muted">
          Pick a few to personalize your discovery feed.
        </p>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <label key={c.id} className="cursor-pointer">
              <input
                type="checkbox"
                name="categoryIds"
                value={c.id}
                defaultChecked={selected.has(c.id)}
                className="peer sr-only"
              />
              <span className="inline-block rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary/60 hover:bg-surface-muted peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                {c.name}
              </span>
            </label>
          ))}
        </div>
      </div>
      <SaveButton />
    </form>
  );
}
