import type { Metadata } from "next";
import GalleryDirectory from "@/components/GalleryDirectory";

export const metadata: Metadata = {
  title: "Regions & Gallery — Yatra Zenith",
  description:
    "Explore Himalayan photography across Himachal Pradesh, Uttarakhand, and Nepal.",
};

export default function GalleryPage() {
  return <GalleryDirectory />;
}
