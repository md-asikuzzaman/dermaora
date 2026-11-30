import Providers from "@/components/providers/Providers";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import StoreHydration from "@/components/providers/StoreHydration";
import { SessionProvider } from "next-auth/react";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SessionProvider>
          <StoreHydration />
          <Providers>{children}</Providers>
        </SessionProvider>
      </body>
    </html>
  );
}

/** SEO Configuration */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://dermaora.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  title: {
    default: "Dermaora | Authentic Skincare & Beauty Products in Bangladesh",
    template: "%s | Dermaora",
  },
  description:
    "Shop 100% authentic Korean skincare, serums, sunscreens, and beauty essentials from top brands like Cetaphil, The Ordinary, and Some By Mi with fast delivery across Bangladesh.",
  keywords: [
    "skincare Bangladesh",
    "Korean skincare BD",
    "authentic cosmetics Dhaka",
    "serum",
    "sunscreen",
    "Cetaphil",
    "The Ordinary",
  ],
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: SITE_URL,
    siteName: "Dermaora",
    title: "Dermaora | Authentic Skincare & Beauty Products in Bangladesh",
    description:
      "Shop 100% authentic Korean skincare and beauty essentials with fast delivery across Bangladesh.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dermaora | Authentic Skincare & Beauty Products",
    description:
      "Shop 100% authentic skincare and beauty essentials in Bangladesh.",
    images: ["/og-default.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};
