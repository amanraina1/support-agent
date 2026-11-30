import { prisma as db } from "@repo/db/client";

function extractShortId(input: string): string | null {
  const cleaned = input.replace(/^#?ORD-?/i, "").replace(/\s/g, "").toUpperCase();
  const match = cleaned.match(/[0-9A-F]{8}$/) ?? (cleaned.length === 8 && /^[0-9A-F]+$/.test(cleaned) ? [cleaned] : null);
  return match ? match[0] : null;
}

function isFullUuid(input: string): boolean {
  const cleaned = input.replace(/\s/g, "");
  return cleaned.length >= 36 && cleaned.includes("-");
}

async function resolveOrderId(orderIdInput: string): Promise<string | null> {
  const trimmed = orderIdInput.trim();

  if (isFullUuid(trimmed)) {
    const row = await db.order.findUnique({
      where: { id: trimmed },
      select: { id: true },
    });
    return row?.id ?? null;
  }

  const shortId = extractShortId(trimmed);
  if (shortId) {
    const orders = await db.order.findMany({
      select: { id: true },
    });
    const found = orders.find(
      (o) => o.id.replace(/-/g, "").slice(-8).toUpperCase() === shortId
    );
    return found?.id ?? null;
  }

  return null;
}

export const getOrderById = async (orderId: string) => {

    const order = await db.order.findUnique({
        where: {
            id: orderId
        }
    });

    return order;
};

export const getOrderByIdWithItems = async (orderIdInput: string) => {
  const orderId = await resolveOrderId(orderIdInput);
  if (!orderId) return null;

  const orderRow = await db.order.findUnique({
    where: {
        id: orderId
    }
  });

  if (!orderRow) return null;

    const itemsRows = await db.orderItem.findMany({
        where: {
            orderId
        },
        select: {
            productId: true,
            quantity: true,
            unitPrice: true,
            lineTotal: true,
            product: {
                select: {
                    id: true,
                    name: true,
                    imageUrl: true
                }
            }
        }
    });

  const items = itemsRows.map((row: (typeof itemsRows)[number]) => ({
    productId: row.productId,
    quantity: row.quantity,
    unitPrice: row.unitPrice,
    lineTotal: row.lineTotal,
    product: row.product,
  }));

  return { order: orderRow, items };
};

export const listAllOrders = async () => {
  const orders = await db.order.findMany();
  return orders;
};