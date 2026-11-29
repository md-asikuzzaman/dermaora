import { getOrderById } from "@/services/order.service";
import { useQuery } from "@tanstack/react-query";

export const orderDetailsKeys = {
  all: ["order-details"] as const,
  detail: (orderId: string) => [...orderDetailsKeys.all, orderId] as const,
};

export const useOrderDetailsQuery = (orderId: string) => {
  return useQuery({
    queryKey: orderDetailsKeys.detail(orderId),
    queryFn: () => getOrderById(orderId),
    enabled: !!orderId,
    staleTime: 2 * 60 * 1000,
  });
};
