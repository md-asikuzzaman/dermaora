import { NextResponse } from "next/server";

import { isValidObjectId } from "@/lib/isObjectId";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, message: "Invalid customer ID." },
      { status: 400 },
    );
  }

  try {
    const customer = await prisma.user.findFirst({
      where: { id, role: "USER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: { select: { orders: true, reviews: true } },
        orders: {
          take: 10,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            total: true,
            currency: true,
            createdAt: true,
          },
        },
      },
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, message: "Customer not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Customer details fetched successfully.",
        data: customer,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[ADMIN_CUSTOMER_GET]", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch customer details." },
      { status: 500 },
    );
  }
}
