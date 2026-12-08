"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useCmsStore } from "@/lib/galleryCms";
import MaskReveal from "@/ui/MaskReveal";
import PerspectiveText from "@/ui/PerspectiveText";
import Rounded from "@/ui/Rounded";
import { openContactDrawer } from "@/components/ContactDrawer";
import type { DestinationItem } from "./data";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

export interface DestinationsProps {
  items?: DestinationItem[];
}

/**
 * Curated travel regions showcase (Himachal Pradesh, Uttarakhand, Nepal).
 * Hovering or focusing previews the region; clicking any row opens /gallery/[slug].
 */
export default function Destinations({ items }: DestinationsProps) {
  const cms = useCmsStore();
  const listItems = items ?? cms.destinations;

  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = listItems.length > 0 ? activeIndex % listItems.length : 0;
  const activeItem = listItems[safeIndex];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const reveals = section.querySelectorAll("[data-dest-reveal]");
      if (reveals.length === 0) return;

      const show = () => {
        gsap.fromTo(
          reveals,
          { y: 18, autoAlpha: 0 },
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
        show();
        return;
      }

      gsap.set(reveals, { y: 18, autoAlpha: 0 });

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting ||
              entry.boundingClientRect.top <= window.innerHeight
            ) {
              show();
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

  if (!activeItem) return null;

  return (
    <section
      ref={sectionRef}
      id="destinations"
      className={styles.section}
      aria-labelledby="destinations-heading"
    >
      <div className={styles.container}>
        <header className={styles.header}>
          <h2 id="destinations-heading" className={styles.heading}>
            <MaskReveal>
              Where we <em>travel now.</em>
            </MaskReveal>
          </h2>

          <p className={styles.subhead} data-dest-reveal>
            Private routes open across three Himalayan regions.
          </p>
        </header>

        <div className={styles.layout}>
          <ul className={styles.list} role="list">
            {listItems.map((item, idx) => {
              const isActive = idx === safeIndex;

              return (
                <li
                  key={item.id}
                  className={`${styles.item} ${
                    isActive ? styles.itemActive : ""
                  }`}
                  data-dest-reveal
                >
                  <Link
                    href={`/gallery/${item.slug}`}
                    className={styles.itemBtn}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                  >
                    <span className={styles.itemNum}>{item.index}</span>

                    <div className={styles.itemBody}>
                      <span className={styles.itemTitle}>
                        <PerspectiveText label={item.name} />
                      </span>

                      <p className={styles.itemSummary}>{item.summary}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className={styles.previewCol} data-dest-reveal>
            <Link
              href={`/gallery/${activeItem.slug}`}
              className={styles.mediaFrame}
              aria-label={`Open ${activeItem.name} gallery`}
            >
              {listItems.map((item, idx) => {
                const isActive = idx === safeIndex;

                return (
                  <div
                    key={item.id}
                    className={`${styles.mediaSlide} ${
                      isActive ? styles.mediaSlideActive : ""
                    }`}
                    aria-hidden={!isActive}
                  >
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      unoptimized={item.image.startsWith("http")}
                      sizes="(max-width: 920px) 92vw, 42vw"
                      className={styles.image}
                    />
                  </div>
                );
              })}

              <div className={styles.mediaScrim} aria-hidden="true" />

              <div className={styles.mediaMeta}>
                <span className={styles.mediaIndex}>{activeItem.index}</span>
                <span className={styles.mediaName}>{activeItem.name}</span>
                <span className={styles.mediaPrompt} aria-hidden="true">
                  Gallery ↗
                </span>
              </div>
            </Link>

            <div className={styles.ctaBar}>
              <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                <button
                  type="button"
                  className={styles.ctaInner}
                  onClick={openContactDrawer}
                >
                  <span>Plan {activeItem.name}</span>
                  <span className={styles.ctaArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </Rounded>

              <Link href="/gallery" className={styles.galleryLink}>
                <PerspectiveText label="All Regions →" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
