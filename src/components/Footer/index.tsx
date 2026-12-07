"use client";

import Link from "next/link";
import Rounded from "@/ui/Rounded";
import PerspectiveText from "@/ui/PerspectiveText";
import { openContactDrawer } from "@/components/ContactDrawer";
import styles from "./style.module.scss";

interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

const FOOTER_COLUMNS: { title: string; items: FooterLinkItem[] }[] = [
  {
    title: "Sanctuary",
    items: [
      { label: "Home", href: "/#top" },
      { label: "Gallery", href: "/gallery" },
      { label: "About Us", href: "/#about-us" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Regions",
    items: [
      { label: "Himachal Pradesh", href: "/gallery/himachal-pradesh" },
      { label: "Uttarakhand", href: "/gallery/uttarakhand" },
      { label: "Nepal", href: "/gallery/nepal" },
    ],
  },
  {
    title: "Contact",
    items: [
      {
        label: "concierge@yatrazenith.com",
        href: "mailto:concierge@yatrazenith.com",
      },
      { label: "+91 98765 43210", href: "tel:+919876543210" },
      { label: "Instagram ↗", href: "https://instagram.com", external: true },
      { label: "Facebook ↗", href: "https://facebook.com", external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer id="footer" className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topGrid}>
          <div className={styles.introCol}>
            <span className={styles.eyebrow}>
              Stay Inspired, Travel Deeper
            </span>

            <h2 className={styles.statement}>
              Discover a quiet Himalayan retreat where stillness, craft, and
              unhurried passage come together.
            </h2>

            <div className={styles.ctaWrap}>
              <Rounded className={styles.ctaBtn} backgroundColor="#ffffff">
                <button
                  type="button"
                  className={styles.ctaLink}
                  onClick={openContactDrawer}
                >
                  <span>Get in Touch</span>
                  <span className={styles.ctaArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </Rounded>
            </div>
          </div>

          <div className={styles.navCols}>
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <div className={styles.colTitle}>{col.title}</div>
                <ul className={styles.list}>
                  {col.items.map((item) => {
                    const isNativeAnchor =
                      item.external ||
                      item.href.startsWith("mailto:") ||
                      item.href.startsWith("tel:");

                    return (
                      <li key={item.label}>
                        {isNativeAnchor ? (
                          <a
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={item.external ? "noreferrer" : undefined}
                          >
                            <PerspectiveText label={item.label} />
                          </a>
                        ) : (
                          <Link href={item.href}>
                            <PerspectiveText label={item.label} />
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.wordmarkWrap} aria-hidden="true">
        <div className={styles.wordmark}>YATRA ZENITH</div>
      </div>
    </footer>
  );
}
