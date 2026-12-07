"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import Preloader from "@/components/Preloader";
import Landing from "@/components/Landing";
import Des from "@/components/Des";
import Destinations from "@/components/Destinations";
import AboutUs from "@/components/AboutUs";
import ContactPrompt from "@/components/ContactPrompt";
import Footer from "@/components/Footer";

export default function HomeClient() {
  useSmoothScroll();

  return (
    <section>
      <Preloader />
      <div className="stickyContentLayer">
        <Landing />
        <Des />
        <Destinations />
        <AboutUs />
        <ContactPrompt />
      </div>
      <Footer />
    </section>
  );
}
