import { Suspense } from "react";
import type { Metadata } from "next";
import GalleryView from "@/components/GalleryView";
import {
  DESTINATIONS,
  findDestinationBySlug,
} from "@/components/Destinations/data";

interface GallerySlugPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return DESTINATIONS.map((dest) => ({ slug: dest.slug }));
}

export async function generateMetadata({
  params,
}: GallerySlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = findDestinationBySlug(slug);

  if (!destination) {
    return { title: "Region Gallery — Yatra Zenith" };
  }

  return {
    title: `${destination.name} Gallery — Yatra Zenith`,
    description: destination.summary,
  };
}

async function RegionGalleryContent({ params }: GallerySlugPageProps) {
  const { slug } = await params;
  const destination = findDestinationBySlug(slug);

  return (
    <GalleryView
      regionSlug={destination?.slug ?? slug}
      initialDestination={destination}
    />
  );
}

export default function GallerySlugPage({ params }: GallerySlugPageProps) {
  return (
    <Suspense fallback={null}>
      <RegionGalleryContent params={params} />
    </Suspense>
  );
}
