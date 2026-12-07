"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useSmoothScroll } from "@/lib/useSmoothScroll";
import PerspectiveText from "@/ui/PerspectiveText";
import Rounded from "@/ui/Rounded";
import Footer from "@/components/Footer";
import { openContactDrawer } from "@/components/ContactDrawer";
import {
  DESTINATIONS,
  getGalleryItemsBySlug,
  type DestinationItem,
  type GalleryPhotoItem,
} from "@/components/Destinations/data";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

export interface GalleryViewProps {
  activeDestination?: DestinationItem;
  items?: GalleryPhotoItem[];
}

export default function GalleryView({
  activeDestination,
  items,
}: GalleryViewProps) {
  useSmoothScroll();

  const galleryRef = useRef<HTMLElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const displayItems =
    items ?? getGalleryItemsBySlug(activeDestination?.slug);

  const activePhoto =
    selectedIndex !== null ? displayItems[selectedIndex] ?? null : null;

  useGSAP(
    () => {
      const root = galleryRef.current;
      if (!root) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const heroItems = root.querySelectorAll("[data-gallery-hero]");
      const cards = root.querySelectorAll("[data-gallery-card]");

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      if (heroItems.length > 0) {
        tl.fromTo(
          heroItems,
          { y: 20, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.06, clearProps: "transform" },
          0
        );
      }

      if (cards.length > 0) {
        tl.fromTo(
          cards,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.75,
            stagger: 0.06,
            clearProps: "transform",
          },
          0.14
        );
      }
    },
    { scope: galleryRef, dependencies: [activeDestination?.slug] }
  );

  useGSAP(
    () => {
      if (selectedIndex === null || !lightboxRef.current) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        lightboxRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28 }
      ).fromTo(
        "[data-lightbox-inner]",
        { scale: 0.96, y: 18, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.36 },
        "-=0.14"
      );
    },
    { scope: lightboxRef, dependencies: [selectedIndex] }
  );

  const closeLightbox = useCallback(() => {
    if (!lightboxRef.current) {
      setSelectedIndex(null);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setSelectedIndex(null);
      return;
    }

    gsap.to(lightboxRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => setSelectedIndex(null),
    });
  }, []);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || displayItems.length === 0
        ? null
        : (prev + 1) % displayItems.length
    );
  }, [displayItems.length]);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null || displayItems.length === 0
        ? null
        : (prev - 1 + displayItems.length) % displayItems.length
    );
  }, [displayItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, showNext, showPrev]);

  const isRegionPage = Boolean(activeDestination);
  const titleText = activeDestination ? activeDestination.name : "Gallery";
  const subtitleText = activeDestination
    ? activeDestination.summary
    : "Visual studies across Himachal Pradesh, Uttarakhand, and Nepal.";

  return (
    <main>
      <div className="stickyContentLayer">
        <section className={styles.section} ref={galleryRef}>
          <div className={styles.container}>
            <header className={styles.header}>
              <div className={styles.headerRow}>
                <h1 className={styles.title} data-gallery-hero>
                  {titleText}
                </h1>
                <span className={styles.counter} data-gallery-hero>
                  {String(displayItems.length).padStart(2, "0")} Frames
                </span>
              </div>

              <div className={styles.headerSubRow}>
                <p className={styles.subtitle} data-gallery-hero>
                  {subtitleText}
                </p>

                {activeDestination ? (
                  <div className={styles.ctaWrap} data-gallery-hero>
                    <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                      <button
                        type="button"
                        className={styles.ctaInner}
                        onClick={openContactDrawer}
                      >
                        <span>Plan {activeDestination.name}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </Rounded>
                  </div>
                ) : null}
              </div>

              <nav className={styles.filters} aria-label="Gallery regions">
                <Link
                  href="/gallery"
                  className={`${styles.filterLink} ${
                    !activeDestination ? styles.active : ""
                  }`}
                  data-gallery-hero
                >
                  <PerspectiveText label="All Regions" />
                </Link>

                {DESTINATIONS.map((dest) => {
                  const isActive = activeDestination?.slug === dest.slug;
                  return (
                    <Link
                      key={dest.slug}
                      href={`/gallery/${dest.slug}`}
                      className={`${styles.filterLink} ${
                        isActive ? styles.active : ""
                      }`}
                      data-gallery-hero
                    >
                      <PerspectiveText label={dest.name} />
                    </Link>
                  );
                })}
              </nav>
            </header>

            <div
              className={`${styles.grid} ${
                isRegionPage ? styles.gridRegion : ""
              }`}
              role="list"
              aria-label="Destination photographs"
            >
              {displayItems.map((item, index) => (
                <article
                  key={item.id}
                  className={`${styles.card} ${styles[item.aspect]}`}
                  data-gallery-card
                  role="listitem"
                >
                  <button
                    type="button"
                    className={styles.cardBtn}
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`View ${item.title}`}
                  >
                    <div className={styles.imageWrapper}>
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes={
                          item.aspect === "wide" || isRegionPage
                            ? "(max-width: 640px) 94vw, 62vw"
                            : "(max-width: 640px) 94vw, 42vw"
                        }
                        className={styles.image}
                      />
                      <div className={styles.overlay} aria-hidden="true">
                        <span className={styles.badge}>{item.regionName}</span>
                        <span className={styles.viewPrompt}>View ↗</span>
                      </div>
                    </div>

                    <div className={styles.meta}>
                      <h2 className={styles.cardTitle}>{item.title}</h2>
                      <span className={styles.location}>{item.location}</span>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>

          {activePhoto ? (
            <div
              ref={lightboxRef}
              className={styles.lightbox}
              onClick={closeLightbox}
              role="dialog"
              aria-modal="true"
              aria-label={activePhoto.title}
            >
              <div
                className={styles.lightboxInner}
                data-lightbox-inner
                onClick={(e) => e.stopPropagation()}
              >
                <div className={styles.lightboxTop}>
                  <span className={styles.lightboxIndex}>
                    {String((selectedIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                    {String(displayItems.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={closeLightbox}
                    aria-label="Close lightbox"
                  >
                    Close ×
                  </button>
                </div>

                <div className={styles.lightboxStage}>
                  <button
                    type="button"
                    className={`${styles.navBtn} ${styles.prevBtn}`}
                    onClick={showPrev}
                    aria-label="Previous image"
                  >
                    ←
                  </button>

                  <div className={styles.lightboxMediaBox}>
                    <Image
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fill
                      sizes="92vw"
                      className={styles.lightboxImage}
                    />
                  </div>

                  <button
                    type="button"
                    className={`${styles.navBtn} ${styles.nextBtn}`}
                    onClick={showNext}
                    aria-label="Next image"
                  >
                    →
                  </button>
                </div>

                <div className={styles.lightboxFooter}>
                  <div>
                    <h3 className={styles.lightboxTitle}>
                      {activePhoto.title}
                    </h3>
                    <p className={styles.lightboxSub}>{activePhoto.location}</p>
                  </div>
                  <Link
                    href={`/gallery/${activePhoto.regionSlug}`}
                    className={styles.lightboxRegion}
                    onClick={closeLightbox}
                  >
                    {activePhoto.regionName}
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      <Footer />
    </main>
  );
}
