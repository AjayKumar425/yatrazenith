"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import FormIndex from "@/app/contact/components";
import ContactFooter from "@/app/contact/components/Footer";
import Curve from "./Curve";
import styles from "./style.module.scss";

export const CONTACT_OPEN_EVENT = "yatra-open-contact";

export function openContactDrawer() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONTACT_OPEN_EVENT));
}

export default function ContactDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener(CONTACT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONTACT_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const root = rootRef.current;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    const watermark = watermarkRef.current;
    if (!root || !backdrop || !panel) return;

    document.body.style.overflow = isOpen ? "hidden" : "";

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(root, {
        visibility: isOpen ? "visible" : "hidden",
        pointerEvents: isOpen ? "auto" : "none",
      });
      gsap.set(backdrop, { autoAlpha: isOpen ? 1 : 0 });
      gsap.set(panel, { xPercent: isOpen ? 0 : 100, x: isOpen ? 0 : 100 });
      return () => {
        document.body.style.overflow = "";
      };
    }

    let tl: gsap.core.Timeline | null = null;

    if (!hasInteractedRef.current) {
      if (!isOpen) {
        gsap.set(root, { visibility: "hidden", pointerEvents: "none" });
        gsap.set(backdrop, { autoAlpha: 0 });
        gsap.set(panel, { xPercent: 100, x: 100 });
        return () => {
          document.body.style.overflow = "";
        };
      }
      hasInteractedRef.current = true;
    }

    if (isOpen) {
      hasInteractedRef.current = true;
      gsap.set(root, { visibility: "visible", pointerEvents: "auto" });
      tl = gsap.timeline();
      tl.fromTo(
        backdrop,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.48, ease: "power2.out" },
        0
      ).fromTo(
        panel,
        { xPercent: 100, x: 100 },
        { xPercent: 0, x: 0, duration: 0.85, ease: "expo.out" },
        0
      );

      if (watermark) {
        tl.fromTo(
          watermark,
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out" },
          0.18
        );
      }
    } else {
      tl = gsap.timeline({
        onComplete: () => {
          gsap.set(root, { visibility: "hidden", pointerEvents: "none" });
        },
      });
      tl.to(
        panel,
        { xPercent: 100, x: 100, duration: 0.68, ease: "expo.inOut" },
        0
      ).to(
        backdrop,
        { autoAlpha: 0, duration: 0.45, ease: "power2.in" },
        0.1
      );
    }

    return () => {
      tl?.kill();
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden={!isOpen}>
      <div
        ref={backdropRef}
        className={styles.backdrop}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Contact Yatra Zenith"
      >
        <Curve isOpen={isOpen} />

        <div className={styles.panelScroll} data-lenis-prevent>
          <div className={styles.topBar}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setIsOpen(false)}
            >
              CLOSE
            </button>
          </div>

          <div
            ref={watermarkRef}
            className={styles.watermark}
            aria-hidden="true"
          >
            CONTACT
          </div>

          <div className={styles.panelInner}>
            <FormIndex />
            <ContactFooter />
          </div>
        </div>
      </aside>
    </div>
  );
}
