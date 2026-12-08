export type DestinationSlug = string;

export type GalleryAspect = "wide" | "landscape" | "portrait" | "square";

export interface DestinationItem {
  id: string;
  slug: DestinationSlug;
  aliases?: string[];
  index: string;
  name: string;
  /** Bold uppercase prefix in gallery directory row, e.g. "HIMACHAL" */
  kicker?: string;
  /** Italic serif emphasis in gallery directory row, e.g. "Pradesh" */
  accentTitle?: string;
  /** Short uppercase tag displayed on the right of the directory row */
  tag?: string;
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
  aspect: GalleryAspect;
  src: string;
  alt: string;
  caption?: string;
  elevation?: string;
  season?: string;
  photographer?: string;
  focalPoint?: string;
  featured?: boolean;
}

export const LOCAL_IMAGE_LIBRARY = [
  { label: "Triund Crest", src: "/images/triund.jpg" },
  { label: "Chopta Dusk", src: "/images/chopta.jpg" },
  { label: "Kartik Summit", src: "/images/kartik.jpg" },
  { label: "Nepal Divide", src: "/images/nt.jpg" },
  { label: "Valley Crossing", src: "/images/journey.jpg" },
] as const;

export const DESTINATIONS: DestinationItem[] = [
  {
    id: "himachal",
    slug: "himachal-pradesh",
    aliases: ["himachal"],
    index: "01",
    name: "Himachal Pradesh",
    kicker: "HIMACHAL",
    accentTitle: "Pradesh",
    tag: "RIDGE CAMPS · VALLEYS",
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
    kicker: "SACRED",
    accentTitle: "Uttarakhand",
    tag: "ALPINE MEADOWS · SANCTUARIES",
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
    kicker: "HIGHLAND",
    accentTitle: "Nepal",
    tag: "HIGH PASSES · CROSSINGS",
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
    featured: true,
    season: "Autumn",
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
    featured: true,
    season: "Spring",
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
    season: "Winter",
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
    featured: true,
    season: "Post-Monsoon",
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
    season: "Summer",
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
    season: "Autumn",
  },
];

export function findDestinationBySlug(
  slug: string,
  list: DestinationItem[] = DESTINATIONS
): DestinationItem | undefined {
  const normalized = slug.trim().toLowerCase();
  return list.find(
    (item) =>
      item.slug === normalized ||
      (item.aliases?.includes(normalized) ?? false)
  );
}

export function getGalleryItemsBySlug(
  slug?: string,
  list: GalleryPhotoItem[] = GALLERY_ITEMS
): GalleryPhotoItem[] {
  if (!slug) return list;
  return list.filter((item) => item.regionSlug === slug);
}
