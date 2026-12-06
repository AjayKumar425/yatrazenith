"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Rounded from "@/ui/Rounded";
import MaskReveal from "@/ui/MaskReveal";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const cols = footer.querySelectorAll("[data-footer-col]");
      const wordmark = wordmarkRef.current;

      const revealFooter = () => {
        gsap.fromTo(
          cols,
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.06,
            ease: "expo.out",
            clearProps: "transform",
          }
        );

        if (wordmark) {
          gsap.fromTo(
            wordmark,
            { yPercent: 32, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 1.15,
              ease: "expo.out",
              clearProps: "transform",
            }
          );
        }
      };

      const rect = footer.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.96) {
        revealFooter();
        return;
      }

      gsap.set(cols, { y: 16, autoAlpha: 0 });
      if (wordmark) gsap.set(wordmark, { yPercent: 32, autoAlpha: 0 });

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight
            ) {
              revealFooter();
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: 0.01 }
      );

      observer.observe(footer);
      return () => observer.disconnect();
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} id="footer" className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topGrid}>
          <div className={styles.introCol}>
            <MaskReveal className={styles.eyebrow}>
              Stay Inspired, Travel Deeper
            </MaskReveal>

            <h2 className={styles.statement}>
              <MaskReveal delay={0.08}>
                Discover a quiet Himalayan retreat where stillness, craft, and
                unhurried passage come together.
              </MaskReveal>
            </h2>

            <div className={styles.ctaWrap} data-footer-col>
              <Rounded className={styles.ctaBtn} backgroundColor="#ffffff">
                <button
                  type="button"
                  className={styles.ctaLink}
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

          <div className={styles.navCols}>
            <div data-footer-col>
              <div className={styles.colTitle}>Sanctuary</div>
              <ul className={styles.list}>
                <li>
                  <Link href="/#top">Overview</Link>
                </li>
                <li>
                  <Link href="/#philosophy">Philosophy</Link>
                </li>
                <li>
                  <Link href="/#expeditions">Residences</Link>
                </li>
              </ul>
            </div>

            <div data-footer-col>
              <div className={styles.colTitle}>Regions</div>
              <ul className={styles.list}>
                <li>
                  <Link href="/#expeditions">Garhwal Ridge</Link>
                </li>
                <li>
                  <Link href="/#expeditions">Ladakh Valley</Link>
                </li>
                <li>
                  <Link href="/#expeditions">Spiti Desert</Link>
                </li>
              </ul>
            </div>

            <div data-footer-col>
              <div className={styles.colTitle}>Contact</div>
              <ul className={styles.list}>
                <li>
                  <a href="mailto:concierge@yatrazenith.com">
                    concierge@yatrazenith.com
                  </a>
                </li>
                <li>
                  <a href="tel:+919876543210">+91 98765 43210</a>
                </li>
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Instagram ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.wordmarkWrap} aria-hidden="true">
        <div ref={wordmarkRef} className={styles.wordmark}>
          YATRA ZENITH
        </div>
      </div>
    </footer>
  );
}
