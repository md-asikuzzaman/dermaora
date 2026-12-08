"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { VisibilityToggle } from "@/components/admin/visibility-toggle";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

import { deleteBrand, updateBrand } from "@/services/brand.service";

import {
  updateBrandSchema,
  type UpdateBrandInput,
} from "@/schema/brand.schema";
import { GalleryImageField } from "@/components/gallery/gallery-image-field";
import type { Brand } from "@prisma/client";
import { Textarea } from "@/components/ui/textarea";

type BrandActionsProps = {
  brand: Brand;
};

export function BrandActions({ brand }: BrandActionsProps) {
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<UpdateBrandInput>({
    resolver: zodResolver(updateBrandSchema),
    defaultValues: {
      name: brand.name,
      slug: brand.slug,
      logo: brand.logo ?? "",
      thumbnail: brand.thumbnail ?? "",
      isActive: brand.isActive,
      isFeatured: brand.isFeatured,
      description: brand.description ?? "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = form;

  const slug = useWatch({
    control,
    name: "slug",
  });

  const handleNameChange = (value: string) => {
    setValue("name", value, { shouldValidate: true });

    const generatedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    setValue("slug", generatedSlug, { shouldValidate: true });
  };

  const onSubmit = async (values: UpdateBrandInput) => {
    try {
      await updateBrand(brand.id, {
        ...values,
        name: values.name?.trim(),
        slug: values.slug?.trim(),
        logo: values.logo?.trim() || null,
      });

      toast.success("Brand updated successfully");

      setEditOpen(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update brand",
      );
    }
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      await deleteBrand(brand.id);

      toast.success("Brand deleted successfully");

      setDeleteOpen(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete brand",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDialogChange = (open: boolean) => {
    setEditOpen(open);

    if (open) {
      reset({
        name: brand.name,
        slug: brand.slug,
        logo: brand.logo ?? "",
        thumbnail: brand.thumbnail ?? "",
        isActive: brand.isActive,
        isFeatured: brand.isFeatured,
        description: brand.description ?? "",
      });
    }
  };

  return (
    <div className="flex items-center justify-end gap-1">
      {/* Edit Brand */}
      <Dialog open={editOpen} onOpenChange={handleDialogChange}>
        <DialogTrigger
          render={
            <Button variant="outline" size="icon" aria-label="Edit brand">
              <Pencil className="size-4" />
            </Button>
          }
        />

        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Edit brand</DialogTitle>
              <DialogDescription>
                Update the brand details, imagery, and visibility.
              </DialogDescription>
            </DialogHeader>

            <section className="space-y-4 rounded-lg border p-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold">Brand information</h3>
                <p className="text-xs text-muted-foreground">
                  Brand name, URL, and customer-facing description.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {/* Name */}
                <div className="grid gap-2">
                  <Label htmlFor={`name-${brand.id}`}>Brand Name</Label>

                  <Input
                    id={`name-${brand.id}`}
                    placeholder="CeraVe"
                    {...register("name", {
                      onChange: (event) => handleNameChange(event.target.value),
                    })}
                    disabled={isSubmitting}
                  />

                  {errors.name && (
                    <p className="text-sm text-destructive">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Slug */}
                <div className="grid gap-2">
                  <Label htmlFor={`slug-${brand.id}`}>Brand Slug</Label>

                  <Input
                    id={`slug-${brand.id}`}
                    placeholder="cerave"
                    {...register("slug")}
                    disabled={isSubmitting}
                  />

                  {errors.slug && (
                    <p className="text-sm text-destructive">
                      {errors.slug.message}
                    </p>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Your brand URL: /{slug || "your-brand"}
                  </p>
                </div>

                {/* Brand Description */}
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor={`description-${brand.id}`}>Description</Label>

                  <Textarea
                    id={`description-${brand.id}`}
                    placeholder="Enter brand description..."
                    {...register("description")}
                    disabled={isSubmitting}
                  />

                  {errors.description && (
                    <p className="text-xs text-destructive">
                      {errors.description.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section className="space-y-3 rounded-lg border p-4">
              <h3 className="text-sm font-semibold">Brand images</h3>
              <div className="grid gap-4">
                {/* Brand Thumbnail */}
                <Controller
                  control={control}
                  name="thumbnail"
                  render={({ field }) => (
                    <GalleryImageField
                      label="Brand Thumbnail"
                      mode="single"
                      value={field.value || null}
                      onChange={(value) => field.onChange(value ?? "")}
                      isEdit
                    />
                  )}
                />

                {/* Brand Logo */}
                <Controller
                  control={control}
                  name="logo"
                  render={({ field }) => (
                    <GalleryImageField
                      label="Brand Logo"
                      mode="single"
                      value={field.value || null}
                      onChange={(value) => field.onChange(value ?? "")}
                      isEdit
                    />
                  )}
                />
              </div>
            </section>

            <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <VisibilityToggle
                    id={`brand-active-${brand.id}`}
                    label="Active"
                    checked={field.value ?? true}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting}
                  />
                )}
              />
              <Controller
                control={control}
                name="isFeatured"
                render={({ field }) => (
                  <VisibilityToggle
                    id={`brand-featured-${brand.id}`}
                    label="Featured"
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting}
                  />
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Brand */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogTrigger
          render={
            <Button
              variant="destructive"
              size="icon"
              aria-label="Delete brand"
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          }
        />

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this brand?</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete {brand.name}? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
