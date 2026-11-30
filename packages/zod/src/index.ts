import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  imageUrl: z.url().optional(),
});

export const signinSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
});

export const userProfileSchema = z.object({
  activityLevel: z.enum(["sedentary", "moderate", "active"]),
  climate: z.enum(["dry", "humid", "temperate"]),
  dietaryPreference: z.string().trim().optional(),
  hydrationGoal: z.string().trim().optional(),
});

export const messageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .max(1000, "Message must be less than 1000 characters"),
  conversationId: z.string().optional().nullable(),
});