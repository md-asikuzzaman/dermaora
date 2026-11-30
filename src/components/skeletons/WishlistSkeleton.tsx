import Container from "@/components/Container";
import { Skeleton } from "@/components/ui/skeleton";

interface WishlistSkeletonProps {
  count?: number;
}

export function WishlistSkeleton({ count = 4 }: WishlistSkeletonProps) {
  return (
    <main className="min-h-[70vh] bg-[#FAF6F0]">
      <Container className="px-4 py-10 sm:px-6 lg:px-8">
        {/* Header Skeleton */}
        <div className="mb-8 border-b border-border pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2.5">
              <Skeleton className="h-8 w-36 rounded-md bg-neutral-200/90" />
              <Skeleton className="h-4 w-28 rounded bg-neutral-200/75" />
            </div>
            <Skeleton className="h-4 w-16 rounded bg-neutral-200/75" />
          </div>
        </div>

        {/* Wishlist Cards Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: count }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/70 bg-white p-3.5 shadow-2xs"
            >
              {/* Product Image + Discount Badge + Delete Button */}
              <div className="relative">
                <Skeleton className="aspect-square w-full rounded-xl bg-neutral-200/75" />
                {/* Discount Pill (Top-Left) */}
                <Skeleton className="absolute left-2.5 top-2.5 h-5 w-14 rounded-full bg-neutral-300/80" />
                {/* Remove / Trash Circle Button (Top-Right) */}
                <Skeleton className="absolute right-2.5 top-2.5 h-7 w-7 rounded-full bg-neutral-200/90" />
              </div>

              {/* Card Body */}
              <div className="mt-3.5 space-y-2.5">
                {/* Product Title */}
                <Skeleton className="h-4 w-4/5 rounded bg-neutral-200" />

                {/* Rating Row */}
                <div className="flex items-center gap-1.5">
                  <Skeleton className="h-3.5 w-3.5 rounded-full bg-neutral-300/80" />
                  <Skeleton className="h-3 w-7 rounded bg-neutral-200/80" />
                </div>

                {/* Current Price + Strikethrough Original Price */}
                <div className="flex items-center gap-2 pt-0.5">
                  <Skeleton className="h-4 w-20 rounded bg-neutral-300/80" />
                  <Skeleton className="h-3 w-14 rounded bg-neutral-200/70" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
