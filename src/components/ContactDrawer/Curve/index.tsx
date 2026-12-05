"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./style.module.scss";

interface CurveProps {
  isOpen: boolean;
}

function buildCurvePath(height: number, controlX: number): string {
  const h = Math.max(height, 1);
  return `M100 0 L100 ${h} Q${controlX} ${h / 2} 100 0`;
}

export default function Curve({ isOpen }: CurveProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const heightRef = useRef(900);
  const stateRef = useRef({ cx: -100 });
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    const updateHeight = () => {
      heightRef.current = window.innerHeight;
      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          buildCurvePath(heightRef.current, stateRef.current.cx)
        );
      }
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      stateRef.current.cx = 100;
      pathEl.setAttribute("d", buildCurvePath(heightRef.current, 100));
      return;
    }

    if (!hasInteractedRef.current) {
      if (!isOpen) {
        stateRef.current.cx = -100;
        pathEl.setAttribute("d", buildCurvePath(heightRef.current, -100));
        return;
      }
      hasInteractedRef.current = true;
    }

    let tween: gsap.core.Tween | null = null;

    if (isOpen) {
      stateRef.current.cx = -100;
      pathEl.setAttribute("d", buildCurvePath(heightRef.current, -100));
      tween = gsap.to(stateRef.current, {
        cx: 100,
        duration: 1.05,
        ease: "expo.out",
        onUpdate: () => {
          pathEl.setAttribute(
            "d",
            buildCurvePath(heightRef.current, stateRef.current.cx)
          );
        },
      });
    } else {
      tween = gsap.to(stateRef.current, {
        cx: -100,
        duration: 0.55,
        ease: "power2.inOut",
        onUpdate: () => {
          pathEl.setAttribute(
            "d",
            buildCurvePath(heightRef.current, stateRef.current.cx)
          );
        },
      });
    }

    return () => {
      tween?.kill();
    };
  }, [isOpen]);

  return (
    <svg className={styles.svgCurve} aria-hidden="true">
      <path ref={pathRef} d="M100 0 L100 900 Q-100 450 100 0" />
    </svg>
  );
}
