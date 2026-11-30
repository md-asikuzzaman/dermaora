import { Prisma } from "@prisma/client";

export type Product = Prisma.ProductGetPayload<{
  include: {
    brand: {
      select: {
        id: true;
        name: true;
        slug: true;
      };
    };
    category: {
      select: {
        id: true;
        name: true;
        slug: true;
      };
    };
  };
}>;
