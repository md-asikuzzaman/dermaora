import { cookies } from "next/headers";
import type { Brand, Category } from "@prisma/client";

import { getBaseUrl } from "@/services/api-utils";

export type AdminApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type AdminDashboard = {
  stats: {
    customers: number;
    orders: number;
    products: number;
    revenue: number;
  };
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    createdAt: string;
    shippingAddress: { fullName: string };
  }[];
  recentCustomers: {
    id: string;
    name: string | null;
    email: string;
    createdAt: string;
  }[];
  recentReviews: {
    id: string;
    rating: number;
    comment: string | null;
    isApproved: boolean;
    user: { name: string | null };
    product: { name: string };
  }[];
  orderStatus: { status: string; count: number }[];
  salesByDay: { label: string; total: number }[];
};

export type AdminCustomer = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  _count: { orders: number; reviews: number };
};

export type AdminCustomerDetails = AdminCustomer & {
  orders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    currency: string;
    createdAt: string;
  }[];
};

export type AdminReview = {
  id: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  user: { name: string | null; email: string };
  product: { name: string };
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    email?: string | null;
    address: string;
    city: string;
    district: string;
    postalCode?: string | null;
    note?: string | null;
  };
  items: {
    productId: string;
    name: string;
    slug: string;
    sku: string;
    thumbnail: string | null;
    price: number;
    salePrice: number | null;
    quantity: number;
    subtotal: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  paidAt: string | null;
  status: string;
  cancellationStatus: string;
  cancellationReason: string | null;
  cancellationRequestedAt: string | null;
  cancellationReviewedAt: string | null;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminCategory = Category & {
  parent: Pick<Category, "id" | "name" | "slug"> | null;
};

export class AdminApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

async function getAdminData<T>(path: string): Promise<AdminApiResponse<T>> {
  const cookieStore = await cookies();
  const response = await fetch(`${getBaseUrl()}${path}`, {
    cache: "no-store",
    headers: { cookie: cookieStore.toString() },
  });
  const result = (await response.json()) as AdminApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new AdminApiError(
      result.message || "Failed to fetch admin data.",
      response.status,
    );
  }

  return result;
}

export async function getAdminDashboard(): Promise<AdminDashboard> {
  const result = await getAdminData<AdminDashboard>("/api/admin/dashboard");
  return result.data;
}

export async function getAdminCustomers(
  params: URLSearchParams,
): Promise<AdminApiResponse<AdminCustomer[]>> {
  return getAdminData<AdminCustomer[]>(`/api/admin/customers?${params}`);
}

export async function getAdminCustomer(
  id: string,
): Promise<AdminCustomerDetails> {
  const result = await getAdminData<AdminCustomerDetails>(
    `/api/admin/customers/${encodeURIComponent(id)}`,
  );
  return result.data;
}

export async function getAdminReviews(
  params: URLSearchParams,
): Promise<AdminApiResponse<AdminReview[]>> {
  return getAdminData<AdminReview[]>(`/api/admin/reviews?${params}`);
}

export async function getAdminOrders(
  params: URLSearchParams,
): Promise<AdminApiResponse<AdminOrder[]>> {
  return getAdminData<AdminOrder[]>(`/api/admin/orders?${params}`);
}

export async function getAdminBrands(
  params: URLSearchParams,
): Promise<AdminApiResponse<Brand[]>> {
  return getAdminData<Brand[]>(`/api/admin/brands?${params}`);
}

export async function getAdminCategories(
  params: URLSearchParams,
): Promise<AdminApiResponse<AdminCategory[]>> {
  return getAdminData<AdminCategory[]>(`/api/admin/categories?${params}`);
}
