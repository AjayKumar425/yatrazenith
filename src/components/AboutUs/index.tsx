"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import MaskReveal from "@/ui/MaskReveal";
import Rounded from "@/ui/Rounded";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);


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
            Journeys led by the people <em>of the hills.</em>
          </MaskReveal>
        </HeadingTag>

        <div className={styles.grid}>
          <p className={styles.lead} data-about-reveal>
            Yatra Zenith is an independent travel team planning personal journeys
            across Himachal Pradesh, Uttarakhand, and Nepal.
          </p>

          <div className={styles.bodyCol}>
            <p className={styles.copy} data-about-reveal>
              Rather than routing guests through large tour operators, we work
              side by side with local trail guides, mountain drivers, and
              family-run homestays who know every valley firsthand.
            </p>
            <p className={styles.copy} data-about-reveal>
              From acclimatisation days and seasonal trail conditions to quiet
              places to stay, each trip begins with a real conversation and
              adapts around your group.
            </p>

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
