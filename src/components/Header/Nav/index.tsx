"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import PerspectiveText from "@/ui/PerspectiveText";
import { navLinks, type MenuNavItem } from "../data";
import MenuFooter from "../Footer";
import styles from "./style.module.scss";

export interface HeaderNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact: () => void;
}

/**
 * Minimal full-screen navigation overlay with PerspectiveText links and MenuFooter.
 */
export default function HeaderNav({
  isOpen,
  onClose,
  onOpenContact,
}: HeaderNavProps) {
  const pathname = usePathname();
  const overlayRef = useRef<HTMLElement>(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    document.body.style.overflow = isOpen ? "hidden" : "";

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(overlay, {
        clipPath: isOpen ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
        pointerEvents: isOpen ? "auto" : "none",
      });
      return () => {
        document.body.style.overflow = "";
      };
    }

    if (!hasInteractedRef.current) {
      if (!isOpen) {
        gsap.set(overlay, {
          clipPath: "inset(0 0 100% 0)",
          pointerEvents: "none",
        });
        return () => {
          document.body.style.overflow = "";
        };
      }
      hasInteractedRef.current = true;
    }

    const tl = gsap.timeline();
    tl.to(overlay, {
      clipPath: isOpen ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
      duration: isOpen ? 0.85 : 0.7,
      ease: "expo.inOut",
      pointerEvents: isOpen ? "auto" : "none",
    });

    if (isOpen) {
      const items = overlay.querySelectorAll("[data-menu-reveal]");
      const footer = overlay.querySelector("[data-menu-footer]");

      tl.fromTo(
        items,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.85,
          stagger: 0.06,
          ease: "expo.out",
          clearProps: "transform",
        },
        0.18
      );

      if (footer) {
        tl.fromTo(
          footer,
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.7,
            ease: "expo.out",
            clearProps: "transform",
          },
          0.3
        );
      }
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
    <nav
      ref={overlayRef}
      id="primary-navigation-overlay"
      className={styles.overlay}
      aria-label="Primary Navigation"
      aria-hidden={!isOpen}
      data-lenis-prevent
    >
      <div className={styles.overlayInner}>
        <div className={styles.navSection}>
          <span className={styles.sectionLabel}>Navigation</span>

          <ul className={styles.navList}>
            {navLinks.map((item) => {
              const isActive =
                item.action !== "contact" && pathname === item.href;

              const rowContent = (
                <span className={styles.navMask}>
                  <span className={styles.navRow} data-menu-reveal>
                    <span className={styles.navNum}>{item.num}</span>
                    <span className={styles.navLabel}>
                      <PerspectiveText label={item.label} />
                    </span>
                    <span
                      className={`${styles.navIndicator} ${
                        isActive ? styles.navIndicatorActive : ""
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </span>
              );

              return (
                <li
                  key={item.num}
                  className={`${styles.navItem} ${
                    isActive ? styles.navItemActive : ""
                  }`}
                >
                  {item.action === "contact" ? (
                    <button
                      type="button"
                      className={`${styles.navLink} ${styles.navButton}`}
                      onClick={() => handleItemClick(item)}
                      tabIndex={isOpen ? 0 : -1}
                    >
                      {rowContent}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className={styles.navLink}
                      onClick={() => handleItemClick(item)}
                      tabIndex={isOpen ? 0 : -1}
                    >
                      {rowContent}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <MenuFooter />
      </div>
    </nav>
  );
}
