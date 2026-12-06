"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

interface FlipPhoto {
  id: string;
  src: string;
  alt: string;
  index: string;
  plate: string;
  title: string;
  region: string;
  elevation: string;
  isFeatured?: boolean;
}

const FLIP_PHOTOS: FlipPhoto[] = [
  {
    id: "chopta",
    src: "/images/chopta.jpg",
    alt: "Chopta alpine ridge at dusk in the Garhwal Himalayas",
    index: "01",
    plate: "PLATE I",
    title: "Chopta Meadows",
    region: "Garhwal",
    elevation: "2,680 M",
  },
  {
    id: "journey",
    src: "/images/journey.jpg",
    alt: "Unhurried mountain passage along a quiet Himalayan valley",
    index: "02",
    plate: "PLATE II · PANORAMIC STUDY",
    title: "The High Crossing",
    region: "Garhwal Divide",
    elevation: "3,120 M",
    isFeatured: true,
  },
  {
    id: "kartik",
    src: "/images/kartik.jpg",
    alt: "High ridge trail leading toward Kartik Swami summit",
    index: "03",
    plate: "PLATE III",
    title: "Kartik Swami",
    region: "Rudraprayag",
    elevation: "3,050 M",
  },
  {
    id: "nt",
    src: "/images/nt.jpg",
    alt: "High-altitude Himalayan valley beneath dramatic mountain clouds",
    index: "04",
    plate: "PLATE IV",
    title: "Cloud Basin",
    region: "Upper Divide",
    elevation: "3,400 M",
  },
];

