"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  phone: string;
  region: string;
  season: string;
  guests: string;
  focus: string;
  message: string;
}

const INITIAL_STATE: FormData = {
  name: "",
  email: "",
  phone: "",
  region: "Garhwal & Uttarakhand",
  season: "Autumn Gold (Sep–Nov)",
  guests: "2 Guests",
  focus: "Private Sanctuary",
  message: "",
};

const STEPS = [
  { num: "01", title: "PERSONAL DETAILS" },
  { num: "02", title: "HIMALAYAN REGION" },
  { num: "03", title: "SEASON & PARTY" },
  { num: "04", title: "PACE & PREFERENCES" },
  { num: "05", title: "REVIEW & SUBMIT" },
] as const;

const REGIONS = [
  "Garhwal & Uttarakhand",
  "Ladakh & Indus Valley",
  "Spiti High Desert",
  "Custom Multi-Region",
];

const SEASONS = [
  "Spring (Apr–May)",
  "High Summer (Jun–Aug)",
  "Autumn Gold (Sep–Nov)",
  "Winter Quiet (Dec–Feb)",
];

const GUEST_COUNTS = ["1–2 Guests", "3–6 Guests", "7–10 Guests", "11–14 Guests"];

const FOCUSES = [
  "Private Sanctuary",
  "Guided Expeditions",
  "Thermal & Wellness",
  "Alpine Dining",
];

