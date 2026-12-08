"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./style.module.scss";

gsap.registerPlugin(ScrollTrigger);

interface Pillar {
  id: string;
  title: string;
  tag: string;
  description: string;
}

const PILLARS: Pillar[] = [
  {
    id: "01",
    title: "Firsthand Route Knowledge",
    tag: "On the Ground",
    description:
      "Every route across Himachal, Uttarakhand, and Nepal is checked with local guides and mountain drivers who know the passes, road conditions, and seasonal windows.",
  },
  {
    id: "02",
    title: "Unrushed Daily Pace",
    tag: "At Altitude",
    description:
      "Days are shaped around gradual acclimatisation, early valley light, and time to take in a place instead of rushing from one viewpoint to the next.",
  },
  {
    id: "03",
    title: "Handpicked Mountain Stays",
    tag: "Where You Stay",
    description:
      "Timber homestays, stone cottages, and small camps chosen for the warmth of the people running them and how quietly they sit in the valley.",
  },
  {
    id: "04",
    title: "Clear Costs & Backup Plans",
    tag: "Direct Support",
    description:
      "Honest pricing with permits sorted up front, backed by practical backup routes whenever rain, snow, or mountain roads call for a change of plan.",
  },
];

export default function Why() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
        defaults: { ease: "power4.out" },
      });

      tl.from("[data-reveal-line]", {
        yPercent: 110,
        duration: 1.05,
        stagger: 0.08,
      })
        .from(
          "[data-reveal-fade]",
          {
            y: 20,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.08,
          },
          "-=0.7"
        )
        .from(
          "[data-reveal-rule]",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.1,
            stagger: 0.09,
            ease: "expo.out",
          },
          "-=0.8"
        )
        .from(
          "[data-reveal-item]",
          {
            y: 26,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.1,
          },
          "-=0.95"
        );
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className={styles.why} aria-labelledby="why-heading">
      <div className={styles.inner}>
        {/* Left Column — Editorial Anchor */}
        <div className={styles.intro}>
          <div className={styles.introTop}>
            <h2 id="why-heading" className={styles.heading}>
              <span className={styles.lineMask}>
                <span className={styles.line} data-reveal-line>
                  Fewer stops,
                </span>
              </span>
              <span className={styles.lineMask}>
                <span className={styles.line} data-reveal-line>
                  <em>deeper mountain days.</em>
                </span>
              </span>
            </h2>

            <p className={styles.lead} data-reveal-fade>
              Most packages squeeze half a state into four days on the road. We
              keep plans open enough for shifting weather, rest at altitude, and
              the quiet pace these valleys deserve.
            </p>
          </div>

          <div className={styles.meta} data-reveal-fade>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Regions</span>
              <span className={styles.metaValue}>Himachal · Uttarakhand · Nepal</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Journeys</span>
              <span className={styles.metaValue}>Private &amp; Small Groups</span>
            </div>
          </div>
        </div>

        {/* Right Column — Numbered Pillars */}
        <div className={styles.list}>
          <div className={styles.topRule} data-reveal-rule />

          {PILLARS.map((pillar) => (
            <article key={pillar.id} className={styles.item}>
              <div className={styles.itemContent} data-reveal-item>
                <div className={styles.itemHeader}>
                  <span className={styles.index}>{pillar.id}</span>
                  <h3 className={styles.itemTitle}>{pillar.title}</h3>
                  <span className={styles.tag}>{pillar.tag}</span>
                </div>

                <p className={styles.itemDesc}>{pillar.description}</p>
              </div>
              <div className={styles.rule} data-reveal-rule />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}