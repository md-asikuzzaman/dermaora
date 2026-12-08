import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminReviews } from "@/services/admin.service";

import { ReviewActions } from "./_components/review-actions";

const PAGE_SIZE = 10;

type ReviewsPageProps = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    rating?: string;
    status?: string;
  }>;
};

export default function ReviewsPage(props: ReviewsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground">
          Loading reviews…
        </div>
      }
    >
      <ReviewsRenderer searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ReviewsRenderer({ searchParams }: ReviewsPageProps) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const parsedRating = Number(params.rating);
  const rating =
    Number.isInteger(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? parsedRating
      : undefined;
  const status =
    params.status === "approved" || params.status === "pending"
      ? params.status
      : "all";
  const apiParams = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (query) apiParams.set("q", query);
  if (rating) apiParams.set("rating", String(rating));
  if (status !== "all") apiParams.set("status", status);

  const result = await getAdminReviews(apiParams);
  const reviews = result.data;
  const total = result.meta?.total ?? 0;
  const totalPages = result.meta?.totalPages ?? 0;
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  const pageHref = (nextPage: number) => {
    const nextParams = new URLSearchParams();
    if (query) nextParams.set("q", query);
    if (rating) nextParams.set("rating", String(rating));
    if (status !== "all") nextParams.set("status", status);
    if (nextPage > 1) nextParams.set("page", String(nextPage));
    const search = nextParams.toString();
    return search ? `?${search}` : "/admin/reviews";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
        <p className="text-sm text-muted-foreground">
          Review customer feedback and moderate product reviews.
        </p>
      </div>

      <form
        action="/admin/reviews"
        className="grid gap-2 sm:grid-cols-[minmax(15rem,1fr)_9rem_9rem_auto]"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search reviews, customers, products"
            className="pl-9"
            aria-label="Search reviews"
          />
        </div>
        <Select name="rating" defaultValue={rating ? String(rating) : "all"}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All ratings" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ratings</SelectItem>
            {[5, 4, 3, 2, 1].map((value) => (
              <SelectItem key={value} value={String(value)}>
                {value} stars
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select name="status" defaultValue={status}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All reviews" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All reviews</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit">Filter</Button>
      </form>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-28 text-center text-muted-foreground"
                >
                  {query || rating || status !== "all"
                    ? "No reviews match these filters."
                    : "No reviews yet."}
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell>
                    <p className="font-medium">
                      {review.user.name || "Customer"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {review.user.email}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-48 truncate">
                    {review.product.name}
                  </TableCell>
                  <TableCell>
                    <span aria-label={`${review.rating} out of 5 stars`}>
                      {"★".repeat(review.rating)}
                      <span className="text-muted-foreground">
                        {"★".repeat(5 - review.rating)}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="max-w-72">
                    <p className="line-clamp-2 text-sm">
                      {review.comment || "No written feedback"}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={review.isApproved ? "secondary" : "outline"}
                    >
                      {review.isApproved ? "Approved" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <ReviewActions review={review} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {start}–{end} of {total} reviews
        </span>
        {totalPages > 1 && (
          <nav aria-label="Review pages" className="flex items-center gap-2">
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
