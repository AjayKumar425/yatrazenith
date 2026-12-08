"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useSmoothScroll } from "@/lib/useSmoothScroll";
import { useCmsStore } from "@/lib/galleryCms";
import PerspectiveText from "@/ui/PerspectiveText";
import Footer from "@/components/Footer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

/**
 * Editorial stacked directory listing regions (Himachal Pradesh, Uttarakhand, Nepal)
 * linking directly to each region's /gallery/[slug] showcase.
 */
export default function GalleryDirectory() {
  useSmoothScroll();

  const { destinations, photos } = useCmsStore();
  const rootRef = useRef<HTMLElement>(null);

  const countBySlug = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of photos) {
      counts[p.regionSlug] = (counts[p.regionSlug] ?? 0) + 1;
    }
    return counts;
  }, [photos]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReducedMotion) return;

      const header = root.querySelectorAll("[data-dir-header]");
      const rows = root.querySelectorAll("[data-dir-row]");

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (header.length) {
        tl.fromTo(
          header,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, clearProps: "transform" },
          0
        );
      }
      if (rows.length) {
        tl.fromTo(
          rows,
          { y: 24, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.075,
            clearProps: "transform",
          },
          0.1
        );
      }
    },
    { scope: rootRef, dependencies: [destinations.length] }
  );

  return (
    <main>
      <div className="stickyContentLayer">
        <section
          ref={rootRef}
          className={styles.section}
          aria-labelledby="gallery-directory-heading"
        >
          <div className={styles.container}>
            <header className={styles.header} data-dir-header>
              <h1 id="gallery-directory-heading" className={styles.heading}>
                <span className={styles.headingCaps}>OUR</span>{" "}
                <em className={styles.headingItalic}>regions</em>
              </h1>

              <Link href="/cms" className={styles.cmsLink}>
                <PerspectiveText label="Manage CMS ↗" />
              </Link>
            </header>

            <ul className={styles.list} role="list">
              {destinations.map((dest) => {
                const count = countBySlug[dest.slug] ?? 0;
                const kicker = dest.kicker || dest.name.toUpperCase();
                const accent = dest.accentTitle || "";

                return (
                  <li key={dest.id} className={styles.row} data-dir-row>
                    <Link
                      href={`/gallery/${dest.slug}`}
                      className={styles.rowLink}
                    >
                      <span className={styles.thumbWrap} aria-hidden="true">
                        <Image
                          src={dest.image}
                          alt={dest.alt}
                          fill
                          unoptimized={dest.image.startsWith("http")}
                          sizes="96px"
                          className={styles.thumbImg}
                        />
                      </span>

                      <span className={styles.titleSlot}>
                        <PerspectiveText>
                          <span className={styles.rowHeadline}>
                            <strong className={styles.kicker}>{kicker}</strong>
                            {accent ? (
                              <>
                                {" "}
                                <em className={styles.accent}>{accent}</em>
                              </>
                            ) : null}
                          </span>
                        </PerspectiveText>
                      </span>

                      <span className={styles.tagCol}>
                        <span className={styles.tag}>
                          {dest.tag || `${String(count).padStart(2, "0")} FRAMES`}
                        </span>
                        <span className={styles.countMeta}>
                          {String(count).padStart(2, "0")}{" "}
                          {count === 1 ? "FRAME" : "FRAMES"} ↗
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
