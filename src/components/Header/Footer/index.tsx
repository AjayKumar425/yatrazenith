import PerspectiveText from "@/ui/PerspectiveText";
import { menuSocialLinks } from "../data";
import styles from "./style.module.scss";

/**
 * Compact footer bar anchored inside the floating navigation card.
 */
export default function MenuFooter() {
  return (
    <footer className={styles.menuFooter} data-menu-reveal>
      <span className={styles.brandMark}>[yatra zenith]</span>

      <div className={styles.socials}>
        {menuSocialLinks.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer" : undefined}
            className={styles.link}
          >
            <PerspectiveText label={item.label} />
          </a>
        ))}
      </div>
    </footer>
  );
}
