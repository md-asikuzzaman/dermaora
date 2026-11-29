export { cn } from "cn";
import { format } from "date-fns";

export const PLACEHOLDER_IMAGE = "/images/placeholder.png";

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (date: Date) =>
  format(new Date(date), "dd MMM yyyy, hh:mm a");
