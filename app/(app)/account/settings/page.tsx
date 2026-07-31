import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { Card, CardBody } from "@/components/ui/card";
import { DeleteAccountDialog } from "../delete-account-dialog";
import { ThemeSelector } from "@/components/settings/theme-selector";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { username: true },
  });
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/account"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to profile
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Settings</h1>
      </div>

      {/* Appearance */}
      <Card>
        <CardBody className="space-y-4">
          <div>
            <h2 className="font-semibold">Appearance</h2>
            <p className="text-sm text-muted">Choose how DUNDA looks on this device.</p>
          </div>
          <ThemeSelector />
        </CardBody>
      </Card>

      {/* Danger zone */}
      <Card className="border-danger/30">
        <CardBody className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-danger">Delete account</h2>
            <p className="text-sm text-muted">
              Permanently delete your account and all associated data. This cannot be undone.
            </p>
          </div>
          <DeleteAccountDialog username={user.username} />
        </CardBody>
      </Card>
    </div>
  );
}
