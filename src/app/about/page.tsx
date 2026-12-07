"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import AboutUs from "@/components/AboutUs";
import ContactPrompt from "@/components/ContactPrompt";
import Footer from "@/components/Footer";

export default function AboutPage() {
  useSmoothScroll();

  return (
    <main>
      <div className="stickyContentLayer">
        <AboutUs standalone />
        <ContactPrompt />
      </div>
      <Footer />
    </main>
  );
}
