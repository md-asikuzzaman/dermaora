"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { createCategory, getCategories } from "@/services/category.service";

import { createCategorySchema } from "@/schema/category.schema";
import type { Category } from "@prisma/client";
import { GalleryImageField } from "@/components/gallery/gallery-image-field";
import { VisibilityToggle } from "@/components/admin/visibility-toggle";
import z from "zod";

type FormValues = z.input<typeof createCategorySchema>;
type Payload = z.output<typeof createCategorySchema>;

export function CreateCategoryDialog() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, Payload>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      image: "",
      parentId: null,
      isFeatured: false,
      isActive: true,
    },
  });

  const slug = useWatch({
    control,
    name: "slug",
  });

  const parentId = useWatch({
    control,
    name: "parentId",
  });

  useEffect(() => {
    if (!open) return;

    getCategories()
      .then(setCategories)
      .catch(() => toast.error("Failed to load categories"));
  }, [open]);

  const onSubmit = async (values: Payload) => {
    try {
      await createCategory(values);

      toast.success("Category created successfully");

      setOpen(false);
      reset();

      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create category",
      );
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value && !isSubmitting) reset();
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" />
            Create Category
          </Button>
        }
      />

      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Create category</DialogTitle>
            <DialogDescription>
              Add category details, placement, and visibility.
            </DialogDescription>
          </DialogHeader>

          <section className="space-y-4 rounded-lg border p-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Category information</h3>
              <p className="text-xs text-muted-foreground">
                Category name, URL, and customer-facing description.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Name */}
              <div className="grid gap-2">
                <Label htmlFor="category-name">Category name</Label>

                <Input
                  id="category-name"
                  placeholder="Skincare"
                  {...register("name", {
                    onChange: (event) => {
                      const value = event.target.value;

                      setValue(
                        "slug",
                        value
                          .toLowerCase()
                          .trim()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, ""),
                      );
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

              {/* Slug */}
              <div className="grid gap-2">
                <Label htmlFor="category-slug">Category slug</Label>

                <Input
                  id="category-slug"
                  placeholder="skincare"
                  {...register("slug")}
                  disabled={isSubmitting}
                />

                <p className="text-xs text-muted-foreground">
                  Category URL: /{slug || "your-category"}
                </p>

                {errors.slug && (
                  <p className="text-xs text-destructive">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="category-description">Description</Label>

                <Textarea
                  id="category-description"
                  placeholder="Enter category description..."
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
            <h3 className="text-sm font-semibold">Category placement</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Controller
                control={control}
                name="image"
                render={({ field }) => (
                  <GalleryImageField
                    label="Category image"
                    mode="single"
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                  />
                )}
              />
              <div className="grid content-start gap-2">
                <Label>Parent category</Label>
                <Select
                  value={parentId ?? "none"}
                  onValueChange={(value) =>
                    setValue("parentId", value === "none" ? null : value, {
                      shouldValidate: true,
                    })
                  }
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select parent category">
                      {parentId
                        ? categories.find(
                            (category) => category.id === parentId,
                          )?.name
                        : "No parent category"}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="none">No parent category</SelectItem>

                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.parentId && (
                  <p className="text-xs text-destructive">
                    {errors.parentId.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <VisibilityToggle
                  id="category-active"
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
                  id="category-featured"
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
              {isSubmitting ? "Creating..." : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
