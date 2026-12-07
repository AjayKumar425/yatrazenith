"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP, SplitText);

/**
 * Compact editorial bridge between Landing and Destinations introducing
 * Yatra Zenith's focus on lesser-known Himalayan trails and sanctuaries.
 */
export default function Des() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const headline = headlineRef.current;
      const note = noteRef.current;
      if (!section || !headline) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      let hasPlayed = false;
      let isCancelled = false;
      let split: SplitText | null = null;
      let tl: gsap.core.Timeline | null = null;

      const play = () => {
        if (hasPlayed || isCancelled) return;
        hasPlayed = true;

        split = SplitText.create(headline, {
          type: "lines",
          mask: "lines",
          linesClass: `${styles.splitLine} des-split-line`,
          autoSplit: true,
        });

        gsap.set(headline, { autoAlpha: 1 });

        tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(
          split.lines,
          { yPercent: 112 },
          { yPercent: 0, duration: 1.05, stagger: 0.08 },
          0
        );

        if (note) {
          tl.fromTo(
            note,
            { y: 14, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.8, clearProps: "transform" },
            0.22
          );
        }
      };

      gsap.set(headline, { autoAlpha: 0 });
      if (note) gsap.set(note, { y: 14, autoAlpha: 0 });

      let safetyTimer: number | undefined;

      const triggerPlay = () => {
        if (document.fonts.status === "loaded") {
          play();
          return;
        }
        safetyTimer = window.setTimeout(play, 400);
        document.fonts.ready.then(() => {
          window.clearTimeout(safetyTimer);
          play();
        });
      };

      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.92) {
        triggerPlay();
        return () => {
          isCancelled = true;
          window.clearTimeout(safetyTimer);
          tl?.kill();
          split?.revert();
        };
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight
            ) {
              triggerPlay();
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: 0.08 }
      );

      observer.observe(section);

      return () => {
        isCancelled = true;
        window.clearTimeout(safetyTimer);
        observer.disconnect();
        tl?.kill();
        split?.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      className={styles.section}
      aria-labelledby="des-heading"
    >
      <div className={styles.container}>
        <div className={styles.grid}>
          <h2 ref={headlineRef} id="des-heading" className={styles.headline}>
            We&apos;ll guide you to <em>hidden treasures</em> beyond the
            familiar pass.
          </h2>

          <p ref={noteRef} className={styles.note}>
            Private trail craft, stone lodges, and local mountain hosts across
            places kept quiet by distance.
          </p>
        </div>

        <div className={styles.bottomRule} aria-hidden="true" />
      </div>
    </section>
  );
}
