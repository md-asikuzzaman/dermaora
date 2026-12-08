import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import SafeImage from "@/components/SafeImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminOrders } from "@/services/admin.service";

import { OrderFilters } from "./_components/order-filters";
import { OrderActions } from "./_components/order-actions";

const PAGE_SIZE = 10;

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

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];
const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"];
const cancellationStatuses = ["REQUESTED", "APPROVED", "REJECTED", "NONE"];

type OrdersPageProps = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    status?: string;
    paymentStatus?: string;
    cancellationStatus?: string;
  }>;
};

export default function OrdersPage(props: OrdersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground">Loading orders…</div>
      }
    >
      <OrdersRenderer searchParams={props.searchParams} />
    </Suspense>
  );
}

async function OrdersRenderer({ searchParams }: OrdersPageProps) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const status =
    params.status && orderStatuses.includes(params.status)
      ? params.status
      : "all";
  const paymentStatus =
    params.paymentStatus && paymentStatuses.includes(params.paymentStatus)
      ? params.paymentStatus
      : "all";
  const cancellationStatus = cancellationStatuses.includes(
    params.cancellationStatus ?? "",
  )
    ? (params.cancellationStatus ?? "all")
    : "all";
  const apiParams = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (query) apiParams.set("q", query);
  if (status !== "all") apiParams.set("status", status);
  if (paymentStatus !== "all") apiParams.set("paymentStatus", paymentStatus);
  if (cancellationStatus !== "all") {
    apiParams.set("cancellationStatus", cancellationStatus);
  }

  const result = await getAdminOrders(apiParams);
  const orders = result.data;
  const total = result.meta?.total ?? 0;
  const totalPages = result.meta?.totalPages ?? 0;
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  const pageHref = (nextPage: number) => {
    const nextParams = new URLSearchParams();
    if (query) nextParams.set("q", query);
    if (status !== "all") nextParams.set("status", status);
    if (paymentStatus !== "all") {
      nextParams.set("paymentStatus", paymentStatus);
    }
    if (cancellationStatus !== "all") {
      nextParams.set("cancellationStatus", cancellationStatus);
    }
    if (nextPage > 1) nextParams.set("page", String(nextPage));
    const search = nextParams.toString();
    return search ? `?${search}` : "/admin/orders";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Review orders, payments, and cancellation requests.
        </p>
      </div>

      <OrderFilters
        query={query}
        status={status}
        paymentStatus={paymentStatus}
        cancellationStatus={cancellationStatus}
      />

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-28 text-center text-muted-foreground"
                >
                  {query ||
                  status !== "all" ||
                  paymentStatus !== "all" ||
                  cancellationStatus !== "all"
                    ? "No orders match these filters."
                    : "No orders yet."}
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    #{order.orderNumber}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.shippingAddress.phone}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-56">
                    <div className="flex items-center gap-2">
                      {order.items[0] && (
                        <SafeImage
                          src={order.items[0].thumbnail ?? ""}
                          alt={order.items[0].name}
                          width={40}
                          height={40}
                          className="size-10 shrink-0 rounded-md border bg-muted object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate">
                          {order.items.map((item) => item.name).join(", ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.reduce(
                            (count, item) => count + item.quantity,
                            0,
                          )}{" "}
                          units
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        paymentVariants[order.paymentStatus] ?? "secondary"
                      }
                    >
                      {order.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={statusVariants[order.status] ?? "secondary"}
                    >
                      {order.status}
                    </Badge>
                    {order.cancellationStatus === "REQUESTED" && (
                      <Badge
                        variant="outline"
                        className="ml-1 border-amber-500"
                      >
                        Cancellation requested
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">
                    {currency.format(order.total)}
                  </TableCell>
                  <TableCell className="text-right">
                    <OrderActions order={order} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {start}–{end} of {total} orders
        </span>
        {totalPages > 1 && (
          <nav aria-label="Order pages" className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              nativeButton={false}
              render={<Link href={pageHref(page - 1)} />}
            >
              Previous
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              nativeButton={false}
              render={<Link href={pageHref(page + 1)} />}
            >
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
