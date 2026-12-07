export type DestinationSlug = "himachal-pradesh" | "uttarakhand" | "nepal";

export interface DestinationItem {
  id: string;
  slug: DestinationSlug;
  aliases?: string[];
  index: string;
  name: string;
  summary: string;
  image: string;
  alt: string;
}

export interface GalleryPhotoItem {
  id: string;
  title: string;
  regionSlug: DestinationSlug;
  regionName: string;
  location: string;
  aspect: "wide" | "landscape" | "portrait" | "square";
  src: string;
  alt: string;
}

/**
 * Local seed matching the planned CMS schema for regions and galleries.
 */
export const DESTINATIONS: DestinationItem[] = [
  {
    id: "himachal",
    slug: "himachal-pradesh",
    aliases: ["himachal"],
    index: "01",
    name: "Himachal Pradesh",
    summary:
      "Ridge camps, high-desert monasteries, and cedar valleys far beyond ordinary mountain highways.",
    image: "/images/triund.jpg",
    alt: "Alpine ridge view across the mountains in Himachal Pradesh",
  },
  {
    id: "uttarakhand",
    slug: "uttarakhand",
    index: "02",
    name: "Uttarakhand",
    summary:
      "High alpine meadows, sacred ridge trails, and private timber sanctuaries facing the Greater Himalaya.",
    image: "/images/chopta.jpg",
    alt: "Alpine ridge meadows at dusk in Uttarakhand",
  },
  {
    id: "nepal",
    slug: "nepal",
    index: "03",
    name: "Nepal",
    summary:
      "High limestone passes, glacier-fed gorges, and privately guided lodge-to-lodge crossings.",
    image: "/images/nt.jpg",
    alt: "High-altitude Himalayan pass clouds over Nepal",
  },
];

export const GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: "hp-triund-ridge",
    title: "Dhauladhar Crest",
    regionSlug: "himachal-pradesh",
    regionName: "Himachal Pradesh",
    location: "Himachal Pradesh",
    aspect: "wide",
    src: "/images/triund.jpg",
    alt: "Morning ridge line looking across the mountains of Himachal Pradesh",
  },
  {
    id: "uk-chopta-meadows",
    title: "Alpine Meadow Dusk",
    regionSlug: "uttarakhand",
    regionName: "Uttarakhand",
    location: "Uttarakhand",
    aspect: "portrait",
    src: "/images/chopta.jpg",
    alt: "High meadow slopes catching dusk light in Uttarakhand",
  },
  {
    id: "uk-kartik-summit",
    title: "Ridge Sanctuary",
    regionSlug: "uttarakhand",
    regionName: "Uttarakhand",
    location: "Uttarakhand",
    aspect: "square",
    src: "/images/kartik.jpg",
    alt: "Mountain ridgeline trail ascending through cloud cover in Uttarakhand",
  },
  {
    id: "np-cloud-divide",
    title: "Cloud Divide",
    regionSlug: "nepal",
    regionName: "Nepal",
    location: "Nepal",
    aspect: "landscape",
    src: "/images/nt.jpg",
    alt: "Layered mountain peaks beneath high valley clouds in Nepal",
  },
  {
    id: "hp-high-pass",
    title: "Valley Crossing",
    regionSlug: "himachal-pradesh",
    regionName: "Himachal Pradesh",
    location: "Himachal Pradesh",
    aspect: "landscape",
    src: "/images/journey.jpg",
    alt: "Quiet high-valley passage through Himachal Pradesh",
  },
  {
    id: "np-trans-pass",
    title: "Trans-Himalayan Trail",
    regionSlug: "nepal",
    regionName: "Nepal",
    location: "Nepal",
    aspect: "wide",
    src: "/images/journey.jpg",
    alt: "Elevated mountain crossing trail in Nepal",
  },
];

export function findDestinationBySlug(
  slug: string
): DestinationItem | undefined {
  const normalized = slug.trim().toLowerCase();
  return DESTINATIONS.find(
    (item) =>
      item.slug === normalized ||
      (item.aliases?.includes(normalized) ?? false)
  );
}

export function getGalleryItemsBySlug(
  slug?: DestinationSlug
): GalleryPhotoItem[] {
  if (!slug) return GALLERY_ITEMS;
  return GALLERY_ITEMS.filter((item) => item.regionSlug === slug);
}
