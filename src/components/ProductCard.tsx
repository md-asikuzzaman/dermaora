import Link from "next/link";
import { PLACEHOLDER_IMAGE } from "@/lib/utils";
import { Product } from "@/types/product.prisma";
import SafeImage from "./SafeImage";

export default function ProductCard(product: Product) {
  const { name, slug, price, salePrice, stock, thumbnail, brand, category } =
    product;

  const hasDiscount = salePrice !== null && salePrice > 0 && salePrice < price;

  const discountPercentage = hasDiscount
    ? Math.round(((price - salePrice) / price) * 100)
    : 0;

  const displayPrice = hasDiscount ? salePrice : price;
  const inStock = stock > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-sm">
      {/* Image Container */}
      <Link
        href={`/products/${slug}`}
        className="relative block aspect-square overflow-hidden bg-white"
      >
        <SafeImage
          src={thumbnail || PLACEHOLDER_IMAGE}
          alt={name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />

        {hasDiscount && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-primary text-white px-2 py-0.5 text-[11px] font-semibold tracking-tight text-destructive-foreground shadow-xs">
            {discountPercentage}% OFF
          </span>
        )}

        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/65 backdrop-blur-[2px]">
            <span className="rounded-full border border-border bg-rose-400 px-2.5 py-1 text-xs font-medium text-black shadow-xs">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
        <div className="space-y-1">
          {/* Combined Brand & Category Meta */}
          <div className="flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
            <span className="truncate font-medium text-foreground/75">
              {brand.name}
            </span>
            <span aria-hidden="true" className="hidden md:block">
              •
            </span>
            <span className="truncate hidden md:block">{category.name}</span>
          </div>

          {/* Product Title */}
          <Link href={`/products/${slug}`} className="block">
            <h3 className="line-clamp-1 text-xs md:text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary">
              {name}
            </h3>
          </Link>
        </div>

        {/* Footer: Price & Stock Status */}
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-foreground sm:text-base">
              ৳{displayPrice.toLocaleString("en-BD")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                ৳{price.toLocaleString("en-BD")}
              </span>
            )}
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium ${
              inStock ? "text-emerald-600" : "text-destructive"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                inStock ? "bg-emerald-500" : "bg-destructive"
              }`}
            />
            {inStock ? "In stock" : "Sold out"}
          </span>
        </div>
      </div>
    </article>
  );
}
