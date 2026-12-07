"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import PerspectiveText from "@/ui/PerspectiveText";
import { navLinks, type MenuNavItem } from "../data";
import MenuFooter from "../Footer";
import styles from "./style.module.scss";

export interface HeaderNavProps {
  isOpen: boolean;
  isBarRevealed: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenContact: () => void;
}

/**
 * Floating top-center pill that expands smoothly into a compact blurred-backdrop
 * dark navigation card with a hover dot toggle indicator.
 */
export default function HeaderNav({
  isOpen,
  isBarRevealed,
  onToggle,
  onClose,
  onOpenContact,
}: HeaderNavProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const surface = surfaceRef.current;
    const body = bodyRef.current;
    if (!backdrop || !surface || !body) return;

    document.body.style.overflow = isOpen ? "hidden" : "";

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const closedWidth = window.innerWidth <= 560 ? 128 : 204;
    const openWidth = Math.min(340, window.innerWidth - 32);

    if (prefersReducedMotion) {
      gsap.set(backdrop, {
        autoAlpha: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
      });
      gsap.set(surface, {
        width: isOpen ? openWidth : closedWidth,
        borderRadius: isOpen ? 16 : 22,
      });
      gsap.set(body, {
        height: isOpen ? "auto" : 0,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? "auto" : "none",
      });
      return () => {
        document.body.style.overflow = "";
      };
    }

    if (!hasInteractedRef.current) {
      if (!isOpen) {
        gsap.set(backdrop, { autoAlpha: 0, pointerEvents: "none" });
        gsap.set(body, { height: 0, opacity: 0, pointerEvents: "none" });
        return () => {
          document.body.style.overflow = "";
        };
      }
      hasInteractedRef.current = true;
    }

    const items = body.querySelectorAll("[data-menu-reveal]");
    const tl = gsap.timeline();

    if (isOpen) {
      hasInteractedRef.current = true;

      const currentWidth = surface.offsetWidth;
      gsap.set(surface, { width: openWidth });
      gsap.set(body, { height: "auto" });
      const targetHeight = body.offsetHeight;
      gsap.set(surface, { width: currentWidth });
      gsap.set(body, { height: 0, opacity: 0 });

      tl.to(
        backdrop,
        {
          autoAlpha: 1,
          duration: 0.42,
          ease: "power2.out",
          pointerEvents: "auto",
        },
        0
      )
        .to(
          surface,
          {
            width: openWidth,
            borderRadius: 16,
            duration: 0.62,
            ease: "expo.inOut",
          },
          0
        )
        .to(
          body,
          {
            height: targetHeight,
            opacity: 1,
            duration: 0.62,
            ease: "expo.inOut",
            pointerEvents: "auto",
          },
          0
        )
        .fromTo(
          items,
          { y: 12, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.48,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.2
        )
        .set(body, { height: "auto" });
    } else {
      const currentBodyHeight = body.offsetHeight;
      gsap.set(body, { height: currentBodyHeight });

      tl.to(
        items,
        {
          y: -6,
          autoAlpha: 0,
          duration: 0.2,
          stagger: 0.02,
          ease: "power2.in",
        },
        0
      )
        .to(
          body,
          {
            height: 0,
            opacity: 0,
            duration: 0.46,
            ease: "expo.inOut",
            pointerEvents: "none",
          },
          0.06
        )
        .to(
          surface,
          {
            width: closedWidth,
            borderRadius: 22,
            duration: 0.52,
            ease: "expo.inOut",
          },
          0.06
        )
        .to(
          backdrop,
          {
            autoAlpha: 0,
            duration: 0.38,
            ease: "power2.in",
            pointerEvents: "none",
          },
          0.1
        )
        .set(surface, { clearProps: "width,borderRadius" });
    }

    return () => {
      tl.kill();
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleItemClick = (item: MenuNavItem) => {
    if (item.action === "contact") {
      onOpenContact();
      return;
    }
    onClose();
  };

  return (
    <>
      <div
        ref={backdropRef}
        className={styles.backdrop}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`${styles.anchor} ${isBarRevealed ? styles.revealed : ""}`}
      >
        <div
          ref={surfaceRef}
          id="primary-navigation-overlay"
          className={styles.surface}
          role="region"
          aria-label="Site menu"
        >
          <button
            type="button"
            className={styles.topRow}
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-controls="primary-navigation-list"
          >
            <span className={styles.pillLead}>
              {isOpen ? (
                <span className={styles.brandNote}>yatra zenith</span>
              ) : (
                <span className={styles.bracketMark} aria-hidden="true">
                  [yz]
                </span>
              )}
            </span>

            <span className={styles.toggleWrap}>
              <span className={styles.toggleDot} aria-hidden="true" />
              <span className={styles.toggleLabel}>
                {isOpen ? "close" : "menu"}
              </span>
            </span>
          </button>

          <div
            ref={bodyRef}
            id="primary-navigation-list"
            className={styles.body}
            aria-hidden={!isOpen}
          >
            <nav className={styles.bodyInner} aria-label="Primary Navigation">
              <ul className={styles.navList}>
                {navLinks.map((item) => (
                  <li
                    key={item.label}
                    className={styles.navItem}
                    data-menu-reveal
                  >
                    {item.action === "contact" ? (
                      <button
                        type="button"
                        className={`${styles.navLink} ${styles.navButton}`}
                        onClick={() => handleItemClick(item)}
                        tabIndex={isOpen ? 0 : -1}
                      >
                        <PerspectiveText label={item.label} />
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={styles.navLink}
                        onClick={() => handleItemClick(item)}
                        tabIndex={isOpen ? 0 : -1}
                      >
                        <PerspectiveText label={item.label} />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>

              <MenuFooter />
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
