import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminCustomers } from "@/services/admin.service";

type CustomersPageProps = {
  searchParams: Promise<{ page?: string; q?: string }>;
};

const PAGE_SIZE = 10;

export default function CustomersPage(props: CustomersPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground">
          Loading customers…
        </div>
      }
    >
      <CustomersRenderer searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CustomersRenderer({ searchParams }: CustomersPageProps) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const apiParams = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (query) apiParams.set("q", query);

  const result = await getAdminCustomers(apiParams);
  const customers = result.data;
  const total = result.meta?.total ?? 0;
  const totalPages = result.meta?.totalPages ?? 0;
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  const pageHref = (nextPage: number) => {
    const nextParams = new URLSearchParams();
    if (query) nextParams.set("q", query);
    if (nextPage > 1) nextParams.set("page", String(nextPage));
    const search = nextParams.toString();
    return search ? `?${search}` : "/admin/customers";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
        <p className="text-sm text-muted-foreground">
          Search customer accounts and view their order history.
        </p>
      </div>

      <form className="flex max-w-lg gap-2" action="/admin/customers">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search name or email"
            className="pl-9"
            aria-label="Search customers by name or email"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Reviews</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-28 text-center text-muted-foreground"
                >
                  {query
                    ? "No customers match your search."
                    : "No customers yet."}
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <p className="font-medium">
                      {customer.name || "Unnamed customer"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {customer.email}
                    </p>
                  </TableCell>
                  <TableCell>{customer.phone || "—"}</TableCell>
                  <TableCell>{customer._count.orders}</TableCell>
                  <TableCell>{customer._count.reviews}</TableCell>
                  <TableCell>
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href={`/admin/customers/${customer.id}`} />}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {start}–{end} of {total} customers
        </span>
        {totalPages > 1 && (
          <nav aria-label="Customer pages" className="flex items-center gap-2">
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
