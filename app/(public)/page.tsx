import Link from "next/link";
import {
  Search,
  CalendarDays,
  QrCode,
  Sparkles,
  ArrowRight,
  Music,
  Laptop,
  Briefcase,
  Trophy,
  Palette,
  Users,
  GraduationCap,
  UtensilsCrossed,
  HeartPulse,
  Church,
  Handshake,
  Rocket,
  Clapperboard,
  Gamepad2,
  Shirt,
  Leaf,
  Laugh,
  FlaskConical,
  BookOpen,
  Tag,
} from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EventCard } from "@/components/events/event-card";

// Category name → icon. Falls back to a tag for anything unmapped.
const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Music,
  Technology: Laptop,
  Business: Briefcase,
  Sports: Trophy,
  "Arts & Culture": Palette,
  Community: Users,
  Education: GraduationCap,
  "Food & Drink": UtensilsCrossed,
  "Health & Wellness": HeartPulse,
  Religion: Church,
  Networking: Handshake,
  "Startups & Entrepreneurship": Rocket,
  "Film & Media": Clapperboard,
  Gaming: Gamepad2,
  Fashion: Shirt,
  Environment: Leaf,
  Comedy: Laugh,
  "Science & Research": FlaskConical,
  "Literature & Writing": BookOpen,
};

// Rotating colour set so category tiles feel lively (Luma-style) while the
// rest of the UI stays neutral.
const CAT_COLORS = [
  { text: "text-rose-500", bg: "bg-rose-500/10" },
  { text: "text-amber-500", bg: "bg-amber-500/10" },
  { text: "text-emerald-500", bg: "bg-emerald-500/10" },
  { text: "text-sky-500", bg: "bg-sky-500/10" },
  { text: "text-violet-500", bg: "bg-violet-500/10" },
  { text: "text-orange-500", bg: "bg-orange-500/10" },
  { text: "text-teal-500", bg: "bg-teal-500/10" },
  { text: "text-fuchsia-500", bg: "bg-fuchsia-500/10" },
  { text: "text-indigo-500", bg: "bg-indigo-500/10" },
  { text: "text-cyan-500", bg: "bg-cyan-500/10" },
  { text: "text-pink-500", bg: "bg-pink-500/10" },
  { text: "text-lime-600", bg: "bg-lime-500/10" },
];

const FEATURES = [
  {
    icon: Search,
    title: "Discover events",
    body: "Browse and filter free events by category, location and format — no account needed.",
  },
  {
    icon: CalendarDays,
    title: "Host in minutes",
    body: "Create an event, manage registrations, and share it — all from one place.",
  },
  {
    icon: QrCode,
    title: "Digital tickets",
    body: "Every registration gets a QR ticket for fast, contactless check-in at the door.",
  },
];

export default async function LandingPage() {
  // The landing page is for first-time visitors; send signed-in users straight
  // to event discovery (like Luma).
  const session = await auth();
  if (session?.user) redirect("/events");

  const [events, categories] = await Promise.all([
    prisma.event.findMany({
      where: {
        status: "PUBLISHED",
        visibility: "PUBLIC",
        startAt: { gte: new Date() },
      },
      include: { category: { select: { name: true } } },
      orderBy: { startAt: "asc" },
      take: 4,
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
      take: 12,
    }),
  ]);

  return (
    <div className="space-y-24 pb-8">
      {/* ---------- Hero ---------- */}
      <section className="relative mx-auto flex min-h-[32rem] max-w-3xl flex-col items-center justify-center overflow-hidden px-2 text-center">
        {/* Ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/4 -z-10 h-72 w-[36rem] max-w-full -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--glow), transparent)" }}
        />

        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Free events, digital tickets
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Ukipata fom,{" "}
          <span className="bg-gradient-to-r from-primary via-orange-400 to-amber-400 bg-clip-text text-transparent">
            we tokea tu!
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          From tech meetups to run clubs and album launches — DUNDA is where great free
          events start. Discover what&apos;s happening around you, or host your own in minutes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/events/new" size="lg">
            Create your first event
          </ButtonLink>
          <ButtonLink href="/events" size="lg" variant="outline">
            Discover events
          </ButtonLink>
        </div>
      </section>

      {/* ---------- Upcoming events ---------- */}
      {events.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Happening soon</h2>
              <p className="text-sm text-muted">Upcoming events you can RSVP to right now.</p>
            </div>
            <Link
              href="/events"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Browse by category ---------- */}
      {categories.length > 0 && (
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold">Browse by category</h2>
            <p className="text-sm text-muted">Find events that match what you&apos;re into.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat, i) => {
              const Icon = CATEGORY_ICONS[cat.name] ?? Tag;
              const color = CAT_COLORS[i % CAT_COLORS.length];
              return (
                <Link key={cat.id} href={`/events?category=${cat.id}`}>
                  <Card hover className="h-full">
                    <CardBody className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color.bg}`}
                      >
                        <Icon className={`h-5 w-5 ${color.text}`} />
                      </span>
                      <span className="font-semibold leading-tight">{cat.name}</span>
                    </CardBody>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------- How it works ---------- */}
      <section className="space-y-5">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Everything you need to gather people</h2>
          <p className="mx-auto mt-1 max-w-xl text-sm text-muted">
            Discovery, hosting, and check-in — all free, all in one place.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} hover>
              <CardBody>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-[40rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--glow), transparent)" }}
        />
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Your next favourite event is{" "}
          <span className="bg-gradient-to-r from-primary via-orange-400 to-amber-400 bg-clip-text text-transparent">
            waiting
          </span>
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Join DUNDA to RSVP, get your QR ticket, and never miss what&apos;s happening around you.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/events" size="lg">
            Discover events
          </ButtonLink>
          <ButtonLink href="/signup" size="lg" variant="outline">
            Become a host
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
