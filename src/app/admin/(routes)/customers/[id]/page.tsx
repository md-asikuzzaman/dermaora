import { Suspense } from "react";

import { CustomerDetails } from "../_components/customer-details";

type CustomerDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default function CustomerDetailsPage(props: CustomerDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-4 text-sm text-muted-foreground">
          Loading customer…
        </div>
      }
    >
      <CustomerDetailsRenderer params={props.params} />
    </Suspense>
  );
}

async function CustomerDetailsRenderer({ params }: CustomerDetailsPageProps) {
  const { id } = await params;
  return <CustomerDetails id={id} />;
}
