import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  ShoppingCart,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminDashboard } from "@/services/admin.service";

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});
const dateFormat = new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" });
const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-sky-100 text-sky-800",
  SHIPPED: "bg-violet-100 text-violet-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
  RETURNED: "bg-orange-100 text-orange-800",
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground">
          Loading dashboard…
        </div>
      }
    >
      <DashboardRenderer />
    </Suspense>
  );
}

async function DashboardRenderer() {
  await connection();
  const data = await getAdminDashboard();
  const stats = [
    { title: "Customers", value: data.stats.customers, icon: Users },
    { title: "Orders", value: data.stats.orders, icon: ShoppingCart },
    { title: "Products", value: data.stats.products, icon: Boxes },
    {
      title: "Paid revenue",
      value: currency.format(data.stats.revenue),
      icon: CircleDollarSign,
    },
  ];
  const maxSales = Math.max(...data.salesByDay.map(({ total }) => total), 1);
  const statusMap = new Map(
    data.orderStatus.map(({ status, count }) => [status, count]),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Store activity and performance at a glance.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon }) => (
          <Card key={title} className="gap-3 py-4">
            <CardContent className="flex items-center justify-between px-4">
              <div>
                <p className="text-sm text-muted-foreground">{title}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
              </div>
              <div className="rounded-md bg-muted p-2.5 text-muted-foreground">
                <Icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="gap-4 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base">
              Paid sales · last 7 days
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="flex h-36 items-end gap-3">
              {data.salesByDay.map(({ label, total }, index) => (
                <div
                  key={`${label}-${index}`}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] text-muted-foreground">
                    {total > 0 ? currency.format(total) : ""}
                  </span>
                  <div
                    className="w-full rounded-t-sm bg-primary/80"
                    style={{
                      height: `${Math.max((total / maxSales) * 100, 3)}%`,
                    }}
                    title={`${label}: ${currency.format(total)}`}
                  />
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 py-4">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageCheck className="size-4 text-muted-foreground" />
              Orders by status
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2 px-4">
            {[
              "PENDING",
              "CONFIRMED",
              "PROCESSING",
              "SHIPPED",
              "DELIVERED",
              "CANCELLED",
              "RETURNED",
            ].map((status) => (
              <div
                key={status}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <span className="text-xs text-muted-foreground">
                  {status.toLowerCase()}
                </span>
                <span className="text-sm font-medium">
                  {statusMap.get(status) ?? 0}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="gap-3 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base">Recent orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            {data.recentOrders.length ? (
              data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{order.orderNumber}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.shippingAddress.fullName} ·{" "}
                      {dateFormat.format(new Date(order.createdAt))}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-medium">
                      {currency.format(order.total)}
                    </p>
                    <Badge
                      variant="secondary"
                      className={`mt-1 ${statusStyles[order.status] ?? ""}`}
                    >
                      {order.status.toLowerCase()}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No orders yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="gap-3 py-4">
          <CardHeader className="flex flex-row items-center justify-between px-4">
            <CardTitle className="text-base">New customers</CardTitle>
            <Link
              href="/admin/customers"
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              View all <ArrowUpRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            {data.recentCustomers.length ? (
              data.recentCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {customer.name || "Unnamed customer"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {customer.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {dateFormat.format(new Date(customer.createdAt))}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No customers yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="gap-3 py-4">
          <CardHeader className="flex flex-row items-center justify-between px-4">
            <CardTitle className="text-base">Recent reviews</CardTitle>
            <Link
              href="/admin/reviews"
              className="text-xs text-primary hover:underline"
            >
              Moderate
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            {data.recentReviews.length ? (
              data.recentReviews.map((review) => (
                <div key={review.id} className="space-y-1 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">
                      {review.product.name}
                    </p>
                    <Badge
                      variant={review.isApproved ? "secondary" : "outline"}
                    >
                      {review.isApproved ? "Approved" : "Pending"}
                    </Badge>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {review.user.name || "Customer"} · {review.rating}/5
                    {review.comment ? ` · ${review.comment}` : ""}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No reviews yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
