import { prisma as db } from "@repo/db/client";
import { createOrderSchema } from "@repo/zod";
import type { Request, Response } from "express";
import { AppError } from "../utils/errorClasses";
import { getOrderByIdWithItems } from "../services/db/orderServices";

export const getOrderById = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new AppError("Order ID is required", 400);

  const result = await getOrderByIdWithItems(id.toString());
  if (!result) throw new AppError("Order not found", 404);

  res.status(200).json({
    success: true,
    data: result,
  });
};

export const getAllOrders = async (_req: Request, res: Response) => {
  const orders = await db.order.findMany({
    where: {
      items: {
        some: {},
      },
    },
    include: {
      items: true,
    },
  });

  res.status(200).json({ success: true, data: orders });
};

export const createOrder = async (req: Request, res: Response) => {
  const inputs = createOrderSchema.safeParse(req.body);

  if (!inputs.success) {
    throw new AppError("Invalid inputs", 400);
  }

  const createdOrder = await db.order.create({
    data: {
        shippingAddress: inputs.data.shippingAddress,
        shippingStatus: inputs.data.shippingStatus,
        deliveryDate: inputs.data.deliveryDate,
        deliveryTime: inputs.data.deliveryTime,
        deliveryInstructions: inputs.data.deliveryInstructions,
        paymentStatus: inputs.data.paymentStatus,
        paymentMethod: inputs.data.paymentMethod,
        paymentDate: inputs.data.paymentDate,
        totalPrice: inputs.data.totalPrice,
        tax: inputs.data.tax,
        shipping: inputs.data.shipping,
        discount: inputs.data.discount,
        total: inputs.data.total,
        items: {
        create: inputs.data.products.map(
            ({
            productId,
            quantity,
            unitPrice,
            lineTotal,
            }: {
            productId: string;
            quantity: number;
            unitPrice: number;
            lineTotal: number;
            }) => ({
            productId,
            quantity,
            unitPrice,
            lineTotal,
            })
        ),
        },
    },
    include: {
        items: true,
    },
  });

  const { items: orderItems, ...order } = createdOrder;

  res.status(201).json({ success: true, data: { order, orderItems } });
};