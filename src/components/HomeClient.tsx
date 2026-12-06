"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import Preloader from "@/components/Preloader";
import Landing from "@/components/Landing";
import FlipGallery from "@/components/FlipGallery";
import Footer from "@/components/Footer";

export default function HomeClient() {
  useSmoothScroll();

  return (
    <section>
      <Preloader />
      <Landing />
      <FlipGallery />
      <Footer />
    </section>
  );
}
