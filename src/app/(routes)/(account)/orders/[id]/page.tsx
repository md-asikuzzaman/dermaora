import { Suspense } from "react";
import OrderDetails from "./_components/OrderDetails";

interface Props {
  params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: Props) {
  return (
    <Suspense fallback="Loading...">
      <OrderDetailsRenderer params={params} />
    </Suspense>
  );
}

export const OrderDetailsRenderer = async ({ params }: Props) => {
  const { id } = await params;

  return <OrderDetails orderId={id} />;
};
