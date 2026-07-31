import Link from "next/link";
import { Ticket } from "lucide-react";
import { auth, signOut } from "@/auth";
import { ButtonLink } from "@/components/ui/button";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/components/account-menu";
import { AuthDialog } from "@/components/auth/auth-dialog";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold transition-opacity hover:opacity-80"
        >
          <Ticket className="h-5 w-5 text-primary" />
          DUNDA
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/events" variant="ghost" size="sm">
            Discover
          </ButtonLink>
          <ButtonLink href="/orgs" variant="ghost" size="sm">
            Organizations
          </ButtonLink>

          {user && (
            <ButtonLink href="/events/new" variant="outline" size="sm">
              Create event
            </ButtonLink>
          )}

          <ThemeToggle />

          {user ? (
            <AccountMenu
              user={{ name: user.name ?? null, email: user.email }}
              signOutAction={signOutAction}
            />
          ) : (
            <AuthDialog />
          )}
        </nav>

        {/* Mobile nav */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <MobileNav
            user={user ? { name: user.name ?? null } : null}
            signOutAction={signOutAction}
          />
        </div>
      </div>
    </header>
  );
}
