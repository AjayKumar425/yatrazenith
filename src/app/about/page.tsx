"use client";

import { useSmoothScroll } from "@/lib/useSmoothScroll";
import MaskReveal from "@/ui/MaskReveal";
import Rounded from "@/ui/Rounded";
import Footer from "@/components/Footer";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

const ATELIER_METRICS = [
  { value: "2018", label: "Atelier Founded" },
  { value: "03", label: "Himalayan Regions" },
  { value: "14", label: "Guests Max Per Journey" },
];

export default function AboutPage() {
  useSmoothScroll();

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-heading">
        <div className={styles.container}>
          <span className={styles.eyebrow}>
            About Us · Dehradun &amp; Leh Atelier
          </span>

          <h1 id="about-heading" className={styles.title}>
            <MaskReveal>
              Quiet passage across India&apos;s <em>highest valleys.</em>
            </MaskReveal>
          </h1>

          <div className={styles.grid}>
            <p className={styles.lead}>
              Yatra Zenith is an independent Himalayan travel atelier shaping
              small-group expeditions and private architectural residences.
            </p>

            <div className={styles.bodyCol}>
              <p className={styles.copy}>
                Working closely with local mountain naturalists, stone
                craftsmen, and monastic hosts across Garhwal, Ladakh, and Spiti,
                we craft slow-paced passages designed around stillness rather
                than checklists.
              </p>
              <p className={styles.copy}>
                Every itinerary begins with a private conversation — tailoring
                elevation acclimatisation, seasonal windows, and route cadence
                to your party alone.
              </p>

              <div className={styles.metrics}>
                {ATELIER_METRICS.map((item) => (
                  <div key={item.label} className={styles.metric}>
                    <span className={styles.metricValue}>{item.value}</span>
                    <span className={styles.metricLabel}>{item.label}</span>
                  </div>
                ))}
              </div>

              <div className={styles.ctaWrap}>
                <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                  <button
                    type="button"
                    className={styles.ctaInner}
                    onClick={openContactDrawer}
                  >
                    <span>Begin a Conversation</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </Rounded>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
