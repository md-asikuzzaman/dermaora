import React from "react";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailsPage({ params }: Props) {
  const { id } = await params;

  console.log({ id });

  return <div>OrderDetailsPage</div>;
}





