"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { profileSchema } from "@/lib/validators/profile";

export type ProfileFormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

export async function updateProfileAction(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }
  const { name, username, location, avatar } = parsed.data;

  const taken = await prisma.user.findFirst({
    where: { username, NOT: { id: userId } },
    select: { id: true },
  });
  if (taken) {
    return { errors: { username: ["That username is taken."] } };
  }

  // Interests are edited in the same form. Only persist ids that are real
  // categories, then replace the user's interest set.
  const interestIds = formData.getAll("categoryIds").map(String).filter(Boolean);
  const validCategories = interestIds.length
    ? await prisma.category.findMany({
        where: { id: { in: interestIds } },
        select: { id: true },
      })
    : [];

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name,
        username,
        location: location || null,
        avatar: avatar || null,
      },
    }),
    prisma.userInterest.deleteMany({ where: { userId } }),
    ...(validCategories.length
      ? [
          prisma.userInterest.createMany({
            data: validCategories.map((c) => ({ userId, categoryId: c.id })),
          }),
        ]
      : []),
  ]);

  revalidatePath("/account");
  revalidatePath("/account/settings");
  return { message: "Profile saved." };
}

/**
 * Permanently delete the signed-in user's account. Organizations they own and
 * events they host must be removed first (those relations have no cascade),
 * after which deleting the user cascades the rest (registrations, tickets,
 * interests, memberships, follows, event roles). Then sign out.
 */
export async function deleteAccountAction() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  await prisma.$transaction([
    prisma.organization.deleteMany({ where: { ownerId: userId } }),
    prisma.event.deleteMany({ where: { hostId: userId } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);

  await signOut({ redirectTo: "/" });
}
