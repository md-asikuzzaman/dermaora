import { ProductReviewsResponse } from "@/types/product-reviews.prisma";
import { getBaseUrl, handleResponse } from "./api-utils";

/** Get product reviews by slug */
export async function getReviewsBySlug(
  slug: string,
  page = 1,
  limit = 2,
): Promise<ProductReviewsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    `${getBaseUrl()}/api/products/slug/${encodeURIComponent(slug)}/reviews?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  const result: ProductReviewsResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong");
  }

  return result;
}

export async function updateAdminReview(
  reviewId: string,
  isApproved: boolean,
): Promise<{ id: string; isApproved: boolean }> {
  const response = await fetch(
    `${getBaseUrl()}/api/admin/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isApproved }),
    },
  );

  return handleResponse<{ id: string; isApproved: boolean }>(response);
}

export async function deleteAdminReview(
  reviewId: string,
): Promise<{ id: string }> {
  const response = await fetch(
    `${getBaseUrl()}/api/admin/reviews/${encodeURIComponent(reviewId)}`,
    { method: "DELETE", credentials: "include" },
  );

  return handleResponse<{ id: string }>(response);
}
