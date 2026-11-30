import { prisma as db } from "@repo/db/client";
import { ActivityLevel, Climate } from "@repo/db/types"

export const getUserProfileByUserId = async (userId: string) => {
  return await db.userProfile.findUnique({
    where: {
      userId,
    },
  });
};

export const upsertUserProfileByUserId = async (
  userId: string,
  data: {
    activityLevel: ActivityLevel;
    climate: Climate;
    dietaryPreference?: string | null;
    hydrationGoal?: string | null;
  }
) => {
  return await db.userProfile.upsert({
    where: {
      userId,
    },
    update: {
      ...data,
    },
    create: {
      ...data,
      userId,
    },
  });
};
