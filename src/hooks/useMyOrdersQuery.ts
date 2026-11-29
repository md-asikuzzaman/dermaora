import { getMyOrders } from "@/services/order.service";
import { useQuery } from "@tanstack/react-query";

export const myOrderKeys = {
  all: ["my-orders"] as const,
};

export const useMyOrdersQuery = () => {
  return useQuery({
    queryKey: myOrderKeys.all,
    queryFn: getMyOrders,
    staleTime: 2 * 60 * 1000,
  });
};
