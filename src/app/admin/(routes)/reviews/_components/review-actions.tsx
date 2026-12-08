"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  deleteAdminReview,
  updateAdminReview,
} from "@/services/review.service";

type ReviewActionData = {
  id: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  user: { name: string | null; email: string };
  product: { name: string };
};

export function ReviewActions({ review }: { review: ReviewActionData }) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const moderate = async () => {
    try {
      setIsUpdating(true);
      await updateAdminReview(review.id, !review.isApproved);
      toast.success(
        review.isApproved ? "Review unapproved." : "Review approved.",
      );
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update review.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const remove = async () => {
    try {
      setIsDeleting(true);
      await deleteAdminReview(review.id);
      toast.success("Review deleted.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-1">
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="outline" size="icon" aria-label="View review">
              <Eye className="size-4" />
            </Button>
          }
        />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review details</DialogTitle>
            <DialogDescription>
              {review.product.name} · {review.rating} of 5 stars
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Customer: </span>
              {review.user.name || "Customer"} ({review.user.email})
            </p>
            <p>
              <span className="text-muted-foreground">Date: </span>
              {new Date(review.createdAt).toLocaleString()}
            </p>
            <p className="whitespace-pre-wrap rounded-md border bg-muted/40 p-3">
              {review.comment || "No written feedback"}
            </p>
          </div>
        </DialogContent>
      </Dialog>
      <Button
        variant="outline"
        size="sm"
        disabled={isUpdating || isDeleting}
        onClick={() => void moderate()}
      >
        {isUpdating ? "Saving..." : review.isApproved ? "Unapprove" : "Approve"}
      </Button>
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              variant="destructive"
              size="icon"
              aria-label="Delete review"
              disabled={isUpdating || isDeleting}
            >
              <Trash2 className="size-4" />
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the review for {review.product.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                void remove();
              }}
            >
              {isDeleting ? "Deleting..." : "Delete review"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
