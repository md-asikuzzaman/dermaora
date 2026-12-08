import { Suspense } from "react";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import SafeImage from "@/components/SafeImage";
import { AutoFilterBar } from "@/components/admin/auto-filter-bar";
import { getBrands } from "@/services/brand.service";
import { getCategories } from "@/services/category.service";
import { getProducts } from "@/services/product.service";

import { CreateProductDialog } from "./_components/create-product-dialog";
import { PaginationControls } from "./_components/pagination-controls";
import { ProductActions } from "./_components/product-actions";

type ProductsProps = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    isActive?: string;
    isFeatured?: string;
    brand?: string;
    category?: string;
  }>;
};

const PAGE_SIZE = 10;

export default function ProductsPage({ searchParams }: ProductsProps) {
  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <ProductRenderer searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductRenderer({ searchParams }: ProductsProps) {
  await connection();
  const params = await searchParams;

  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (params.search?.trim()) queryParams.set("search", params.search.trim());
  if (params.isActive === "true" || params.isActive === "false") {
    queryParams.set("isActive", params.isActive);
  }
  if (params.isFeatured === "true" || params.isFeatured === "false") {
    queryParams.set("isFeatured", params.isFeatured);
  }
  if (params.brand) queryParams.set("brand", params.brand);
  if (params.category) queryParams.set("category", params.category);

  const [result, brands, categories] = await Promise.all([
    getProducts(queryParams),
    getBrands(),
    getCategories(),
  ]);

  const { data: products, meta } = result;
  const { total, page: currentPage, limit, totalPages } = meta;

  const brandMap = new Map(brands.map(({ id, name }) => [id, name]));
  const categoryMap = new Map(categories.map(({ id, name }) => [id, name]));

  const brandOptions = brands.map(({ id, name }) => ({
    id,
    name,
  }));

  const categoryOptions = categories.map(({ id, name }) => ({
    id,
    name,
  }));

  const startItem = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, total);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>

          <p className="text-sm text-muted-foreground">
            Manage your store products.
          </p>
        </div>

        <CreateProductDialog
          brands={brandOptions}
          categories={categoryOptions}
        />
      </div>

      <AutoFilterBar
        path="/admin/products"
        search={params.search ?? ""}
        searchPlaceholder="Search products..."
        filters={[
          {
            name: "isActive",
            label: "Status",
            value: params.isActive ?? "all",
            options: [
              { value: "all", label: "All statuses" },
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ],
          },
          {
            name: "isFeatured",
            label: "Featured",
            value: params.isFeatured ?? "all",
            options: [
              { value: "all", label: "All products" },
              { value: "true", label: "Featured" },
              { value: "false", label: "Not featured" },
            ],
          },
          {
            name: "brand",
            label: "Brand",
            value: params.brand ?? "all",
            options: [
              { value: "all", label: "All brands" },
              ...brands.map(({ slug, name }) => ({ value: slug, label: name })),
            ],
          },
          {
            name: "category",
            label: "Category",
            value: params.category ?? "all",
            options: [
              { value: "all", label: "All categories" },
              ...categories.map(({ slug, name }) => ({
                value: slug,
                label: name,
              })),
            ],
          },
        ]}
      />

      {/* Products Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-32 text-center">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <SafeImage
                      src={product.thumbnail as string}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="mr-2 inline-block size-10 rounded-md object-cover"
                    />

                    {product.name}

                    {product.isFeatured && (
                      <Badge variant="secondary" className="ml-2">
                        Featured
                      </Badge>
                    )}
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {product.sku}
                  </TableCell>

                  <TableCell>
                    {brandMap.get(product.brandId) ?? "Unknown"}
                  </TableCell>

                  <TableCell>
                    {categoryMap.get(product.categoryId) ?? "Unknown"}
                  </TableCell>

                  <TableCell>
                    <div className="space-y-1">
                      {product.salePrice != null ? (
                        <>
                          <p className="font-medium">
                            ৳{product.salePrice.toFixed(2)}
                          </p>

                          <p className="text-xs text-muted-foreground line-through">
                            ৳{product.price.toFixed(2)}
                          </p>
                        </>
                      ) : (
                        <p>৳{product.price.toFixed(2)}</p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>{product.stock}</TableCell>

                  <TableCell>
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {new Date(product.updatedAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="text-right">
                    <ProductActions
                      product={product}
                      brands={brandOptions}
                      categories={categoryOptions}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startItem}–{endItem} of {total} products
          </p>

          {totalPages > 1 && (
            <PaginationControls page={currentPage} totalPages={totalPages} />
          )}
        </div>
      )}
    </div>
  );
}
