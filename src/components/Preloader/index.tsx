"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

declare global {
  interface Window {
    __yatraPreloaderDone?: boolean;
  }
}

interface PreloaderProps {
  title?: string;
}

const BLOCKED_SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Space",
  "Home",
  "End",
]);

export default function Preloader({
  title = "Yatra Zenith",
}: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  const words = title.trim().split(/\s+/);
  const emphasisWord = words.length > 1 ? words.pop() : null;
  const primaryWords = words.join(" ");

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;

      let isCancelled = false;
      let hasStarted = false;
      let titleSplit: SplitText | null = null;
      let tl: gsap.core.Timeline | null = null;

      const hash = window.location.hash;
      const alreadySeen = window.__yatraPreloaderDone === true;

      const notifyReveal = () => {
        window.__yatraPreloaderDone = true;
        window.dispatchEvent(new CustomEvent("reveal-header"));
        window.dispatchEvent(new CustomEvent("preloader-exit"));
      };

      if (hash || alreadySeen) {
        notifyReveal();
        ScrollTrigger.refresh();
        setDone(true);
        if (hash) {
          const targetId = hash.slice(1);
          window.requestAnimationFrame(() => {
            document
              .getElementById(targetId)
              ?.scrollIntoView({ behavior: "smooth" });
          });
        }
        return;
      }

      window.__yatraPreloaderDone = false;
      window.scrollTo(0, 0);

      const preventWheelOrTouch = (e: Event) => {
        e.preventDefault();
      };

      const preventScrollKeys = (e: KeyboardEvent) => {
        if (BLOCKED_SCROLL_KEYS.has(e.code)) {
          e.preventDefault();
        }
      };

      const unlockScroll = () => {
        window.removeEventListener("wheel", preventWheelOrTouch);
        window.removeEventListener("touchmove", preventWheelOrTouch);
        window.removeEventListener("keydown", preventScrollKeys);
      };

      window.addEventListener("wheel", preventWheelOrTouch, { passive: false });
      window.addEventListener("touchmove", preventWheelOrTouch, {
        passive: false,
      });
      window.addEventListener("keydown", preventScrollKeys);

      const finish = () => {
        unlockScroll();
        ScrollTrigger.refresh();
        if (!isCancelled) setDone(true);
      };

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        notifyReveal();
        finish();
        return () => unlockScroll();
      }

      const startAnimation = () => {
        if (hasStarted || isCancelled || !titleRef.current) return;
        hasStarted = true;

        titleSplit = SplitText.create(titleRef.current, {
          type: "lines,chars",
          mask: "lines",
          linesClass: styles.splitLine,
        });

        if (titleSplit.masks.length > 0) {
          gsap.set(titleSplit.masks, {
            paddingTop: "0.2em",
            paddingBottom: "0.26em",
            marginTop: "-0.2em",
            marginBottom: "-0.26em",
            paddingInline: "0.14em",
            marginInline: "-0.14em",
          });
        }

        const state = { progress: 0 };

        const updateCounter = () => {
          if (counterRef.current) {
            counterRef.current.textContent = String(
              Math.round(state.progress)
            ).padStart(2, "0");
          }
        };

        gsap.set(titleRef.current, { autoAlpha: 1 });

        tl = gsap.timeline({ onComplete: finish });

        tl.fromTo(
          titleSplit.chars,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.018,
            ease: "expo.out",
          },
          0.08
        )
          .fromTo(
            "[data-pre-footer]",
            { autoAlpha: 0, y: 8 },
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
            0.08
          )
          .to(
            state,
            {
              progress: 100,
              duration: 1.15,
              ease: "power2.inOut",
              onUpdate: updateCounter,
            },
            0.12
          )
          .to(
            barFillRef.current,
            {
              scaleX: 1,
              duration: 1.15,
              ease: "power2.inOut",
            },
            0.12
          )
          .to(
            [titleRef.current, "[data-pre-footer]"],
            {
              y: -16,
              autoAlpha: 0,
              duration: 0.42,
              ease: "power3.in",
            },
            "+=0.1"
          )
          .to(
            panel,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 0.95,
              ease: "expo.inOut",
            },
            "-=0.06"
          )
          .add(notifyReveal, "<+=0.28");
      };

      const fontSafety = window.setTimeout(startAnimation, 350);
      document.fonts.ready.then(() => {
        window.clearTimeout(fontSafety);
        startAnimation();
      });

      return () => {
        isCancelled = true;
        window.clearTimeout(fontSafety);
        tl?.kill();
        titleSplit?.revert();
        unlockScroll();
      };
    },
    { scope: rootRef }
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="status"
      aria-label="Loading Yatra Zenith"
    >
      <div ref={panelRef} className={styles.panel}>
        <div className={styles.inner}>
          <div className={styles.center}>
            <h1 ref={titleRef} className={styles.title}>
              {primaryWords}
              {emphasisWord ? (
                <>
                  {" "}
                  <em>{emphasisWord}</em>
                </>
              ) : null}
            </h1>
          </div>

          <div className={styles.bottom} data-pre-footer>
            <div className={styles.barTrack} aria-hidden="true">
              <div ref={barFillRef} className={styles.barFill} />
            </div>

            <div className={styles.counterRow}>
              <span ref={counterRef} className={styles.counter}>
                00
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
