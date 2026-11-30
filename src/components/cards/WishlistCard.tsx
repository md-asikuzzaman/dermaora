"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star, Trash2 } from "lucide-react";

import type { WishlistItem } from "@/types/store.types";
import { useWishlistStore } from "@/stores/wishlist.store";

interface WishlistCardProps {
  item: WishlistItem;
}

const WishlistCard = ({ item }: WishlistCardProps) => {
  const removeItem = useWishlistStore((state) => state.removeItem);

  const hasDiscount =
    item.salePrice !== null &&
    item.salePrice >= 0 &&
    item.salePrice < item.price;

  const currentPrice = hasDiscount ? item.salePrice! : item.price;

  const discount = hasDiscount
    ? Math.round(((item.price - currentPrice) / item.price) * 100)
    : 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-sm">
      {/* Image Container */}
      <Link
        href={`/products/${item.slug}`}
        aria-label={`View ${item.name}`}
        className="relative block aspect-square overflow-hidden bg-muted/50"
      >
        {item.thumbnail ? (
          <Image
            src={item.thumbnail}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Heart size={36} className="text-muted-foreground/30" />
          </div>
        )}

        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-destructive px-2 py-0.5 text-[11px] font-semibold tracking-tight text-destructive-foreground shadow-xs">
            -{discount}%
          </span>
        )}
      </Link>

      {/* Remove Wishlist Button */}
      <button
        type="button"
        onClick={() => removeItem(item.id)}
        aria-label={`Remove ${item.name} from wishlist`}
        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"
      >
        <Trash2 size={14} />
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
        {/* Product Title */}
        <Link href={`/products/${item.slug}`} className="block">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary">
            {item.name}
          </h3>
        </Link>

        {/* Footer: Price & Rating */}
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-bold text-foreground sm:text-base">
              ৳{currentPrice.toLocaleString("en-BD")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                ৳{item.price.toLocaleString("en-BD")}
              </span>
            )}
          </div>

          {item.rating !== null && (
            <div className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-foreground">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default WishlistCard;
