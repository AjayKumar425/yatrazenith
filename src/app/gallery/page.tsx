import type { Metadata } from "next";
import GalleryView from "@/components/GalleryView";

export const metadata: Metadata = {
  title: "Gallery — Yatra Zenith",
  description:
    "Curated Himalayan photography across Himachal Pradesh, Uttarakhand, and Nepal.",
};

export default function GalleryPage() {
  return <GalleryView />;
}
