import { prisma as db } from "@repo/db/client";
import { Sender } from "@repo/db/types"

export const getRecentConversationMessages = async (conversationId: string) => {

    const messages = await db.message.findMany({
        where: {
            conversationId,
        },
        orderBy: {
            createdAt: "asc",
        },
        take: 10,
    });
    return messages;
};

export const saveUserAndAssistantMessage = async (
  conversationId: string,
  userMessage: string,
  assistantMessage: string
) => {
  await db.$transaction(async (tx) => {
    await tx.message.create({
      data: {
        conversationId,
        sender: Sender.user,
        text: userMessage,
      },
    });
    await tx.message.create({
      data: {
        conversationId,
        sender: Sender.assistant,
        text: assistantMessage,
      },
    });
  });
};