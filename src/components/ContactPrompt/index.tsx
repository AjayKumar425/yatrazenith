"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PerspectiveText from "@/ui/PerspectiveText";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

/**
 * Minimal full-viewport editorial invitation rendered right above the sticky Footer,
 * with a scroll-scrubbed character opacity sweep and tactile dot pill trigger.
 */
export default function ContactPrompt() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const heading = headingRef.current;
      if (!section || !heading) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const split = SplitText.create(heading, {
        type: "words,chars",
        charsClass: styles.splitChar,
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.chars,
            { opacity: 0.22 },
            {
              opacity: 1,
              stagger: 0.035,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 72%",
                end: "center 46%",
                scrub: 0.35,
              },
            }
          );
        },
      });

      return () => {
        split.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="contact-prompt"
      className={styles.section}
      aria-labelledby="contact-prompt-heading"
    >
      <div className={styles.inner}>
        <h2
          ref={headingRef}
          id="contact-prompt-heading"
          className={styles.heading}
        >
          let&apos;s craft your next passage.
        </h2>

        <p className={styles.subtext}>
          our desk is open. when you&apos;re ready to explore the high valleys,
          let&apos;s talk.
        </p>

        <div className={styles.ctaWrap}>
          <button
            type="button"
            className={styles.pillBtn}
            onClick={openContactDrawer}
          >
            <span className={styles.dot} aria-hidden="true" />
            <PerspectiveText label="get in touch" />
          </button>
        </div>
      </div>
    </section>
  );
}
