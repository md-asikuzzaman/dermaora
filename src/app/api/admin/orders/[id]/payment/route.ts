import { NextRequest, NextResponse } from "next/server";

import { isValidObjectId } from "@/lib/isObjectId";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { updateOrderPaymentStatusSchema } from "@/schema/order.schema";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const allowedPaymentTransitions: Record<string, string[]> = {
  UNPAID: ["PAID"],
  PENDING: ["PAID"],
  PAID: ["UNPAID"],
  FAILED: [],
  REFUNDED: [],
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const authError = await requireAdmin();
    if (authError) return authError;

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID." },
        { status: 400 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    const validation = updateOrderPaymentStatusSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { paymentStatus } = validation.data;
    const order = await prisma.order.findUnique({
      where: { id },
      select: { id: true, orderNumber: true, paymentStatus: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 },
      );
    }

    if (
      !allowedPaymentTransitions[order.paymentStatus].includes(paymentStatus)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot change payment status from ${order.paymentStatus} to ${paymentStatus}.`,
        },
        { status: 400 },
      );
    }

    const result = await prisma.order.updateMany({
      where: { id, paymentStatus: order.paymentStatus },
      data: {
        paymentStatus,
        paidAt: paymentStatus === "PAID" ? new Date() : null,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment status could not be updated. It may have changed already.",
        },
        { status: 409 },
      );
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        orderNumber: true,
        paymentStatus: true,
        paidAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Payment status updated successfully.",
        data: updatedOrder,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update order payment status error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update payment status." },
      { status: 500 },
    );
  }
}