export default function FlipGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressPctRef = useRef<HTMLSpanElement>(null);
  const progressStateRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinWrap = pinWrapRef.current;
      const stage = stageRef.current;
      if (!section || !pinWrap || !stage) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        stage.classList.add(styles.isExpanded);
        if (progressPctRef.current) progressPctRef.current.textContent = "100%";
        if (progressStateRef.current)
          progressStateRef.current.textContent = "PANORAMA";
        return;
      }

      const cards = gsap.utils.toArray<HTMLElement>("[data-flip-card]", stage);
      const heroImage = stage.querySelector<HTMLElement>(
        '[data-card="journey"] [data-flip-img]'
      );
      const railImages = gsap.utils.toArray<HTMLElement>(
        '[data-flip-card]:not([data-card="journey"]) [data-flip-img]',
        stage
      );
      const heroScrim = stage.querySelector<HTMLElement>(
        '[data-card="journey"] [data-flip-scrim]'
      );
      const heroReveals = gsap.utils.toArray<HTMLElement>(
        "[data-hero-reveal]",
        stage
      );
      const headerMasks = gsap.utils.toArray<HTMLElement>(
        "[data-header-reveal]",
        section
      );

      if (cards.length === 0) return;

      // Subtle editorial entrance for header typography (isolated from Flip cards)
      if (headerMasks.length > 0) {
        gsap.fromTo(
          headerMasks,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      let flipTl: gsap.core.Timeline | null = null;
      let isCancelled = false;
      let lastWidth = window.innerWidth;
      let resizeTimer: number | undefined;

      const buildFlipTimeline = () => {
        if (flipTl) {
          flipTl.scrollTrigger?.kill();
          flipTl.kill();
          flipTl = null;
        }

        // Reset DOM to pure State A before taking Flip snapshot
        stage.classList.remove(styles.isExpanded);
        gsap.set(cards, { clearProps: "all" });
        if (heroImage) gsap.set(heroImage, { clearProps: "all" });
        if (railImages.length) gsap.set(railImages, { clearProps: "all" });
        if (heroScrim) gsap.set(heroScrim, { clearProps: "all" });
        if (heroReveals.length) gsap.set(heroReveals, { clearProps: "all" });

        // Capture State A geometry
        const state = Flip.getState(cards);

        // Apply State B layout (Cinema Monolith + Vertical Index Rail)
        stage.classList.add(styles.isExpanded);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinWrap,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 1.65)}`,
            scrub: 0.85,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const pct = Math.round(self.progress * 100);
              if (progressPctRef.current) {
                progressPctRef.current.textContent = `${String(pct).padStart(
                  2,
                  "0"
                )}%`;
              }
              if (progressStateRef.current) {
                progressStateRef.current.textContent =
                  self.progress > 0.78
                    ? "PANORAMA"
                    : self.progress > 0.08
                    ? "REFRAME"
                    : "CONTACT SHEET";
              }
            },
          },
        });

        // 1. Core spatial Flip (0.00 -> 0.80)
        tl.add(
          Flip.from(state, {
            duration: 0.8,
            ease: "power2.inOut",
            stagger: {
              amount: 0.1,
              from: "center",
            },
          }),
          0
        );

        // 2. Optical lens de-zoom on the expanding centerpiece
        if (heroImage) {
          tl.fromTo(
            heroImage,
            { scale: 1.18, yPercent: 2 },
            { scale: 1, yPercent: 0, duration: 0.88, ease: "power2.out" },
            0
          );
        }

        // 3. Counter-motion breath on the orbiting companion plates
        if (railImages.length) {
          tl.fromTo(
            railImages,
            { scale: 1.14 },
            {
              scale: 1.01,
              duration: 0.85,
              stagger: 0.05,
              ease: "power2.out",
            },
            0.04
          );
        }

        // 4. Deepen hero scrim as it opens into cinema ratio
        if (heroScrim) {
          tl.fromTo(
            heroScrim,
            { opacity: 0.55 },
            { opacity: 1, duration: 0.65, ease: "none" },
            0.15
          );
        }

        // 5. Masked editorial caption & plate metadata reveal
        if (heroReveals.length) {
          tl.fromTo(
            heroReveals,
            { yPercent: 115, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.34,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.52
          );
        }

        // 6. Hairline scroll progress bar
        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            { scaleX: 1, duration: 1, ease: "none" },
            0
          );
        }

        // 7. Deliberate settle beat at the end so the resolved frame breathes before unpin
        tl.to({}, { duration: 0.14 }, 0.86);

        flipTl = tl;
      };

      buildFlipTimeline();

      if (document.fonts.status !== "loaded") {
        document.fonts.ready.then(() => {
          if (isCancelled) return;
          buildFlipTimeline();
          ScrollTrigger.refresh();
        });
      }

      const onResize = () => {
        const nextWidth = window.innerWidth;
        if (Math.abs(nextWidth - lastWidth) < 20) return;
        lastWidth = nextWidth;
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          if (isCancelled) return;
          buildFlipTimeline();
          ScrollTrigger.refresh();
        }, 180);
      };

      window.addEventListener("resize", onResize);

      return () => {
        isCancelled = true;
        window.removeEventListener("resize", onResize);
        window.clearTimeout(resizeTimer);
        if (flipTl) {
          flipTl.scrollTrigger?.kill();
          flipTl.kill();
        }
        stage.classList.remove(styles.isExpanded);
        gsap.set(cards, { clearProps: "all" });
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="flip-gallery"
      className={styles.section}
      aria-labelledby="flip-gallery-heading"
    >
      <div ref={pinWrapRef} className={styles.pinWrap}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <div className={styles.maskLine}>
              <span className={styles.eyebrow} data-header-reveal>
                Archive IV · 30.48° N, 79.21° E · Garhwal Monograph
              </span>
            </div>
            <div className={styles.maskLine}>
              <h2
                id="flip-gallery-heading"
                className={styles.heading}
                data-header-reveal
              >
                Where the treeline <em>gives way to light.</em>
              </h2>
            </div>
          </div>

          <div className={styles.telemetry} aria-hidden="true">
            <div className={styles.telemetryMeta}>
              <span ref={progressStateRef} className={styles.telemetryState}>
                CONTACT SHEET
              </span>
              <span ref={progressPctRef} className={styles.telemetryPct}>
                00%
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div ref={progressBarRef} className={styles.progressFill} />
            </div>
          </div>
        </header>

        <div ref={stageRef} className={styles.stage}>
          {FLIP_PHOTOS.map((photo) => (
            <figure
              key={photo.id}
              data-flip-card
              data-card={photo.id}
              className={`${styles.card} ${
                photo.isFeatured ? styles.cardFeatured : styles.cardRail
              }`}
            >
              <div className={styles.imageInner} data-flip-img>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  priority={photo.isFeatured}
                  sizes={
                    photo.isFeatured
                      ? "(max-width: 768px) 94vw, 72vw"
                      : "(max-width: 768px) 32vw, 26vw"
                  }
                  className={styles.image}
                />
              </div>

              <div
                className={styles.scrim}
                data-flip-scrim
                aria-hidden="true"
              />

              {photo.isFeatured ? (
                <div className={styles.plateBadgeWrap} aria-hidden="true">
                  <span className={styles.plateBadge} data-hero-reveal>
                    {photo.plate}
                  </span>
                </div>
              ) : null}

              <figcaption className={styles.caption}>
                <div className={styles.captionMeta}>
                  <span className={styles.captionNum}>{photo.index}</span>
                  <span className={styles.captionDivider} aria-hidden="true" />
                  <span className={styles.captionRegion}>{photo.region}</span>
                  <span className={styles.captionElevation}>
                    {photo.elevation}
                  </span>
                </div>

                <span className={styles.captionTitle}>{photo.title}</span>

                {photo.isFeatured ? (
                  <div className={styles.maskLine}>
                    <p className={styles.featuredNote} data-hero-reveal>
                      Between cedar timberlines and wind-scoured passes — four
                      field studies recorded at the quiet edge of the monsoon.
                    </p>
                  </div>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}