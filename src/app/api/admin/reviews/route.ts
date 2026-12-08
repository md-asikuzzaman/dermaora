import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 10));
  const query = params.get("q")?.trim() ?? "";
  const ratingValue = Number(params.get("rating"));
  const rating =
    Number.isInteger(ratingValue) && ratingValue >= 1 && ratingValue <= 5
      ? ratingValue
      : undefined;
  const status = params.get("status");
  const where = {
    ...(rating ? { rating } : {}),
    ...(status === "approved" || status === "pending"
      ? { isApproved: status === "approved" }
      : {}),
    ...(query
      ? {
          OR: [
            { comment: { contains: query, mode: "insensitive" as const } },
            {
              user: {
                is: {
                  name: { contains: query, mode: "insensitive" as const },
                },
              },
            },
            {
              user: {
                is: {
                  email: { contains: query, mode: "insensitive" as const },
                },
              },
            },
            {
              product: {
                is: {
                  name: { contains: query, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {}),
  };

  try {
    const [reviewRows, total] = await Promise.all([
      prisma.review.findMany({
        where,
        select: {
          id: true,
          rating: true,
          comment: true,
          isApproved: true,
          createdAt: true,
          userId: true,
          productId: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);
    const [users, products] = await Promise.all([
      prisma.user.findMany({
        where: {
          id: { in: [...new Set(reviewRows.map(({ userId }) => userId))] },
        },
        select: { id: true, name: true, email: true },
      }),
      prisma.product.findMany({
        where: {
          id: {
            in: [...new Set(reviewRows.map(({ productId }) => productId))],
          },
        },
        select: { id: true, name: true },
      }),
    ]);
    const userMap = new Map(users.map((user) => [user.id, user]));
    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );
    const reviews = reviewRows.map(({ userId, productId, ...review }) => ({
      ...review,
      user: userMap.get(userId) ?? { name: null, email: "Unavailable" },
      product: {
        name: productMap.get(productId)?.name ?? "Deleted product",
      },
    }));

    return NextResponse.json(
      {
        success: true,
        message: "Reviews fetched successfully.",
        data: reviews,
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
    console.error("[ADMIN_REVIEWS_GET]", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch reviews." },
      { status: 500 },
    );
  }
}