export default function FormIndex() {
  const containerRef = useRef<HTMLElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState<FormData>(INITIAL_STATE);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) return;

      gsap.fromTo(
        "[data-step-rule]",
        { scaleX: 0 },
        { scaleX: 1, duration: 0.7, ease: "expo.out" }
      );

      if (stepBodyRef.current) {
        gsap.fromTo(
          stepBodyRef.current.children,
          { y: 14, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            stagger: 0.05,
            ease: "expo.out",
            clearProps: "transform",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [step, status] }
  );

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status === "error") {
      setStatus("idle");
      setErrorMsg("");
    }
  };

  const selectOption = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (status === "error") {
      setStatus("idle");
      setErrorMsg("");
    }
  };

  const validateCurrentStep = (): boolean => {
    if (step === 0) {
      if (!formData.name.trim()) {
        setErrorMsg("Please enter your full name.");
        setStatus("error");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        setErrorMsg("Please enter a valid email address.");
        setStatus("error");
        return false;
      }
      if (formData.phone.replace(/\D/g, "").length < 7) {
        setErrorMsg("Please enter a valid contact number.");
        setStatus("error");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStatus("idle");
    setErrorMsg("");
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleBack = () => {
    setStatus("idle");
    setErrorMsg("");
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      handleNext();
      return;
    }
    setStatus("submitting");
    window.setTimeout(() => {
      setStatus("success");
    }, 350);
  };

  const handleReset = () => {
    setFormData(INITIAL_STATE);
    setStep(0);
    setStatus("idle");
    setErrorMsg("");
  };

  const currentStep = STEPS[step];

  return (
    <section className={styles.formSection} ref={containerRef}>
      {status === "success" ? (
        <div className={styles.successState} role="status">
          <div className={styles.stepHeader}>
            <span className={styles.stepTitle}>INQUIRY CONFIRMED</span>
            <span className={styles.stepRule} data-step-rule aria-hidden="true" />
            <span className={styles.stepCounter}>[05/05]</span>
          </div>

          <h3 className={styles.successTitle}>
            Your private brief has been received.
          </h3>
          <p className={styles.successSubtitle}>
            Thank you, {formData.name}. Our Dehradun &amp; Leh concierge desk
            will prepare a tailored {formData.region} dossier within 24 hours.
          </p>

          <div className={styles.summaryBox}>
            <div className={styles.summaryRow}>
              <span>Destination</span>
              <span>{formData.region}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Window</span>
              <span>{formData.season}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Party</span>
              <span>{formData.guests}</span>
            </div>
          </div>

          <button
            type="button"
            className={styles.submitBtn}
            onClick={handleReset}
          >
            <span>START ANOTHER INQUIRY</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.stepHeader}>
            <span className={styles.stepTitle}>{currentStep.title}</span>
            <span className={styles.stepRule} data-step-rule aria-hidden="true" />
            <span className={styles.stepCounter}>
              [{currentStep.num}/0{STEPS.length}]
            </span>
          </div>

          <div ref={stepBodyRef} className={styles.stepBody}>
            {step === 0 && (
              <>
                <div className={styles.field}>
                  <label htmlFor="contact-name" className={styles.label}>
                    Full Name <span className={styles.req}>*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-email" className={styles.label}>
                    Email Address <span className={styles.req}>*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="Your Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-phone" className={styles.label}>
                    Contact Number <span className={styles.req}>*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>
              </>
            )}

            {step === 1 && (
              <div className={styles.field}>
                <span className={styles.label}>
                  Select Region <span className={styles.req}>*</span>
                </span>
                <div className={styles.optionGrid}>
                  {REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      className={`${styles.optionBtn} ${
                        formData.region === region ? styles.optionActive : ""
                      }`}
                      onClick={() => selectOption("region", region)}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <>
                <div className={styles.field}>
                  <span className={styles.label}>
                    Preferred Season <span className={styles.req}>*</span>
                  </span>
                  <div className={styles.optionGrid}>
                    {SEASONS.map((season) => (
                      <button
                        key={season}
                        type="button"
                        className={`${styles.optionBtn} ${
                          formData.season === season ? styles.optionActive : ""
                        }`}
                        onClick={() => selectOption("season", season)}
                      >
                        {season}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>
                    Party Size <span className={styles.req}>*</span>
                  </span>
                  <div className={styles.optionGrid}>
                    {GUEST_COUNTS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        className={`${styles.optionBtn} ${
                          formData.guests === count ? styles.optionActive : ""
                        }`}
                        onClick={() => selectOption("guests", count)}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className={styles.field}>
                  <span className={styles.label}>Primary Experience Focus</span>
                  <div className={styles.optionGrid}>
                    {FOCUSES.map((focus) => (
                      <button
                        key={focus}
                        type="button"
                        className={`${styles.optionBtn} ${
                          formData.focus === focus ? styles.optionActive : ""
                        }`}
                        onClick={() => selectOption("focus", focus)}
                      >
                        {focus}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-message" className={styles.label}>
                    Additional Notes
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    placeholder="Preferred sanctuary, dates, or special requests..."
                    value={formData.message}
                    onChange={handleChange}
                    className={styles.textarea}
                    disabled={status === "submitting"}
                  />
                </div>
              </>
            )}

            {step === 4 && (
              <div className={styles.summaryBox}>
                <div className={styles.summaryRow}>
                  <span>Guest</span>
                  <span>{formData.name}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Email</span>
                  <span>{formData.email}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Phone</span>
                  <span>{formData.phone}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Region</span>
                  <span>{formData.region}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Season · Party</span>
                  <span>
                    {formData.season} · {formData.guests}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Focus</span>
                  <span>{formData.focus}</span>
                </div>
              </div>
            )}
          </div>

          {status === "error" && errorMsg && (
            <p className={styles.errorText} role="alert">
              {errorMsg}
            </p>
          )}

          <div className={styles.actionsRow}>
            {step > 0 && (
              <button
                type="button"
                className={styles.backBtn}
                onClick={handleBack}
                disabled={status === "submitting"}
              >
                ← BACK
              </button>
            )}

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={status === "submitting"}
            >
              <span>
                {step < STEPS.length - 1
                  ? "NEXT"
                  : status === "submitting"
                  ? "SENDING..."
                  : "SUBMIT BRIEF"}
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <p className={styles.legal}>
            By submitting this brief, you agree to our{" "}
            <Link href="/#plan">Terms of Service</Link> and{" "}
            <Link href="/#footer">Privacy Policy</Link>.
          </p>
        </form>
      )}
    </section>
  );
}
