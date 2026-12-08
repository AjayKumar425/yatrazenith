"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "@/lib/useSmoothScroll";
import { useCmsStore } from "@/lib/galleryCms";
import PerspectiveText from "@/ui/PerspectiveText";
import Rounded from "@/ui/Rounded";
import Footer from "@/components/Footer";
import { openContactDrawer } from "@/components/ContactDrawer";
import {
  findDestinationBySlug,
  getGalleryItemsBySlug,
  type DestinationItem,
  type GalleryAspect,
  type GalleryPhotoItem,
} from "@/components/Destinations/data";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type ViewMode = "editorial" | "index";

export interface CmsGalleryPhoto extends Omit<GalleryPhotoItem, "aspect"> {
  aspect?: GalleryAspect;
  caption?: string;
  blurDataURL?: string;
  focalPoint?: string;
  elevation?: string;
  season?: string;
  photographer?: string;
  featured?: boolean;
}

export interface GalleryViewProps {
  regionSlug?: string;
  initialDestination?: DestinationItem;
  activeDestination?: DestinationItem;
  items?: CmsGalleryPhoto[];
  destinations?: DestinationItem[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
}

const AUTO_ASPECT_RHYTHM: GalleryAspect[] = [
  "wide",
  "portrait",
  "landscape",
  "landscape",
  "portrait",
  "wide",
];

function resolveAspect(
  item: CmsGalleryPhoto,
  index: number,
  isRegionPage: boolean
): GalleryAspect {
  if (item.featured && index === 0) return "wide";
  if (item.aspect) return item.aspect;
  if (isRegionPage && index === 0) return "wide";
  return AUTO_ASPECT_RHYTHM[index % AUTO_ASPECT_RHYTHM.length];
}

export default function GalleryView({
  regionSlug,
  initialDestination,
  activeDestination: explicitDestination,
  items,
  destinations: explicitDestinations,
  eyebrow,
  title,
  subtitle,
  emptyMessage = "No frames have been published for this region yet.",
}: GalleryViewProps) {
  useSmoothScroll();

  const cms = useCmsStore();
  const destinations = explicitDestinations ?? cms.destinations;

  const resolvedDestination = useMemo(() => {
    if (explicitDestination) return explicitDestination;
    if (!regionSlug) return undefined;
    return findDestinationBySlug(regionSlug, destinations) ?? initialDestination;
  }, [explicitDestination, regionSlug, destinations, initialDestination]);

  const scopeKey = resolvedDestination?.slug ?? regionSlug ?? "all";

  const galleryRef = useRef<HTMLElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxMediaRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const isClosingRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("editorial");
  const [selection, setSelection] = useState<{
    scope: string;
    index: number;
  } | null>(null);
  const [loadedIds, setLoadedIds] = useState<Record<string, boolean>>({});

  const selectedIndex =
    selection && selection.scope === scopeKey ? selection.index : null;
  const isRegionPage = Boolean(regionSlug || resolvedDestination);
  const isUnknownRegion = Boolean(regionSlug && !resolvedDestination);
  const isLightboxOpen = selectedIndex !== null;

  const displayItems: CmsGalleryPhoto[] = useMemo(() => {
    if (isUnknownRegion) return [];
    return (
      items ??
      getGalleryItemsBySlug(resolvedDestination?.slug, cms.photos)
    );
  }, [isUnknownRegion, items, resolvedDestination?.slug, cms.photos]);

  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const dest of destinations) {
      map[dest.slug] = getGalleryItemsBySlug(dest.slug, cms.photos).length;
    }
    return map;
  }, [destinations, cms.photos]);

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
      const cards = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll("[data-gallery-card]")
      );

      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 22, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            stagger: 0.055,
            ease: "expo.out",
            clearProps: "transform",
          }
        );
      }

      if (cards.length > 0) {
        gsap.set(cards, { y: 32, autoAlpha: 0 });

        ScrollTrigger.batch(cards, {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              autoAlpha: 1,
              duration: 0.8,
              stagger: 0.06,
              ease: "expo.out",
              clearProps: "transform",
            });
          },
        });

        ScrollTrigger.refresh();
      }
    },
    {
      scope: galleryRef,
      dependencies: [scopeKey, viewMode, displayItems.length],
    }
  );

  useGSAP(
    () => {
      if (!isLightboxOpen || !lightboxRef.current) return;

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
        { scale: 0.97, y: 14, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.36 },
        "-=0.14"
      );
    },
    { scope: lightboxRef, dependencies: [isLightboxOpen] }
  );

  useGSAP(
    () => {
      if (selectedIndex === null || !lightboxMediaRef.current) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReducedMotion) return;

      gsap.fromTo(
        lightboxMediaRef.current,
        { opacity: 0.35, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.32, ease: "power2.out" }
      );
    },
    { dependencies: [selectedIndex] }
  );

  const openLightbox = useCallback(
    (index: number, buttonEl: HTMLButtonElement | null) => {
      triggerBtnRef.current = buttonEl;
      isClosingRef.current = false;
      setSelection({ scope: scopeKey, index });
    },
    [scopeKey]
  );

  const closeLightbox = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const finishClose = () => {
      setSelection(null);
      isClosingRef.current = false;
      requestAnimationFrame(() => triggerBtnRef.current?.focus());
    };

    if (
      !lightboxRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      finishClose();
      return;
    }

    gsap.to(lightboxRef.current, {
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
      onComplete: finishClose,
    });
  }, []);

  const showNext = useCallback(() => {
    if (displayItems.length <= 1) return;
    setSelection((prev) =>
      prev === null
        ? null
        : { scope: scopeKey, index: (prev.index + 1) % displayItems.length }
    );
  }, [displayItems.length, scopeKey]);

  const showPrev = useCallback(() => {
    if (displayItems.length <= 1) return;
    setSelection((prev) =>
      prev === null
        ? null
        : {
            scope: scopeKey,
            index: (prev.index - 1 + displayItems.length) % displayItems.length,
          }
    );
  }, [displayItems.length, scopeKey]);

  useEffect(() => {
    if (!isLightboxOpen) return;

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
  }, [isLightboxOpen, closeLightbox, showNext, showPrev]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - endX;
    touchStartXRef.current = null;

    if (Math.abs(delta) > 48) {
      if (delta > 0) showNext();
      else showPrev();
    }
  };

  const markLoaded = useCallback((id: string) => {
    setLoadedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const resolvedEyebrow =
    eyebrow ?? (isRegionPage ? "Regional Folio" : "Visual Archive");
  const resolvedTitle =
    title ?? (resolvedDestination ? resolvedDestination.name : "Gallery");
  const resolvedSubtitle =
    subtitle ??
    (resolvedDestination
      ? resolvedDestination.summary
      : "Field studies across Himachal Pradesh, Uttarakhand, and Nepal.");

  const hasMultiplePhotos = displayItems.length > 1;

  return (
    <main>
      <div className="stickyContentLayer">
        <section className={styles.section} ref={galleryRef}>
          <div className={styles.container}>
            <header className={styles.header}>
              <div className={styles.topBar} data-gallery-hero>
                <div className={styles.breadcrumb}>
                  {isRegionPage ? (
                    <Link href="/gallery" className={styles.backLink}>
                      <span aria-hidden="true">←</span>
                      <span>All Regions</span>
                    </Link>
                  ) : (
                    <span className={styles.eyebrow}>{resolvedEyebrow}</span>
                  )}
                </div>

                <span className={styles.counter}>
                  {String(displayItems.length).padStart(2, "0")}{" "}
                  {displayItems.length === 1 ? "Frame" : "Frames"}
                </span>
              </div>

              <div className={styles.headerRow}>
                <h1 className={styles.title} data-gallery-hero>
                  {isUnknownRegion ? "Region Not Found" : resolvedTitle}
                </h1>
              </div>

              <div className={styles.headerSubRow}>
                <p className={styles.subtitle} data-gallery-hero>
                  {isUnknownRegion
                    ? "This region does not exist in the directory yet."
                    : resolvedSubtitle}
                </p>

                {resolvedDestination ? (
                  <div className={styles.ctaWrap} data-gallery-hero>
                    <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                      <button
                        type="button"
                        className={styles.ctaInner}
                        onClick={openContactDrawer}
                      >
                        <span>Plan {resolvedDestination.name}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </Rounded>
                  </div>
                ) : null}
              </div>

              <div className={styles.toolbar} data-gallery-hero>
                <nav className={styles.filters} aria-label="Gallery regions">
                  <Link
                    href="/gallery"
                    className={`${styles.filterLink} ${
                      !isRegionPage ? styles.active : ""
                    }`}
                  >
                    <PerspectiveText label="All Regions" />
                  </Link>

                  {destinations.map((dest) => {
                    const isActive = resolvedDestination?.slug === dest.slug;
                    const count = regionCounts[dest.slug];
                    return (
                      <Link
                        key={dest.slug}
                        href={`/gallery/${dest.slug}`}
                        className={`${styles.filterLink} ${
                          isActive ? styles.active : ""
                        }`}
                      >
                        <PerspectiveText label={dest.name} />
                        {typeof count === "number" && count > 0 ? (
                          <sup className={styles.filterCount}>
                            {String(count).padStart(2, "0")}
                          </sup>
                        ) : null}
                      </Link>
                    );
                  })}
                </nav>

                <div
                  className={styles.viewToggle}
                  role="group"
                  aria-label="Gallery layout mode"
                >
                  <button
                    type="button"
                    className={`${styles.viewBtn} ${
                      viewMode === "editorial" ? styles.viewBtnActive : ""
                    }`}
                    onClick={() => setViewMode("editorial")}
                    aria-pressed={viewMode === "editorial"}
                  >
                    Editorial
                  </button>
                  <button
                    type="button"
                    className={`${styles.viewBtn} ${
                      viewMode === "index" ? styles.viewBtnActive : ""
                    }`}
                    onClick={() => setViewMode("index")}
                    aria-pressed={viewMode === "index"}
                  >
                    Index
                  </button>
                </div>
              </div>
            </header>

            {displayItems.length === 0 ? (
              <div className={styles.emptyState} data-gallery-hero>
                <p className={styles.emptyTitle}>{emptyMessage}</p>
                <Link href="/gallery" className={styles.emptyLink}>
                  Return to regions →
                </Link>
              </div>
            ) : (
              <div
                className={`${styles.grid} ${
                  viewMode === "index"
                    ? styles.gridIndex
                    : isRegionPage
                    ? styles.gridRegion
                    : ""
                }`}
                role="list"
                aria-label="Destination photographs"
              >
                {displayItems.map((item, index) => {
                  const aspect = resolveAspect(item, index, isRegionPage);
                  const isHeroLead =
                    viewMode === "editorial" &&
                    (item.featured || (isRegionPage && index === 0));
                  const isLoaded = Boolean(loadedIds[item.id]);

                  return (
                    <article
                      key={item.id}
                      className={`${styles.card} ${styles[aspect]} ${
                        isHeroLead ? styles.cardLead : ""
                      }`}
                      data-gallery-card
                      role="listitem"
                    >
                      <button
                        type="button"
                        className={styles.cardBtn}
                        onClick={(e) => openLightbox(index, e.currentTarget)}
                        aria-label={`View ${item.title} in ${item.location}`}
                      >
                        <div
                          className={`${styles.imageWrapper} ${
                            isLoaded ? styles.imageLoaded : ""
                          }`}
                        >
                          <Image
                            src={item.src}
                            alt={item.alt || item.title}
                            fill
                            unoptimized={item.src.startsWith("http")}
                            priority={index < 2}
                            placeholder={item.blurDataURL ? "blur" : "empty"}
                            blurDataURL={item.blurDataURL}
                            onLoad={() => markLoaded(item.id)}
                            style={
                              item.focalPoint
                                ? { objectPosition: item.focalPoint }
                                : undefined
                            }
                            sizes={
                              viewMode === "index"
                                ? "(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 24vw"
                                : isHeroLead || aspect === "wide"
                                ? "(max-width: 640px) 94vw, 72vw"
                                : "(max-width: 640px) 94vw, 46vw"
                            }
                            className={styles.image}
                          />

                          <div className={styles.overlay} aria-hidden="true">
                            <span className={styles.badge}>
                              {item.regionName}
                            </span>
                            <span className={styles.viewPrompt}>
                              Inspect ↗
                            </span>
                          </div>
                        </div>

                        <div className={styles.meta}>
                          <div className={styles.metaLeft}>
                            <span className={styles.frameNum}>
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <h2 className={styles.cardTitle}>{item.title}</h2>
                          </div>
                          <span className={styles.location}>
                            {item.location}
                          </span>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}

            <aside className={styles.bottomCta} data-gallery-card>
              <div className={styles.bottomCtaCopy}>
                <Link href="/cms" className={styles.backLink}>
                  <span>Open Gallery CMS</span>
                  <span aria-hidden="true">↗</span>
                </Link>
                <h2 className={styles.bottomCtaTitle}>
                  {resolvedDestination
                    ? `Design a tailored route through ${resolvedDestination.name}.`
                    : "Looking for a bespoke Himalayan itinerary?"}
                </h2>
              </div>

              <Rounded className={styles.ctaBtn} backgroundColor="#141413">
                <button
                  type="button"
                  className={styles.ctaInner}
                  onClick={openContactDrawer}
                >
                  <span>Start an Inquiry</span>
                  <span aria-hidden="true">→</span>
                </button>
              </Rounded>
            </aside>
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
                  <div className={styles.lightboxMetaTop}>
                    <span className={styles.lightboxIndex}>
                      {String((selectedIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                      {String(displayItems.length).padStart(2, "0")}
                    </span>
                    {activePhoto.elevation ? (
                      <span className={styles.lightboxTag}>
                        {activePhoto.elevation}
                      </span>
                    ) : null}
                    {activePhoto.season ? (
                      <span className={styles.lightboxTag}>
                        {activePhoto.season}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className={styles.closeBtn}
                    onClick={closeLightbox}
                    aria-label="Close lightbox"
                  >
                    Close ×
                  </button>
                </div>

                <div
                  className={styles.lightboxStage}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  {hasMultiplePhotos ? (
                    <button
                      type="button"
                      className={`${styles.navBtn} ${styles.prevBtn}`}
                      onClick={showPrev}
                      aria-label="Previous image"
                    >
                      ←
                    </button>
                  ) : null}

                  <div
                    ref={lightboxMediaRef}
                    className={styles.lightboxMediaBox}
                  >
                    <Image
                      key={activePhoto.id}
                      src={activePhoto.src}
                      alt={activePhoto.alt || activePhoto.title}
                      fill
                      unoptimized={activePhoto.src.startsWith("http")}
                      priority
                      sizes="92vw"
                      className={styles.lightboxImage}
                    />
                  </div>

                  {hasMultiplePhotos ? (
                    <button
                      type="button"
                      className={`${styles.navBtn} ${styles.nextBtn}`}
                      onClick={showNext}
                      aria-label="Next image"
                    >
                      →
                    </button>
                  ) : null}
                </div>

                {hasMultiplePhotos ? (
                  <div
                    className={styles.filmstrip}
                    role="tablist"
                    aria-label="Select frame"
                  >
                    {displayItems.map((thumb, idx) => (
                      <button
                        key={thumb.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === selectedIndex}
                        aria-label={`Jump to ${thumb.title}`}
                        className={`${styles.thumbBtn} ${
                          idx === selectedIndex ? styles.thumbActive : ""
                        }`}
                        onClick={() =>
                          setSelection({ scope: scopeKey, index: idx })
                        }
                      >
                        <Image
                          src={thumb.src}
                          alt=""
                          fill
                          unoptimized={thumb.src.startsWith("http")}
                          sizes="64px"
                          className={styles.thumbImg}
                        />
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className={styles.lightboxFooter}>
                  <div className={styles.lightboxInfo}>
                    <h3 className={styles.lightboxTitle}>
                      {activePhoto.title}
                    </h3>
                    <p className={styles.lightboxSub}>
                      {activePhoto.location}
                      {activePhoto.photographer
                        ? ` · Photo by ${activePhoto.photographer}`
                        : ""}
                    </p>
                    {activePhoto.caption ? (
                      <p className={styles.lightboxCaption}>
                        {activePhoto.caption}
                      </p>
                    ) : null}
                  </div>

                  <Link
                    href={`/gallery/${activePhoto.regionSlug}`}
                    className={styles.lightboxRegion}
                    onClick={closeLightbox}
                  >
                    {activePhoto.regionName} ↗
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
