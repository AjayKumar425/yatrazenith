"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Rounded from "@/ui/Rounded";
import PerspectiveText from "@/ui/PerspectiveText";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://youtube.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
];

export default function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = footerRef.current;
      if (!el) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      gsap.fromTo(
        "[data-cf-reveal]",
        { y: 12, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.06,
          delay: 0.18,
          ease: "expo.out",
          clearProps: "transform",
        }
      );
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} className={styles.footer}>
      <div className={styles.rule} data-cf-reveal aria-hidden="true" />

      <div className={styles.buttonsRow} data-cf-reveal>
        <Rounded className={styles.pillBtn} backgroundColor="#f4f4f2">
          <a href="tel:+919876543210" className={styles.pillLink}>
            <span>+91 98765 43210</span>
          </a>
        </Rounded>

        <Rounded className={styles.pillBtn} backgroundColor="#f4f4f2">
          <a
            href="mailto:concierge@yatrazenith.com"
            className={styles.pillLink}
          >
            <span>concierge@yatrazenith.com</span>
          </a>
        </Rounded>
      </div>

      <div className={styles.socialsRow} data-cf-reveal>
        <span className={styles.socialsLabel}>Socials</span>
        <ul className={styles.socialsList}>
          {SOCIAL_LINKS.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
              >
                <PerspectiveText label={item.label} />
                <span className={styles.socialArrow} aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
