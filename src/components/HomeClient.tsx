"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import Preloader from "@/components/Preloader";
import Landing from "@/components/Landing";
import Philo from "@/components/Philo";
import Des from "@/components/Des";
import Sanctuaries from "@/components/Sanctuaries";
import JourneyPlanner from "@/components/JourneyPlanner";
import Footer from "@/components/Footer";

export default function HomeClient() {
  useSmoothScroll();

  return (
    <section>
      <Preloader />
      <Landing />
      <Des />
      <Philo />
      <Sanctuaries />
      <JourneyPlanner />
      <Footer />
    </section>
  );
}
