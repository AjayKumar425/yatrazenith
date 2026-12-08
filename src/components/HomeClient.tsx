"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import Preloader from "@/components/Preloader";
import Landing from "@/components/Landing";
import Destinations from "@/components/Destinations";
import AboutUs from "@/components/AboutUs";
import ContactPrompt from "@/components/ContactPrompt";
import Footer from "@/components/Footer";
import Why from "@/components/Why";

export default function HomeClient() {
  useSmoothScroll();

  return (
    <section>
      <Preloader />
      <div className="stickyContentLayer">
        <Landing />
        <Destinations />
        <AboutUs />
        <Why />
        <ContactPrompt />
      </div>
      <Footer />
    </section>
  );
}
