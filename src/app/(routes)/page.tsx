import { HomePageSkeleton } from "@/components/skeletons/HomePageSkeleton";
import { getPublishedPageBySlug } from "@/services/page.service";
import { Render } from "@puckeditor/core";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { config } from "../../../config.puck";

export default async function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomePageRenderer />
    </Suspense>
  );
}

const HomePageRenderer = async () => {
  const page = await getPublishedPageBySlug("home");

  if (!page) {
    notFound();
  }

  return <Render config={config} data={page.content} />;
};
