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
  title: string;
  region: string;
  isFeatured?: boolean;
}

const FLIP_PHOTOS: FlipPhoto[] = [
  {
    id: "chopta",
    src: "/images/chopta.jpg",
    alt: "Chopta alpine ridge at dusk in the Garhwal Himalayas",
    index: "01",
    title: "Chopta Meadows",
    region: "Garhwal",
  },
  {
    id: "journey",
    src: "/images/journey.jpg",
    alt: "Unhurried mountain passage along a quiet Himalayan valley",
    index: "02",
    title: "The High Crossing",
    region: "Garhwal Divide",
    isFeatured: true,
  },
  {
    id: "kartik",
    src: "/images/kartik.jpg",
    alt: "High ridge trail leading toward Kartik Swami summit",
    index: "03",
    title: "Kartik Swami",
    region: "Rudraprayag",
  },
  {
    id: "nt",
    src: "/images/nt.jpg",
    alt: "High-altitude Himalayan valley beneath dramatic mountain clouds",
    index: "04",
    title: "Cloud Basin",
    region: "Upper Divide",
  },
];

export default function FlipGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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
      const headerMasks = gsap.utils.toArray<HTMLElement>(
        "[data-header-reveal]",
        section
      );

      if (cards.length === 0) return;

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

        stage.classList.remove(styles.isExpanded);
        gsap.set(cards, { clearProps: "all" });
        if (heroImage) gsap.set(heroImage, { clearProps: "all" });
        if (railImages.length) gsap.set(railImages, { clearProps: "all" });
        if (heroScrim) gsap.set(heroScrim, { clearProps: "all" });

        const state = Flip.getState(cards);
        stage.classList.add(styles.isExpanded);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinWrap,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 1.65)}`,
            scrub: 0.85,
            pin: true,
            anticipatePin: 1,
          },
        });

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

        if (heroImage) {
          tl.fromTo(
            heroImage,
            { scale: 1.18, yPercent: 2 },
            { scale: 1, yPercent: 0, duration: 0.88, ease: "power2.out" },
            0
          );
        }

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

        if (heroScrim) {
          tl.fromTo(
            heroScrim,
            { opacity: 0.55 },
            { opacity: 1, duration: 0.65, ease: "none" },
            0.15
          );
        }

        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            { scaleX: 1, duration: 1, ease: "none" },
            0
          );
        }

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
          <div className={styles.maskLine}>
            <h2
              id="flip-gallery-heading"
              className={styles.heading}
              data-header-reveal
            >
              Where the treeline <em>gives way to light.</em>
            </h2>
          </div>

          <div className={styles.progressTrack} aria-hidden="true">
            <div ref={progressBarRef} className={styles.progressFill} />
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
                  preload={photo.isFeatured}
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

              <figcaption className={styles.caption}>
                <div className={styles.captionMeta}>
                  <span className={styles.captionNum}>{photo.index}</span>
                  <span className={styles.captionDivider} aria-hidden="true" />
                  <span className={styles.captionRegion}>{photo.region}</span>
                </div>

                <span className={styles.captionTitle}>{photo.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
