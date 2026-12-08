"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CircleDollarSign,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import toast from "react-hot-toast";

import SafeImage from "@/components/SafeImage";
import { AdminOrder } from "@/services/admin.service";
import {
  reviewAdminOrderCancellation,
  updateAdminOrderPaymentStatus,
  updateAdminOrderStatus,
} from "@/services/order.service";
import {
  OrderStatusInput,
  UpdateOrderPaymentStatusInput,
} from "@/schema/order.schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DialogClose,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const nextStatuses: Partial<Record<OrderStatusInput, OrderStatusInput>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "DELIVERED",
  DELIVERED: "RETURNED",
};

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export function OrderActions({ order }: { order: AdminOrder }) {
  const router = useRouter();
  const [isWorking, setIsWorking] = useState(false);
  const nextStatus = nextStatuses[order.status as OrderStatusInput];
  const canUpdatePaymentStatus = ["UNPAID", "PENDING", "PAID"].includes(
    order.paymentStatus,
  );
  const nextPaymentStatus: UpdateOrderPaymentStatusInput["paymentStatus"] =
    order.paymentStatus === "PAID" ? "UNPAID" : "PAID";

  const advanceStatus = async () => {
    if (!nextStatus) return;
    try {
      setIsWorking(true);
      await updateAdminOrderStatus(order.id, { status: nextStatus });
      toast.success(`Order marked ${nextStatus.toLowerCase()}.`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update order.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const reviewCancellation = async (action: "APPROVE" | "REJECT") => {
    try {
      setIsWorking(true);
      await reviewAdminOrderCancellation(order.id, { action });
      toast.success(
        action === "APPROVE"
          ? "Cancellation approved and order cancelled."
          : "Cancellation request rejected.",
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to review cancellation request.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const updatePaymentStatus = async (
    paymentStatus: UpdateOrderPaymentStatusInput["paymentStatus"],
  ) => {
    try {
      setIsWorking(true);
      await updateAdminOrderPaymentStatus(order.id, { paymentStatus });
      toast.success(`Payment marked ${paymentStatus.toLowerCase()}.`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update payment status.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-1">
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="outline" size="sm">
              Details
            </Button>
          }
        />
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order #{order.orderNumber}</DialogTitle>
            <DialogDescription>
              Placed {new Date(order.createdAt).toLocaleString()} ·{" "}
              {order.paymentMethod} / {order.paymentStatus}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 text-sm">
            <section className="space-y-2">
              <h3 className="font-medium">Items</h3>
              <div className="divide-y rounded-md border">
                {order.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.sku}`}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <SafeImage
                        src={item.thumbnail ?? ""}
                        alt={item.name}
                        width={48}
                        height={48}
                        className="size-12 shrink-0 rounded-md border bg-muted object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          SKU: {item.sku} ·{" "}
                          {currency.format(item.salePrice ?? item.price)} ×{" "}
                          {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-medium">
                      {currency.format(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="space-y-1 text-right text-xs text-muted-foreground">
                <p>Subtotal: {currency.format(order.subtotal)}</p>
                <p>Delivery: {currency.format(order.deliveryFee)}</p>
                <p>Discount: {currency.format(order.discount)}</p>
                <p className="text-sm font-semibold text-foreground">
                  Total: {currency.format(order.total)}
                </p>
              </div>
            </section>

            <section className="space-y-1">
              <h3 className="font-medium">Shipping address</h3>
              <p>{order.shippingAddress.fullName}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.phone}
                {order.shippingAddress.email
                  ? ` · ${order.shippingAddress.email}`
                  : ""}
              </p>
              <p className="text-muted-foreground">
                {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.district}
                {order.shippingAddress.postalCode
                  ? ` ${order.shippingAddress.postalCode}`
                  : ""}
              </p>
              {order.shippingAddress.note && (
                <p className="text-muted-foreground">
                  Delivery note: {order.shippingAddress.note}
                </p>
              )}
            </section>

            {order.cancellationStatus !== "NONE" && (
              <section className="space-y-2 rounded-md border p-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium">Cancellation</h3>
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
                  <p className="text-muted-foreground">
                    Reason: {order.cancellationReason}
                  </p>
                )}
                {order.cancellationStatus === "REQUESTED" && (
                  <div className="flex justify-end gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isWorking}
                      onClick={() => void reviewCancellation("REJECT")}
                    >
                      Reject request
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            size="sm"
                            disabled={isWorking}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            Approve cancellation
                          </Button>
                        }
                      />
                      <AlertDialogContent className="gap-5 sm:max-w-md">
                        <AlertDialogHeader>
                          <div className="flex items-start gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                              <TriangleAlert className="size-5" />
                            </div>
                            <div className="space-y-1">
                              <AlertDialogTitle>
                                Approve cancellation?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                The order will be cancelled and its item stock
                                restored.
                              </AlertDialogDescription>
                            </div>
                          </div>
                        </AlertDialogHeader>
                        <div className="rounded-lg border bg-muted/30 p-3">
                          <p className="text-xs text-muted-foreground">Order</p>
                          <p className="mt-1 font-medium">
                            #{order.orderNumber}
                          </p>
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel disabled={isWorking}>
                            Keep order
                          </AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-white hover:bg-destructive/90"
                            disabled={isWorking}
                            onClick={(event) => {
                              event.preventDefault();
                              void reviewCancellation("APPROVE");
                            }}
                          >
                            Approve cancellation
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </section>
            )}

            {order.adminNote && (
              <section className="space-y-1">
                <h3 className="font-medium">Admin note</h3>
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {order.adminNote}
                </p>
              </section>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {canUpdatePaymentStatus && (
        <Dialog>
          <DialogTrigger
            render={
              <Button variant="outline" size="sm" disabled={isWorking}>
                Mark {nextPaymentStatus.toLowerCase()}
              </Button>
            }
          />
          <DialogContent className="gap-5 sm:max-w-md">
            <DialogHeader>
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CircleDollarSign className="size-5" />
                </div>
                <div className="space-y-1">
                  <DialogTitle>
                    Mark payment {nextPaymentStatus.toLowerCase()}?
                  </DialogTitle>
                  <DialogDescription>
                    {nextPaymentStatus === "PAID"
                      ? "Confirm that payment was received. This updates the order record only; it does not process a charge."
                      : "This updates the order record only; it does not issue a refund or reverse a payment."}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-3 text-sm">
              <span className="text-muted-foreground">
                Order #{order.orderNumber}
              </span>
              <span className="font-medium">
                {currency.format(order.total)}
              </span>
            </div>
            <DialogFooter>
              <DialogClose
                render={
                  <Button variant="outline" disabled={isWorking}>
                    Keep current status
                  </Button>
                }
              />
              <DialogClose
                render={
                  <Button
                    disabled={isWorking}
                    onClick={() => void updatePaymentStatus(nextPaymentStatus)}
                  >
                    Mark {nextPaymentStatus.toLowerCase()}
                  </Button>
                }
              />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {order.cancellationStatus !== "REQUESTED" &&
        nextStatus &&
        (nextStatus === "RETURNED" ? (
          <Dialog>
            <DialogTrigger
              render={
                <Button size="sm" disabled={isWorking}>
                  Mark returned
                </Button>
              }
            />
            <DialogContent className="gap-5 sm:max-w-md">
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <RotateCcw className="size-5" />
                  </div>
                  <div className="space-y-1">
                    <DialogTitle>Confirm returned status</DialogTitle>
                    <DialogDescription>
                      This records the order as returned. It does not change
                      payment or inventory.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Order</p>
                <p className="mt-1 font-medium">#{order.orderNumber}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="default">DELIVERED</Badge>
                  <ArrowRight className="size-4 text-muted-foreground" />
                  <Badge variant="destructive">RETURNED</Badge>
                </div>
              </div>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button variant="outline" disabled={isWorking}>
                      Cancel
                    </Button>
                  }
                />
                <DialogClose
                  render={
                    <Button
                      disabled={isWorking}
                      onClick={() => void advanceStatus()}
                    >
                      Confirm return
                    </Button>
                  }
                />
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : (
          <Button
            size="sm"
            disabled={isWorking}
            onClick={() => void advanceStatus()}
          >
            {isWorking ? "Saving…" : `Mark ${nextStatus.toLowerCase()}`}
          </Button>
        ))}
    </div>
  );
}
