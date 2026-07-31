import Link from "next/link";
import {
  Building2,
  Plus,
  Settings,
  CalendarCheck,
  CalendarPlus,
  ArrowRight,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { Card, CardBody, Badge } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { EventCard } from "@/components/events/event-card";
import { EditProfileDialog } from "./edit-profile-dialog";

export const metadata = { title: "My account" };

function OrgLogo({ logo }: { logo: string | null }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 ring-primary/40 transition-shadow group-hover:ring-2">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="h-full w-full object-cover" />
      ) : (
        <Building2 className="h-5 w-5 text-primary" />
      )}
    </span>
  );
}

export default async function AccountPage() {
  const session = await auth();
  const userId = session!.user.id;
  const now = new Date();

  const [user, memberships, hostingEvents, attendedRegs, follows, categories] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: { interests: { include: { category: true } } },
      }),
      prisma.organizationMember.findMany({
        where: { userId },
        include: { organization: { select: { name: true, slug: true, logo: true } } },
      }),
      prisma.event.findMany({
        where: { hostId: userId },
        include: { category: { select: { name: true } } },
        orderBy: { startAt: "desc" },
        take: 3,
      }),
      prisma.registration.findMany({
        where: { userId, status: "CONFIRMED", event: { startAt: { lt: now } } },
        include: { event: { include: { category: { select: { name: true } } } } },
        orderBy: { event: { startAt: "desc" } },
        take: 3,
      }),
      prisma.organizationFollow.findMany({
        where: { userId },
        include: { organization: { select: { id: true, slug: true, name: true, logo: true } } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    ]);
  if (!user) return null;

  const attendedEvents = attendedRegs.map((r) => r.event);
  const selectedInterestIds = user.interests.map((i) => i.categoryId);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* ---------- Header ---------- */}
      <Card>
        <CardBody className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} src={user.avatar} className="h-16 w-16 text-lg" />
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-sm text-muted">
                @{user.username}
                {user.location ? ` · ${user.location}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <EditProfileDialog
              profile={{
                name: user.name,
                username: user.username,
                location: user.location,
                avatar: user.avatar,
              }}
              categories={categories}
              selectedInterestIds={selectedInterestIds}
            />
            <ButtonLink href="/account/settings" variant="ghost" size="sm" aria-label="Settings">
              <Settings className="h-4 w-4" />
              Settings
            </ButtonLink>
          </div>
        </CardBody>
      </Card>

      {/* ---------- Interests ---------- */}
      <Card>
        <CardBody className="space-y-3">
          <h2 className="font-semibold">Interests</h2>
          {user.interests.length === 0 ? (
            <p className="text-sm text-muted">
              No interests yet — add some via <strong>Edit profile</strong> to personalize
              your discovery feed.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {user.interests.map((i) => (
                <Badge key={i.categoryId} className="bg-primary/10 text-primary">
                  {i.category.name}
                </Badge>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* ---------- Events you're hosting ---------- */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Events you&apos;re hosting</h2>
          <ButtonLink href="/events/new" variant="outline" size="sm">
            <Plus className="h-4 w-4" />
            Create event
          </ButtonLink>
        </div>
        {hostingEvents.length === 0 ? (
          <Card>
            <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
              <CalendarPlus className="h-8 w-8 text-muted" />
              <p className="text-sm text-muted">
                You haven&apos;t hosted any events yet. Create your first one in minutes.
              </p>
              <ButtonLink href="/events/new" size="sm">
                Create event
              </ButtonLink>
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hostingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ---------- Events you've attended ---------- */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Events you&apos;ve attended</h2>
          <Link
            href="/account/tickets"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            My tickets <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {attendedEvents.length === 0 ? (
          <Card>
            <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
              <CalendarCheck className="h-8 w-8 text-muted" />
              <p className="text-sm text-muted">
                No past events yet.{" "}
                <Link href="/events" className="text-primary hover:underline">
                  Discover events
                </Link>{" "}
                to attend.
              </p>
            </CardBody>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {attendedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ---------- Organizations (two columns) ---------- */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Member of */}
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Your organizations</h2>
              <ButtonLink href="/orgs/new" variant="ghost" size="sm">
                <Plus className="h-4 w-4" />
                New
              </ButtonLink>
            </div>
            {memberships.length === 0 ? (
              <p className="text-sm text-muted">
                You don&apos;t belong to any organizations yet. Create one to host events under
                a shared page.
              </p>
            ) : (
              <ul className="space-y-1">
                {memberships.map((m) => (
                  <li key={m.organizationId}>
                    <Link
                      href={`/orgs/${m.organization.slug}`}
                      className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-muted"
                    >
                      <OrgLogo logo={m.organization.logo} />
                      <span className="min-w-0 flex-1 truncate font-medium group-hover:text-primary">
                        {m.organization.name}
                      </span>
                      <Badge className={m.role === "OWNER" ? "bg-primary/10 text-primary" : ""}>
                        {m.role.toLowerCase()}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* Following */}
        <Card>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Organizations you follow</h2>
              <Link
                href="/orgs"
                className="text-sm font-medium text-primary hover:underline"
              >
                Browse
              </Link>
            </div>
            {follows.length === 0 ? (
              <p className="text-sm text-muted">
                You&apos;re not following any organizations yet.{" "}
                <Link href="/orgs" className="text-primary hover:underline">
                  Find some to follow
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-1">
                {follows.map((f) => (
                  <li key={f.organization.id}>
                    <Link
                      href={`/orgs/${f.organization.slug}`}
                      className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-muted"
                    >
                      <OrgLogo logo={f.organization.logo} />
                      <span className="min-w-0 flex-1 truncate font-medium group-hover:text-primary">
                        {f.organization.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
