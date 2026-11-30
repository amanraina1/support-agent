import type { Request, Response } from "express";
import { prisma as db } from "@repo/db/client";
import { userProfileSchema } from "@repo/zod";
import { AppError } from "../utils/errorClasses";

export const getUserProfile = async (req: Request, res: Response) => {
    const userId = (req as Request & { user: { id: string } }).user.id;

    if (!userId) {
      throw new AppError("User ID is required", 400);
    }

    const profile = await db.userProfile.findUnique({
        where: {
            userId
        }
    });

    res.status(200).json({ success: true, data: profile ?? null });
}


export const upsertUserProfile = async (req: Request, res: Response) => {
    const userId = (req as Request & { user: { id: string } }).user.id;

    if (!userId) {
      throw new AppError("User ID is required", 400);
    }

    const parsed = userProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.message, 400);
    }

    const data = parsed.data;

    const result = await db.userProfile.upsert({
        where: { userId },
        update: {
            ...data,
        },
        create: {
            ...data,
            userId,
        },
    });

    res.status(200).json({ success: true, data: result });
}