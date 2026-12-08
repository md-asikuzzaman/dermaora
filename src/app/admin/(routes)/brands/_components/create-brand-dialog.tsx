"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { GalleryImageField } from "@/components/gallery/gallery-image-field";
import { VisibilityToggle } from "@/components/admin/visibility-toggle";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createBrandSchema } from "@/schema/brand.schema";
import { createBrand } from "@/services/brand.service";

type BrandFormValues = z.input<typeof createBrandSchema>;
type BrandPayload = z.output<typeof createBrandSchema>;

export function CreateBrandDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BrandFormValues, unknown, BrandPayload>({
    resolver: zodResolver(createBrandSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      logo: "",
      thumbnail: "",
      isFeatured: false,
      isActive: true,
    },
  });

  const onSubmit = async (values: BrandPayload) => {
    try {
      await createBrand(values);
      toast.success("Brand created successfully");
      setOpen(false);
      reset();
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create brand",
      );
    }
  };

  const handleDialogChange = (value: boolean) => {
    setOpen(value);
    if (!value && !isSubmitting) reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" />
            Create Brand
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create brand</DialogTitle>
          <DialogDescription>
            Add the brand details and choose how it appears in the store.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <section className="space-y-4 rounded-lg border p-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Brand information</h3>
              <p className="text-xs text-muted-foreground">
                Brand name, URL, and customer-facing description.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="brand-name">Brand name</Label>
                <Input
                  id="brand-name"
                  placeholder="CeraVe"
                  {...register("name", {
                    onChange: (event) => {
                      const slug = event.target.value
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "");
                      setValue("slug", slug, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    },
                  })}
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="text-xs text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="brand-slug">Slug</Label>
                <Input
                  id="brand-slug"
                  placeholder="cerave"
                  {...register("slug")}
                  disabled={isSubmitting}
                />
                {errors.slug && (
                  <p className="text-xs text-destructive">
                    {errors.slug.message}
                  </p>
                )}
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="brand-description">Description</Label>
                <Textarea
                  id="brand-description"
                  placeholder="A short introduction to this brand"
                  rows={3}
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
              <Controller
                control={control}
                name="logo"
                render={({ field }) => (
                  <GalleryImageField
                    label="Brand logo"
                    mode="single"
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                  />
                )}
              />
              <Controller
                control={control}
                name="thumbnail"
                render={({ field }) => (
                  <GalleryImageField
                    label="Brand thumbnail"
                    mode="single"
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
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
                  id="brand-active"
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
                  id="brand-featured"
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
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create brand"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
