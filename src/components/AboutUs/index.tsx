"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import MaskReveal from "@/ui/MaskReveal";
import Rounded from "@/ui/Rounded";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

interface AtelierMetric {
  value: string;
  label: string;
}

const ATELIER_METRICS: AtelierMetric[] = [
  { value: "2018", label: "Founded" },
  { value: "03", label: "Regions" },
  { value: "14", label: "Guests Max" },
];

export interface AboutUsProps {
  standalone?: boolean;
}

/**
 * Editorial About Us section shared between the home page (#about-us) and /about.
 */
export default function AboutUs({ standalone = false }: AboutUsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const items = section.querySelectorAll("[data-about-reveal]");
      if (items.length === 0) return;

      const reveal = () => {
        gsap.fromTo(
          items,
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.06,
            ease: "expo.out",
            clearProps: "transform",
          }
        );
      };

      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.92) {
        reveal();
        return;
      }

      gsap.set(items, { y: 16, autoAlpha: 0 });

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight
            ) {
              reveal();
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: 0.05 }
      );

      observer.observe(section);
      return () => observer.disconnect();
    },
    { scope: sectionRef }
  );

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      ref={sectionRef}
      id="about-us"
      className={`${styles.section} ${standalone ? styles.standalone : ""}`}
      aria-labelledby="about-heading"
    >
      <div className={styles.container}>
        <div className={styles.topRule} aria-hidden="true" />

        <HeadingTag id="about-heading" className={styles.title}>
          <MaskReveal>
            Quiet passage across India&apos;s <em>highest valleys.</em>
          </MaskReveal>
        </HeadingTag>

        <div className={styles.grid}>
          <p className={styles.lead} data-about-reveal>
            Yatra Zenith is an independent Himalayan travel atelier shaping
            small-group expeditions and private architectural residences.
          </p>

          <div className={styles.bodyCol}>
            <p className={styles.copy} data-about-reveal>
              Working closely with local mountain naturalists, stone craftsmen,
              and monastic hosts across Garhwal, Ladakh, and Spiti, we design
              slow-paced journeys anchored in stillness rather than checklists.
            </p>
            <p className={styles.copy} data-about-reveal>
              Every departure begins with a private conversation — tailoring
              acclimatisation, seasonal windows, and daily cadence to your party
              alone.
            </p>

            <div className={styles.metrics} data-about-reveal>
              {ATELIER_METRICS.map((item) => (
                <div key={item.label} className={styles.metric}>
                  <span className={styles.metricValue}>{item.value}</span>
                  <span className={styles.metricLabel}>{item.label}</span>
                </div>
              ))}
            </div>

            <div className={styles.ctaWrap} data-about-reveal>
              <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                <button
                  type="button"
                  className={styles.ctaInner}
                  onClick={openContactDrawer}
                >
                  <span>Get in Touch</span>
                  <span className={styles.ctaArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </Rounded>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
