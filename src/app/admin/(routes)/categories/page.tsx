import { connection } from "next/server";
import { Suspense } from "react";

import { AutoFilterBar } from "@/components/admin/auto-filter-bar";
import { AdminPagination } from "@/components/admin/pagination-controls";
import SafeImage from "@/components/SafeImage";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminCategories } from "@/services/admin.service";

import { CategoryActions } from "./_components/category-actions";
import { CreateCategoryDialog } from "./_components/create-category-dialog";

type CategoriesProps = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    isActive?: string;
    isFeatured?: string;
  }>;
};

const PAGE_SIZE = 10;

export default function CategoriesPage({ searchParams }: CategoriesProps) {
  return (
    <Suspense fallback={<div>Loading categories...</div>}>
      <CategoryRenderer searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryRenderer({ searchParams }: CategoriesProps) {
  await connection();
  const params = await searchParams;
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const query = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (params.q?.trim()) query.set("q", params.q.trim());
  if (params.isActive === "true" || params.isActive === "false") {
    query.set("isActive", params.isActive);
  }
  if (params.isFeatured === "true" || params.isFeatured === "false") {
    query.set("isFeatured", params.isFeatured);
  }

  const { data: categories, meta } = await getAdminCategories(query);
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 0;
  const currentPage = meta?.page ?? page;
  const limit = meta?.limit ?? PAGE_SIZE;
  const startItem = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, total);
  const routeParams = {
    q: params.q,
    isActive: params.isActive,
    isFeatured: params.isFeatured,
    page: params.page,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product categories.
          </p>
        </div>
        <CreateCategoryDialog />
      </div>

      <AutoFilterBar
        path="/admin/categories"
        searchParam="q"
        search={params.q ?? ""}
        searchPlaceholder="Search categories..."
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
              { value: "all", label: "All categories" },
              { value: "true", label: "Featured" },
              { value: "false", label: "Not featured" },
            ],
          },
        ]}
      />

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Parent Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  No categories found.
                </TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">
                    <SafeImage
                      src={category.image ?? ""}
                      alt={category.name}
                      width={40}
                      height={40}
                      className="mr-2 inline-block h-10 w-10 rounded-md object-cover"
                    />
                    {category.name}
                    {category.isFeatured && (
                      <Badge variant="secondary" className="ml-2">
                        Featured
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    /{category.slug}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {category.parent?.name ??
                      (category.parentId ? "Unknown" : "—")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={category.isActive ? "default" : "secondary"}
                    >
                      {category.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(category.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <CategoryActions category={category} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startItem}–{endItem} of {total} categories
          </p>
          {totalPages > 1 && (
            <AdminPagination
              basePath="/admin/categories"
              page={currentPage}
              totalPages={totalPages}
              searchParams={routeParams}
            />
          )}
        </div>
      )}
    </div>
  );
}
