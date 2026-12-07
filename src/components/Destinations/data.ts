export interface DestinationItem {
  id: string;
  slug: string;
  index: string;
  name: string;
  summary: string;
  image: string;
  alt: string;
}

/**
 * Local seed matching the planned CMS schema.
 * Swap directly with CMS query output passed to <Destinations items={...} />.
 */
export const DESTINATIONS: DestinationItem[] = [
  {
    id: "himachal",
    slug: "himachal",
    index: "01",
    name: "Himachal",
    summary:
      "Ridge camps, high-desert monasteries, and cedar valleys far beyond ordinary mountain highways.",
    image: "/images/triund.jpg",
    alt: "Alpine ridge view across the mountains in Himachal",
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
    image: "/images/journey.jpg",
    alt: "Quiet Himalayan pass trail through a valley in Nepal",
  },
];
