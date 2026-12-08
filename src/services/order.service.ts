import type {
  CreateOrderInput,
  ReviewCancellationInput,
  UpdateOrderPaymentStatusInput,
  UpdateOrderStatusInput,
} from "@/schema/order.schema";
import { OrderDetails } from "@/types/order.types";
import type { Order } from "@prisma/client";
import { getBaseUrl, handleResponse } from "./api-utils";

export interface CreatedOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: "COD" | "STRIPE";
  paymentStatus: string;
  total: number;
  createdAt: string;
}

/** Create a new order */
export async function createOrder(
  data: CreateOrderInput,
): Promise<CreatedOrder> {
  const response = await fetch(`${getBaseUrl()}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: JSON.stringify(data),
  });

  return handleResponse<CreatedOrder>(response);
}

/** Get logged-in user's orders */
export async function getMyOrders(): Promise<ApiResponse<Order[]>> {
  const response = await fetch(`${getBaseUrl()}/api/orders`, {
    cache: "no-store",
    credentials: "include",
  });

  const result: ApiResponse<Order[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch products");
  }

  return result;
}

export async function getOrderById(orderId: string): Promise<OrderDetails> {
  const response = await fetch(`${getBaseUrl()}/api/orders/${orderId}`, {
    cache: "no-store",
    credentials: "include",
  });

  return handleResponse<OrderDetails>(response);
}

export async function updateAdminOrderStatus(
  orderId: string,
  payload: UpdateOrderStatusInput,
): Promise<unknown> {
  const response = await fetch(
    `${getBaseUrl()}/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );

  return handleResponse<unknown>(response);
}

export async function updateAdminOrderPaymentStatus(
  orderId: string,
  payload: UpdateOrderPaymentStatusInput,
): Promise<unknown> {
  const response = await fetch(
    `${getBaseUrl()}/api/admin/orders/${encodeURIComponent(orderId)}/payment`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );

  return handleResponse<unknown>(response);
}

export async function reviewAdminOrderCancellation(
  orderId: string,
  payload: ReviewCancellationInput,
): Promise<unknown> {
  const response = await fetch(
    `${getBaseUrl()}/api/orders/${encodeURIComponent(orderId)}/cancellation`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );

  return handleResponse<unknown>(response);
}
