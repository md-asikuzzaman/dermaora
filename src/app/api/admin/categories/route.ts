import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

function booleanFilter(value: string | null): boolean | undefined {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

export async function GET(request: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 10));
  const search = params.get("q")?.trim() ?? "";
  const isActive = booleanFilter(params.get("isActive"));
  const isFeatured = booleanFilter(params.get("isFeatured"));

  const where: Prisma.CategoryWhereInput = {
    ...(isActive !== undefined ? { isActive } : {}),
    ...(isFeatured !== undefined ? { isFeatured } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } },
            {
              parent: {
                is: { name: { contains: search, mode: "insensitive" } },
              },
            },
          ],
        }
      : {}),
  };

  try {
    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        include: {
          parent: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.category.count({ where }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Categories fetched successfully.",
        data: categories,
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
    console.error("[ADMIN_CATEGORIES_GET]", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch categories." },
      { status: 500 },
    );
  }
}
