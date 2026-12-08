import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isValidObjectId } from "@/lib/isObjectId";
import {
  AdminCustomerDetails,
  AdminApiError,
  getAdminCustomer,
} from "@/services/admin.service";

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export async function CustomerDetails({ id }: { id: string }) {
  await connection();
  if (!isValidObjectId(id)) notFound();

  let customer: AdminCustomerDetails;
  try {
    customer = await getAdminCustomer(id);
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="Back to customers"
          nativeButton={false}
          render={<Link href="/admin/customers" />}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {customer.name || "Unnamed customer"}
          </h1>
          <p className="text-sm text-muted-foreground">{customer.email}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Phone", customer.phone || "Not provided"],
          ["Customer since", new Date(customer.createdAt).toLocaleDateString()],
          ["Orders", String(customer._count.orders)],
          ["Reviews", String(customer._count.reviews)],
        ].map(([label, value]) => (
          <Card key={label} className="gap-1 py-4">
            <CardContent className="px-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 font-medium">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="gap-3 py-4">
        <CardHeader className="px-4">
          <CardTitle className="text-base">Recent orders</CardTitle>
        </CardHeader>
        <CardContent className="px-4">
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.orders.length ? (
                  customer.orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">
                        {order.orderNumber}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {order.status.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{currency.format(order.total)}</TableCell>
                      <TableCell>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      This customer has no linked orders.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
