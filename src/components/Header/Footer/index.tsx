"use client";

import { useEffect, useState } from "react";
import PerspectiveText from "@/ui/PerspectiveText";
import { menuContactLinks, menuSocialLinks, type MenuFooterLink } from "../data";
import styles from "./style.module.scss";

function renderFooterLink(item: MenuFooterLink) {
  return (
    <a
      key={item.label}
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noreferrer" : undefined}
      className={styles.link}
    >
      <PerspectiveText label={item.label} />
    </a>
  );
}

/**
 * Minimal footer bar inside the navigation menu overlay displaying studio hours,
 * direct concierge channels, and social links with PerspectiveText hover flips.
 */
export default function MenuFooter() {
  const [istTime, setIstTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setIstTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date())
      );
    };

    const initialTimer = window.setTimeout(updateTime, 0);
    const clock = window.setInterval(updateTime, 30000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(clock);
    };
  }, []);

  return (
    <footer className={styles.menuFooter} data-menu-footer>
      <div className={styles.meta}>
        <span className={styles.metaLabel}>Dehradun &amp; Leh Atelier</span>
        <span className={styles.metaTime}>
          {istTime ? `${istTime} IST` : "Mon–Sat · IST"}
        </span>
      </div>

      <div className={styles.linkGroups}>
        <div className={styles.group}>
          <span className={styles.groupLabel}>Direct</span>
          <div className={styles.links}>
            {menuContactLinks.map(renderFooterLink)}
          </div>
        </div>

        <div className={styles.group}>
          <span className={styles.groupLabel}>Socials</span>
          <div className={styles.links}>
            {menuSocialLinks.map(renderFooterLink)}
          </div>
        </div>
      </div>
    </footer>
  );
}
