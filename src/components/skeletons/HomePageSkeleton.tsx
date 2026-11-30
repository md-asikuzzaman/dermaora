import { Skeleton } from "@/components/ui/skeleton";

function ProductGridSectionSkeleton({
  titleWidth = "w-28",
}: {
  titleWidth?: string;
}) {
  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <Skeleton className={`h-6 ${titleWidth} bg-neutral-200/90`} />
        <Skeleton className="h-4 w-16 bg-neutral-200/90" />
      </div>

      {/* 5-Column Product Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between rounded-xl border border-neutral-200/60 bg-white p-2.5 shadow-2xs"
          >
            {/* Product Image + Discount Badge */}
            <div className="relative">
              <Skeleton className="aspect-square w-full rounded-lg bg-neutral-200/70" />
              <Skeleton className="absolute left-2 top-2 h-4 w-9 rounded-full bg-neutral-300/80" />
            </div>

            {/* Product Metadata */}
            <div className="mt-3 space-y-2">
              <Skeleton className="h-2.5 w-24 bg-neutral-200/80" />
              <Skeleton className="h-3.5 w-full bg-neutral-200" />

              {/* Price & Strike-through Price */}
              <div className="flex items-center gap-2 pt-1">
                <Skeleton className="h-4 w-12 bg-neutral-300/80" />
                <Skeleton className="h-3 w-10 bg-neutral-200/70" />
              </div>

              {/* Stock Status & Add to Cart Button */}
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-2.5 w-12 bg-neutral-200/80" />
                <Skeleton className="h-7 w-7 rounded-md bg-neutral-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAF6F0] py-6">
      <div className="mx-auto container space-y-9 px-4 sm:px-6 lg:px-8">
        {/* 1. Hero Carousel & 4 Promo Cards */}
        <section className="space-y-4">
          <div className="relative">
            <Skeleton className="h-55 w-full rounded-2xl bg-neutral-200/80 sm:h-75 md:h-75" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className="aspect-[1.05/1] w-full rounded-xl bg-neutral-200/80"
              />
            ))}
          </div>
        </section>

        {/* 2. Full-Width Slim Promotional Banner */}
        <section>
          <Skeleton className="h-20 w-full rounded-xl bg-neutral-200/80 sm:h-24" />
        </section>

        {/* 3. Popular Brands Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36 bg-neutral-200/90" />
            <Skeleton className="h-4 w-16 bg-neutral-200/90" />
          </div>

          <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {/* Brand Card */}
            {[...Array.from({ length: 5 })].map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-neutral-200/60 bg-white"
              >
                <Skeleton className="h-28 w-full rounded-none bg-neutral-200/80" />
                <div className="flex items-center justify-between p-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-24 bg-neutral-200" />
                    <Skeleton className="h-2.5 w-20 bg-neutral-200/70" />
                  </div>
                  <Skeleton className="h-6 w-6 rounded bg-neutral-200" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Top Rated Products Section */}
        <ProductGridSectionSkeleton titleWidth="w-28" />

        {/* 5. Dual Mid-Page Promotional Banners */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-36 w-full rounded-2xl bg-neutral-200/80 sm:h-44" />
          <Skeleton className="h-36 w-full rounded-2xl bg-neutral-200/80 sm:h-44" />
        </section>

        {/* 6. Best Seller Products Section */}
        <ProductGridSectionSkeleton titleWidth="w-28" />

        {/* 7. Top Categories Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36 bg-neutral-200/90" />
            <Skeleton className="h-4 w-16 bg-neutral-200/90" />
          </div>

          <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center space-y-2.5">
                <Skeleton className="aspect-square w-full max-w-35 rounded-xl bg-neutral-200/80" />
                <Skeleton className="h-3.5 w-20 bg-neutral-200/90" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
