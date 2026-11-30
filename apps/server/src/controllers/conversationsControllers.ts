import { prisma as db } from "@repo/db/client";
import type { Request, Response } from "express";
import { AppError } from "../utils/errorClasses";
import { messageSchema } from "@repo/zod";
import { generateResponse } from "../ai";
import { getRecentConversationMessages } from "../services/db/conversationsServices";

export const listConversations = async (req: Request, res: Response) => {
  const userId = (req as Request & { user?: { id: string } }).user?.id;
  const conversations = userId
    ? await db.conversation.findMany({ where: { userId }, orderBy: {createdAt: "desc"} })
    : [];
  res.status(200).json({ success: true, data: conversations });
};

export const userQuery = async (req: Request, res: Response) => {
  const inputs = messageSchema.safeParse(req.body);

  if (!inputs.success) {
    throw new AppError(inputs.error.message ?? "Invalid inputs", 400);
  }

  let conversationId = inputs.data.conversationId;
  let userId = (req as Request & { user: { id: string } }).user?.id;

  if (!conversationId) {
    const conversation = await db.conversation.create({
        data: {
            userId
        }
    });
    conversationId = conversation.id;
  } else {
    const existingConversation = await db.conversation.findUnique({
        where: {
            id: conversationId,
        },
    });
    if (!existingConversation) {
      throw new AppError("Conversation not found", 404);
    }
  }

  const response = await generateResponse(conversationId!, inputs.data.text, userId);

  res.status(200).json({ success: true, data: response, conversationId });
};

export const getConversationMessages = async (req: Request, res: Response) => {
  const { conversationId } = req.params;
  if (!conversationId) {
    throw new AppError("Conversation ID is required", 400);
  }
  const messages = await getRecentConversationMessages(conversationId.toString());
  res.status(200).json({ success: true, data: messages });
};