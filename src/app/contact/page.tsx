"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import MaskReveal from "@/ui/MaskReveal";
import FormIndex from "./components";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

export default function ContactPage() {
  const router = useRouter();
  const rootRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      if (photoWrapRef.current) {
        gsap.fromTo(
          photoWrapRef.current,
          { scale: 1.08 },
          {
            scale: 1,
            duration: 1.45,
            ease: "expo.out",
          }
        );
      }

      gsap.fromTo(
        "[data-contact-watermark]",
        { y: 24, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.1,
          ease: "expo.out",
          delay: 0.08,
        }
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
      <div className={styles.splitShell}>
        <section className={styles.mediaPanel} aria-label="Yatra Zenith Showcase">
          <div ref={photoWrapRef} className={styles.mediaWrap}>
            <Image
              src="/images/sanctuary-terrace.jpg"
              alt="Timber alpine terrace overlooking misty Himalayan pine valleys and snow peaks"
              fill
              priority
              sizes="(max-width: 960px) 100vw, 48vw"
              className={styles.mediaImg}
            />
          </div>
          <div className={styles.mediaScrim} aria-hidden="true" />

          <div className={styles.mediaContent}>
            <Link href="/" className={styles.brandBadge}>
              <span className={styles.brandSubTop}>THE</span>
              <span className={styles.brandMain}>YATRA ZENITH</span>
              <span className={styles.brandTag}>HIMALAYAN ATELIER</span>
            </Link>

            <div className={styles.mediaQuote}>
              <h2 className={styles.quoteHeading}>
                <MaskReveal immediate delay={0.12}>
                  Craft your journey, one ridge at a time.
                </MaskReveal>
                <MaskReveal immediate delay={0.2}>
                  Let&apos;s connect for sanctuaries beyond the ordinary.
                </MaskReveal>
              </h2>
              <MaskReveal immediate delay={0.28} className={styles.quoteSub}>
                Yatra Zenith — Your gateway to private Himalayan passage.
              </MaskReveal>
            </div>
          </div>
        </section>

        <section className={styles.formPanel} aria-label="Contact Form">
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
          </div>
        </section>
      </div>
    </main>
  );
}
