import { NextRequest, NextResponse } from "next/server";

import { isValidObjectId } from "@/lib/isObjectId";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, message: "Invalid review ID." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("isApproved" in body) ||
    typeof body.isApproved !== "boolean"
  ) {
    return NextResponse.json(
      { success: false, message: "isApproved must be a boolean." },
      { status: 400 },
    );
  }

  try {
    const review = await prisma.review.update({
      where: { id },
      data: { isApproved: body.isApproved },
      select: { id: true, isApproved: true },
    });

    return NextResponse.json({
      success: true,
      message: "Review moderation updated.",
      data: review,
    });
  } catch (error) {
    console.error("[ADMIN_REVIEW_PATCH]", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to update review." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, message: "Invalid review ID." },
      { status: 400 },
    );
  }

  try {
    await prisma.review.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Review deleted.",
      data: { id },
    });
  } catch (error) {
    console.error("[ADMIN_REVIEW_DELETE]", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Review not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to delete review." },
      { status: 500 },
    );
  }
}
