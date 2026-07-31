"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Ticket, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

type MenuUser = {
  name: string | null;
  email?: string | null;
};

function MenuLink({
  href,
  icon: Icon,
  children,
  onNavigate,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground hover:bg-border/50"
    >
      <Icon className="h-4 w-4 text-muted" />
      {children}
    </Link>
  );
}

/**
 * Avatar button that opens a dropdown with the user's personal/account actions
 * (tickets, profile, log out), keeping them out of the top-level nav.
 */
export function AccountMenu({
  user,
  signOutAction,
}: {
  user: MenuUser;
  signOutAction: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = user.name ?? "Account";

  // Close on Escape and on click outside.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-border/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar name={name} className="h-9 w-9" />
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-foreground">{name}</p>
            {user.email && (
              <p className="truncate text-xs text-muted">{user.email}</p>
            )}
          </div>
          <div className="my-1 border-t border-border" />

          <MenuLink href="/account/tickets" icon={Ticket} onNavigate={() => setOpen(false)}>
            My tickets
          </MenuLink>
          <MenuLink href="/account" icon={User} onNavigate={() => setOpen(false)}>
            Profile
          </MenuLink>
          <MenuLink href="/account/settings" icon={Settings} onNavigate={() => setOpen(false)}>
            Settings
          </MenuLink>

          <div className="my-1 border-t border-border" />
          <form action={signOutAction}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-border/50"
            >
              <LogOut className="h-4 w-4 text-muted" />
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
