"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { VisibilityToggle } from "@/components/admin/visibility-toggle";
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

import { createProduct } from "@/services/product.service";
import { createProductSchema } from "@/schema/product.schema";
import { GalleryImageField } from "@/components/gallery/gallery-image-field";

type ProductFormValues = z.input<typeof createProductSchema>;
type ProductPayload = z.output<typeof createProductSchema>;

type Option = {
  id: string;
  name: string;
};

type CreateProductDialogProps = {
  brands: Option[];
  categories: Option[];
};

export function CreateProductDialog({
  brands,
  categories,
}: CreateProductDialogProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, control, formState } =
    useForm<ProductFormValues, unknown, ProductPayload>({
      resolver: zodResolver(createProductSchema),
      defaultValues: {
        name: "",
        slug: "",
        sku: "",
        description: "",
        shortDescription: "",
        price: 0,
        salePrice: null,
        stock: 0,
        images: [],
        thumbnail: "",
        isFeatured: false,
        isActive: true,
        brandId: "",
        categoryId: "",
      },
    });

  const slug = useWatch({
    control: control,
    name: "slug",
  });

  const brandId = useWatch({
    control: control,
    name: "brandId",
  });

  const categoryId = useWatch({
    control: control,
    name: "categoryId",
  });
  const isActive = useWatch({ control, name: "isActive" });
  const isFeatured = useWatch({ control, name: "isFeatured" });

  const handleNameChange = (value: string) => {
    setValue("name", value);

    const generatedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    setValue("slug", generatedSlug, {
      shouldValidate: true,
    });
  };

  const onSubmit = async (values: ProductPayload) => {
    try {
      await createProduct({
        ...values,
        description: values.description || null,
        shortDescription: values.shortDescription || null,
        thumbnail: values.thumbnail || null,
        salePrice: values.salePrice ?? null,
        images: values.images,
      });

      toast.success("Product created successfully.");

      reset();
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create product.",
      );
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value && !formState.isSubmitting) reset();
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        }
      />

      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Product</DialogTitle>
          <DialogDescription>
            Add a new product to your store.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <section className="space-y-4 rounded-lg border p-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Product information</h3>
              <p className="text-xs text-muted-foreground">
                Product details, pricing, stock, and catalog placement.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  placeholder="Enter product name"
                  {...register("name")}
                  onChange={(event) => handleNameChange(event.target.value)}
                />
                {formState.errors.name && (
                  <p className="text-sm text-destructive">
                    {formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  placeholder="product-slug"
                  {...register("slug")}
                  value={slug ?? ""}
                />
                {formState.errors.slug && (
                  <p className="text-sm text-destructive">
                    {formState.errors.slug.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  placeholder="Enter product SKU"
                  {...register("sku")}
                />
                {formState.errors.sku && (
                  <p className="text-sm text-destructive">
                    {formState.errors.sku.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register("price", {
                    valueAsNumber: true,
                  })}
                />
                {formState.errors.price && (
                  <p className="text-sm text-destructive">
                    {formState.errors.price.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="salePrice">Sale Price</Label>
                <Input
                  id="salePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register("salePrice", {
                    setValueAs: (value) =>
                      value === "" ? null : Number(value),
                  })}
                />
                {formState.errors.salePrice && (
                  <p className="text-sm text-destructive">
                    {formState.errors.salePrice.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  {...register("stock", {
                    valueAsNumber: true,
                  })}
                />
                {formState.errors.stock && (
                  <p className="text-sm text-destructive">
                    {formState.errors.stock.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Brand</Label>
                <Select
                  value={brandId}
                  onValueChange={(value) =>
                    value &&
                    setValue("brandId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select brand">
                      {brands.find((brand) => brand.id === brandId)?.name}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formState.errors.brandId && (
                  <p className="text-sm text-destructive">
                    {formState.errors.brandId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={categoryId}
                  onValueChange={(value) =>
                    value &&
                    setValue("categoryId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category">
                      {
                        categories.find(
                          (category) => category.id === categoryId,
                        )?.name
                      }
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formState.errors.categoryId && (
                  <p className="text-sm text-destructive">
                    {formState.errors.categoryId.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-lg border p-4">
            <h3 className="text-sm font-semibold">Descriptions</h3>
            <div className="grid gap-3">
              <div className="space-y-2">
                <Label htmlFor="shortDescription">Short description</Label>
                <Textarea
                  id="shortDescription"
                  placeholder="A brief product summary"
                  rows={3}
                  {...register("shortDescription")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter product description"
                  rows={3}
                  {...register("description")}
                />
              </div>
            </div>
          </section>

          <section className="space-y-3 rounded-lg border p-4">
            <h3 className="text-sm font-semibold">Product images</h3>
            <div className="grid gap-4">
              <Controller
                control={control}
                name="thumbnail"
                render={({ field }) => (
                  <GalleryImageField
                    label="Product thumbnail"
                    mode="single"
                    value={field.value || null}
                    onChange={(value) => field.onChange(value ?? "")}
                  />
                )}
              />

              <Controller
                control={control}
                name="images"
                render={({ field }) => (
                  <GalleryImageField
                    label="Product images"
                    mode="multiple"
                    value={field.value ?? []}
                    onChange={field.onChange}
                    maxSelection={5}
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
                  id="product-active"
                  label="Active"
                  checked={isActive ?? true}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  disabled={formState.isSubmitting}
                />
              )}
            />
            <Controller
              control={control}
              name="isFeatured"
              render={({ field }) => (
                <VisibilityToggle
                  id="product-featured"
                  label="Featured"
                  checked={isFeatured ?? false}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  disabled={formState.isSubmitting}
                />
              )}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={formState.isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? "Creating..." : "Create Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
