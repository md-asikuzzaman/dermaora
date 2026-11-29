"use client";

import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Package,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useMyOrdersQuery } from "@/hooks/useMyOrdersQuery";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "outline",
  CONFIRMED: "secondary",
  PROCESSING: "secondary",
  SHIPPED: "default",
  DELIVERED: "default",
  CANCELLED: "destructive",
  RETURNED: "destructive",
};

const paymentVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  UNPAID: "outline",
  PENDING: "secondary",
  PAID: "default",
  FAILED: "destructive",
  REFUNDED: "secondary",
};

export default function OrdersPage() {
  const [page, setPage] = useState(1);

  const {
    data: orders,
    isPending,
    isError,
    error,
    isFetching,
  } = useMyOrdersQuery();

  const orderList = orders?.data ?? [];
  const meta = orders?.meta;

  const totalPages = meta?.totalPages ?? 1;

  if (isPending) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="space-y-3 p-6">
          <p className="font-medium">Unable to load orders</p>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Something went wrong. Please try again."}
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <ShoppingBag className="size-6 text-primary" />
          </div>

          <div className="flex-1 space-y-1">
            <h2 className="text-xl font-semibold">My Orders</h2>
            <p className="text-sm text-muted-foreground">
              Track and manage all your purchases.
            </p>
          </div>

          <Badge variant="secondary">
            {meta?.total ?? orderList.length} Orders
          </Badge>
        </CardContent>
      </Card>

      {/* Orders List */}

      {/* Orders List */}
      <div className="space-y-4">
        {orderList.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                <Package className="size-7 text-muted-foreground" />
              </div>

              <h3 className="mt-5 font-semibold">No orders yet</h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                You haven&aspos;t placed any orders yet. Explore our collection
                and find something your skin will love.
              </p>

              <Button className="mt-5">
                <Link href="/products">Explore Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          orderList.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Card className="transition-all hover:border-primary/40 hover:shadow-md">
                <CardContent className="p-5 sm:p-6">
                  {/* Header */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold uppercase">#{order.orderNumber}</h3>

                        <Badge
                          variant={statusVariants[order.status] ?? "secondary"}
                        >
                          {order.status}
                        </Badge>
                      </div>

                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {format(new Date(order.createdAt), "dd MMM yyyy")}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-muted-foreground">
                        Total Amount
                      </p>
                      <p className="text-lg font-semibold">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>

                  <Separator className="my-5" />

                  {/* Order Information */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Payment Method
                      </p>

                      <p className="flex items-center gap-2 text-sm font-medium">
                        <CreditCard className="size-4 text-muted-foreground" />
                        {order.paymentMethod}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Payment Status
                      </p>

                      <Badge
                        variant={
                          paymentVariants[order.paymentStatus] ?? "secondary"
                        }
                      >
                        {order.paymentStatus}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Items</p>

                      <p className="flex items-center gap-2 text-sm font-medium">
                        <Package className="size-4 text-muted-foreground" />
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "Item" : "Items"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      {/* Pagination */}
      {orderList.length > 0 && totalPages > 1 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-between gap-4 p-4 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              Page {meta?.page ?? page} of {totalPages}
              {isFetching && " · Updating..."}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((prev) => prev - 1)}
              >
                <ArrowLeft className="mr-2 size-4" />
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
