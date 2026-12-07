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
 * Minimal footer bar inside the navigation menu overlay displaying direct
 * concierge channels and social links with PerspectiveText hover flips.
 */
export default function MenuFooter() {
  return (
    <footer className={styles.menuFooter} data-menu-footer>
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
    </footer>
  );
}
