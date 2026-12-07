"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface MagneticProps {
  children: React.ReactElement;
  strength?: number;
  disabled?: boolean;
}

export default function MagneticWrapper({
  children,
  strength = 0.35,
  disabled = false,
}: MagneticProps) {
  const magnetic = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const element = magnetic.current;
      if (!element) return;

      if (
        typeof window !== "undefined" &&
        !window.matchMedia(
          "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
        ).matches
      ) {
        return;
      }

      if (disabled) {
        gsap.to(element, {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: "expo.out",
        });
        return;
      }

      const xTo = gsap.quickTo(element, "x", {
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      });
      const yTo = gsap.quickTo(element, "y", {
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      });

      const handleMouseMove = (e: MouseEvent) => {
        const { clientX, clientY } = e;
        const { height, width, left, top } = element.getBoundingClientRect();
        const x = clientX - (left + width / 2);
        const y = clientY - (top + height / 2);
        xTo(x * strength);
        yTo(y * strength);
      };

      const handleMouseLeave = () => {
        xTo(0);
        yTo(0);
      };

      element.addEventListener("mousemove", handleMouseMove);
      element.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        element.removeEventListener("mousemove", handleMouseMove);
        element.removeEventListener("mouseleave", handleMouseLeave);
      };
    },
    { scope: magnetic, dependencies: [strength, disabled] }
  );

  if (!React.isValidElement(children)) {
    return children;
  }

  return React.cloneElement(
    children as React.ReactElement<Record<string, unknown>>,
    {
      ref: magnetic,
    }
  );
}
