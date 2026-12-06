"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import FormIndex from "./components";
import ContactFooter from "./components/Footer";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

export default function ContactPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      if (!root || !panel) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      gsap.fromTo(
        panel,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.78, ease: "expo.out" }
      );

      gsap.fromTo(
        "[data-contact-watermark]",
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", delay: 0.14 }
      );
    },
    { scope: rootRef }
  );

  const handleClose = () => {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  };

  return (
    <main ref={rootRef} className={styles.page}>
      <section ref={panelRef} className={styles.formPanel} aria-label="Contact Form">
        <div className={styles.topBar}>
          <button
            type="button"
            onClick={handleClose}
            className={styles.closeBtn}
          >
            CLOSE
          </button>
        </div>

        <div
          className={styles.watermark}
          data-contact-watermark
          aria-hidden="true"
        >
          CONTACT
        </div>

        <div className={styles.formInner}>
          <FormIndex />
          <ContactFooter />
        </div>
      </section>
    </main>
  );
}
