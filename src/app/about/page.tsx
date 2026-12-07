"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import AboutUs from "@/components/AboutUs";
import Footer from "@/components/Footer";

export default function AboutPage() {
  useSmoothScroll();

  return (
    <main>
      <AboutUs standalone />
      <Footer />
    </main>
  );
}
