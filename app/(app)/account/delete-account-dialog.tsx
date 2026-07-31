"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { deleteAccountAction } from "./actions";

function ConfirmDeleteButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="danger" disabled={disabled || pending} className="w-full">
      {pending ? "Deleting…" : "Delete my account"}
    </Button>
  );
}

/**
 * Danger-zone control: opens a confirmation modal that requires the user to
 * type their username before the destructive server action can run.
 */
export function DeleteAccountDialog({ username }: { username: string }) {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const matches = confirmText.trim() === username;

  function close() {
    setOpen(false);
    setConfirmText("");
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        <Trash2 className="h-4 w-4" />
        Delete account
      </Button>

      <Modal open={open} onClose={close} title="Delete account">
        <div className="space-y-4">
          <div className="flex gap-3 rounded-lg border border-danger/30 bg-danger/10 p-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-danger" />
            <p className="text-sm text-foreground">
              This <strong>permanently</strong> deletes your account, your registrations
              and tickets, and any events you host or organizations you own. This cannot be
              undone.
            </p>
          </div>

          <form action={deleteAccountAction} className="space-y-4">
            <div>
              <Label htmlFor="confirm">
                Type your username <span className="font-mono text-danger">{username}</span>{" "}
                to confirm
              </Label>
              <Input
                id="confirm"
                autoComplete="off"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder={username}
              />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={close}>
                Cancel
              </Button>
              <div className="flex-1">
                <ConfirmDeleteButton disabled={!matches} />
              </div>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
}
