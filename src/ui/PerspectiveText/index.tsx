import type { ReactNode } from "react";
import styles from "./style.module.scss";

export interface PerspectiveTextProps {
  label?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Renders a 3D perspective text roll-on-hover pair that flips cleanly inside
 * standalone containers or interactive links/buttons.
 */
export default function PerspectiveText({
  label,
  children,
  className = "",
}: PerspectiveTextProps) {
  const content = label ?? children;

  return (
    <span className={`${styles.wrapper} ${className}`.trim()}>
      <span className={styles.perspectiveText}>
        <span className={styles.face}>{content}</span>
        <span className={styles.face} aria-hidden="true">
          {content}
        </span>
      </span>
    </span>
  );
}
