"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Rounded from "@/ui/Rounded";
import { openContactDrawer } from "@/components/ContactDrawer";
import HeaderNav from "./Nav";
import styles from "./style.module.scss";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasRevealed, setHasRevealed] = useState(false);
  const contactTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onReveal = () => setHasRevealed(true);
    window.addEventListener("reveal-header", onReveal);
    const fallback = window.setTimeout(() => setHasRevealed(true), 2200);

    const onScroll = () => {
      const threshold = isHome ? window.innerHeight * 0.72 : 24;
      setIsScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("reveal-header", onReveal);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(fallback);
      if (contactTimerRef.current !== null) {
        window.clearTimeout(contactTimerRef.current);
      }
    };
  }, [isHome]);

  const handleOpenContact = () => {
    if (contactTimerRef.current !== null) {
      window.clearTimeout(contactTimerRef.current);
    }
    if (isOpen) {
      setIsOpen(false);
      contactTimerRef.current = window.setTimeout(() => {
        contactTimerRef.current = null;
        openContactDrawer();
      }, 140);
      return;
    }
    openContactDrawer();
  };

  if (pathname === "/contact") {
    return null;
  }

  const useLightSurface = (!isHome || isScrolled) && !isOpen;
  const isBarRevealed = !isHome || hasRevealed;

  return (
    <>
      <header
        className={`${styles.header} ${useLightSurface ? styles.lightSurface : ""} ${
          isBarRevealed ? styles.revealed : ""
        }`}
      >
        <Link
          href="/"
          className={styles.brand}
          onClick={() => setIsOpen(false)}
          aria-label="Yatra Zenith Home"
        >
          <span className={styles.logoFrame}>
            <Image
              src="/images/logo.png"
              alt="Yatra Zenith"
              width={32}
              height={32}
              preload
              className={styles.logoImg}
            />
          </span>
          <span className={styles.brandTitle}>Yatra Zenith</span>
        </Link>

        <div className={styles.actions}>
          <Rounded
            className={styles.cta}
            backgroundColor={useLightSurface ? "#141413" : "#f6f5f1"}
          >
            <button
              type="button"
              className={styles.ctaInner}
              onClick={handleOpenContact}
            >
              <span>Contact</span>
            </button>
          </Rounded>
        </div>
      </header>

      <HeaderNav
        isOpen={isOpen}
        isBarRevealed={isBarRevealed}
        onToggle={() => setIsOpen((v) => !v)}
        onClose={() => setIsOpen(false)}
        onOpenContact={handleOpenContact}
      />
    </>
  );
}
