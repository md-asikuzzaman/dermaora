import { Prisma } from "@prisma/client";

export type OrderDetails = Prisma.OrderGetPayload<Prisma.OrderDefaultArgs>;
