"use client";

import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  Receipt,
  Truck,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { useOrderDetailsQuery } from "@/hooks/useOrderDetailsQuery";

import SafeImage from "@/components/SafeImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatDate, formatPrice } from "@/lib/utils";
import OrderDetailsSkeleton from "./OrderDetailsSkeleton";

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "default",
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
  UNPAID: "default",
  PENDING: "secondary",
  PAID: "default",
  FAILED: "destructive",
  REFUNDED: "secondary",
};

interface Props {
  orderId: string;
}

const OrderDetails = ({ orderId }: Props) => {
  const {
    data: order,
    isPending,
    isError,
    error,
  } = useOrderDetailsQuery(orderId);

  if (isPending) {
    return <OrderDetailsSkeleton />;
  }

  if (isError || !order) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-3 p-5">
          <AlertCircle className="size-8 text-destructive" />
          <h2 className="font-semibold">Unable to load order</h2>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Order not found or something went wrong."}
          </p>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/orders" />}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Orders
          </Button>
        </CardContent>
      </Card>
    );
  }

  const address = order.shippingAddress;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-muted-foreground"
            nativeButton={false}
            render={<Link href="/orders" />}
          >
            <ArrowLeft className="mr-1.5 size-4" />
            My Orders
          </Button>

          <h1 className="text-xl font-semibold tracking-tight">
            Order Details
          </h1>
        </div>

        <Badge
          variant={statusVariants[order.status] ?? "secondary"}
          className="px-3 py-1"
        >
          {order.status}
        </Badge>
      </div>

      {/* Order overview */}
      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Receipt className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Order Number</p>
              <p className="truncate text-sm font-medium uppercase">
                #{order.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <CalendarDays className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Order Date</p>
              <p className="text-sm font-medium">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <CreditCard className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment Status</p>
              <Badge
                variant={paymentVariants[order.paymentStatus] ?? "secondary"}
                className="mt-1"
              >
                {order.paymentStatus}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main content */}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-3">
              <CardTitle className="text-base">Order Items</CardTitle>
              <span className="text-xs text-muted-foreground">
                {order.items.length}{" "}
                {order.items.length === 1 ? "item" : "items"}
              </span>
            </CardHeader>

            <CardContent className="space-y-3 px-4 pb-4">
              {order.items.map((item, index) => (
                <div key={item.productId}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                      {item.thumbnail ? (
                        <SafeImage
                          height={64}
                          width={64}
                          src={item.thumbnail}
                          alt={item.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Package className="size-6 text-muted-foreground" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-1 text-sm font-medium">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        SKU: {item.sku}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatPrice(item.salePrice ?? item.price)} ×{" "}
                        {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold">
                      {formatPrice(item.subtotal)}
                    </p>
                  </div>

                  {index !== order.items.length - 1 && (
                    <Separator className="mt-3" />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Shipping address */}
          <Card>
            <CardHeader className="p-4 pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="size-4 text-muted-foreground" />
                Shipping Address
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 px-4 pb-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <UserRound className="size-4 text-muted-foreground" />
                {address.fullName}
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="size-4 shrink-0" />
                {address.phone}
              </div>

              {address.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="size-4 shrink-0" />
                  <span className="break-all">{address.email}</span>
                </div>
              )}

              <Separator />

              <div className="space-y-1 text-sm text-muted-foreground">
                <p>{address.address}</p>
                <p>
                  {address.city}, {address.district}
                </p>
                {address.postalCode && <p>Postal Code: {address.postalCode}</p>}
              </div>

              {address.note && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium">Delivery Note</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {address.note}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cancellation details */}
          {order.cancellationStatus !== "NONE" && (
            <Card>
              <CardHeader className="p-4 pb-3">
                <CardTitle className="text-base">
                  Cancellation Information
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 px-4 pb-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge
                    variant={
                      order.cancellationStatus === "REJECTED"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {order.cancellationStatus}
                  </Badge>
                </div>

                {order.cancellationReason && (
                  <div>
                    <p className="text-xs text-muted-foreground">Reason</p>
                    <p className="mt-1 text-sm">{order.cancellationReason}</p>
                  </div>
                )}

                {order.cancellationRequestedAt && (
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Requested</span>
                    <span>{formatDate(order.cancellationRequestedAt)}</span>
                  </div>
                )}

                {order.cancellationReviewedAt && (
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">Reviewed</span>
                    <span>{formatDate(order.cancellationReviewedAt)}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Admin note */}
          {order.adminNote && (
            <Card>
              <CardContent className="p-4">
                <p className="text-sm font-medium">Order Note</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.adminNote}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5 lg:sticky lg:top-6">
          {/* Order summary */}
          <Card>
            <CardHeader className="p-4 pb-3">
              <CardTitle className="text-base">Order Summary</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 px-4 pb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatPrice(order.deliveryFee)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-green-600">
                  {formatPrice(order.discount)}
                </span>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="font-semibold">Total</span>
                <span className="text-lg font-bold">
                  {formatPrice(order.total)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Payment details */}
          <Card>
            <CardHeader className="p-4 pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="size-4 text-muted-foreground" />
                Payment Details
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 px-4 pb-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">{order.paymentMethod}</span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge
                  variant={paymentVariants[order.paymentStatus] ?? "secondary"}
                >
                  {order.paymentStatus}
                </Badge>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Paid At</span>
                <span className="text-right font-medium">
                  {order.paidAt ? formatDate(order.paidAt) : "Not paid yet"}
                </span>
              </div>

              <Separator />

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Currency</span>
                <span className="font-medium">{order.currency}</span>
              </div>
            </CardContent>
          </Card>

          {/* Order information */}
          <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3">
            <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your order status will be updated as it moves through the delivery
              process.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
