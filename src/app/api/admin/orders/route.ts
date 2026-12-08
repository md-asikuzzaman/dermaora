import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;

const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

const CANCELLATION_STATUSES = [
  "NONE",
  "REQUESTED",
  "APPROVED",
  "REJECTED",
] as const;

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 10));
  const query = params.get("q")?.trim() ?? "";
  const orderStatus = params.get("status");
  const paymentStatus = params.get("paymentStatus");
  const cancellationStatus = params.get("cancellationStatus");

  const where: Prisma.OrderWhereInput = {
    ...(ORDER_STATUSES.includes(orderStatus as (typeof ORDER_STATUSES)[number])
      ? { status: orderStatus as (typeof ORDER_STATUSES)[number] }
      : {}),
    ...(PAYMENT_STATUSES.includes(
      paymentStatus as (typeof PAYMENT_STATUSES)[number],
    )
      ? { paymentStatus: paymentStatus as (typeof PAYMENT_STATUSES)[number] }
      : {}),
    ...(CANCELLATION_STATUSES.includes(
      cancellationStatus as (typeof CANCELLATION_STATUSES)[number],
    )
      ? {
          cancellationStatus:
            cancellationStatus as (typeof CANCELLATION_STATUSES)[number],
        }
      : {}),
    ...(query
      ? {
          OR: [
            {
              orderNumber: { contains: query, mode: "insensitive" },
            },
            {
              shippingAddress: {
                is: {
                  fullName: { contains: query, mode: "insensitive" },
                },
              },
            },
            {
              shippingAddress: {
                is: { phone: { contains: query, mode: "insensitive" } },
              },
            },
            {
              shippingAddress: {
                is: { email: { contains: query, mode: "insensitive" } },
              },
            },
          ],
        }
      : {}),
  };

  try {
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        select: {
          id: true,
          orderNumber: true,
          shippingAddress: true,
          items: true,
          subtotal: true,
          deliveryFee: true,
          discount: true,
          total: true,
          currency: true,
          paymentMethod: true,
          paymentStatus: true,
          paidAt: true,
          status: true,
          cancellationStatus: true,
          cancellationReason: true,
          cancellationRequestedAt: true,
          cancellationReviewedAt: true,
          adminNote: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Orders fetched successfully.",
        data: orders,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[ADMIN_ORDERS_GET]", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders." },
      { status: 500 },
    );
  }
}
