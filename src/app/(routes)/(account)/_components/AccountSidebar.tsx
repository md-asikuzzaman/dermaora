"use client";

import {
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  UserRound,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAccount } from "@/hooks/useAccount";

const navigation = [
  { label: "My Profile", href: "/profile", icon: UserRound },
  { label: "My Orders", href: "/orders", icon: Package },
  { label: "My Wishlist", href: "/wishlist", icon: Heart },
  // { label: "Settings", href: "/settings", icon: Settings },
];

const adminNavigation = {
  label: "Dashboard",
  href: "/admin",
  icon: LayoutDashboard,
};

export default function AccountSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userId = session?.user?.id;
  const isAdmin = session?.user?.role === "ADMIN";

  const { data: account, isLoading, isError } = useAccount(userId);
  const user = account?.user;

  const userNavigation = isAdmin
    ? [...navigation, adminNavigation]
    : navigation;

  const initials =
    user?.name?.trim().charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  return (
    <aside className="hidden h-fit rounded-2xl border bg-white p-5 shadow-sm lg:block">
      {/* User Info */}
      <div className="flex items-center gap-3">
        <Avatar className="size-12">
          <AvatarImage
            src={user?.image ?? undefined}
            alt={user?.name ?? "User"}
          />

          <AvatarFallback className="bg-primary/10 font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          {isLoading ? (
            <>
              <p className="text-sm font-semibold">Loading...</p>
              <p className="text-xs text-muted-foreground">Please wait</p>
            </>
          ) : isError ? (
            <>
              <p className="text-sm font-semibold">Account unavailable</p>
              <p className="truncate text-xs text-muted-foreground">
                Unable to load user information
              </p>
            </>
          ) : (
            <>
              <p className="truncate text-sm font-semibold">
                {user?.name || "Welcome!"}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </>
          )}
        </div>
      </div>

      <Separator className="my-5" />

      {/* Navigation */}
      <nav className="space-y-1">
        {userNavigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            (item.href === "/orders" && pathname.startsWith("/orders/")) ||
            (item.href === "/admin" && pathname.startsWith("/admin"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Separator className="my-5" />

      {/* Sign Out */}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
      >
        <LogOut className="size-4" />
        Sign Out
      </button>
    </aside>
  );
}
