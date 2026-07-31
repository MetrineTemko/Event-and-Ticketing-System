"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ProfileForm } from "./profile-form";

type Profile = {
  name: string;
  username: string;
  location: string | null;
  avatar: string | null;
};

type Category = { id: string; name: string };

export function EditProfileDialog({
  profile,
  categories,
  selectedInterestIds,
  triggerClassName,
}: {
  profile: Profile;
  categories: Category[];
  selectedInterestIds: string[];
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={triggerClassName}
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-4 w-4" />
        Edit profile
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit profile"
        description="Update your details and interests."
      >
        <ProfileForm
          profile={profile}
          categories={categories}
          selectedInterestIds={selectedInterestIds}
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
