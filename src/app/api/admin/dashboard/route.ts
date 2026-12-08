import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const since = new Date();
    since.setDate(since.getDate() - 6);
    since.setHours(0, 0, 0, 0);

    const [
      customers,
      orders,
      products,
      revenue,
      recentOrders,
      recentCustomers,
      recentReviewRows,
      orderStatus,
      recentSales,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.order.count(),
      prisma.product.count(),
      prisma.order.aggregate({
        where: { paymentStatus: "PAID" },
        _sum: { total: true },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
          shippingAddress: true,
        },
      }),
      prisma.user.findMany({
        where: { role: "USER" },
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      prisma.review.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          rating: true,
          comment: true,
          isApproved: true,
          createdAt: true,
          userId: true,
          productId: true,
        },
      }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.order.findMany({
        where: { paymentStatus: "PAID", paidAt: { gte: since } },
        select: { total: true, paidAt: true },
        orderBy: { paidAt: "asc" },
      }),
    ]);

    const [reviewUsers, reviewProducts] = await Promise.all([
      prisma.user.findMany({
        where: {
          id: {
            in: [...new Set(recentReviewRows.map(({ userId }) => userId))],
          },
        },
        select: { id: true, name: true },
      }),
      prisma.product.findMany({
        where: {
          id: {
            in: [
              ...new Set(recentReviewRows.map(({ productId }) => productId)),
            ],
          },
        },
        select: { id: true, name: true },
      }),
    ]);
    const userNames = new Map(reviewUsers.map(({ id, name }) => [id, name]));
    const productNames = new Map(
      reviewProducts.map(({ id, name }) => [id, name]),
    );
    const recentReviews = recentReviewRows.map(
      ({ userId, productId, ...review }) => ({
        ...review,
        user: { name: userNames.get(userId) ?? null },
        product: { name: productNames.get(productId) ?? "Deleted product" },
      }),
    );

    const salesByDay = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(since);
      day.setDate(since.getDate() + index);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);
      const total = recentSales
        .filter(
          (sale) =>
            sale.paidAt !== null && sale.paidAt >= day && sale.paidAt < nextDay,
        )
        .reduce((sum, sale) => sum + sale.total, 0);

      return {
        label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(day),
        total,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: "Dashboard data fetched successfully.",
        data: {
          stats: {
            customers,
            orders,
            products,
            revenue: revenue._sum.total ?? 0,
          },
          recentOrders,
          recentCustomers,
          recentReviews,
          orderStatus: orderStatus.map(({ status, _count }) => ({
            status,
            count: _count._all,
          })),
          salesByDay,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[ADMIN_DASHBOARD_GET]", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch dashboard data." },
      { status: 500 },
    );
  }
}
