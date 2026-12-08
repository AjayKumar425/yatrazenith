"use client";

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useCmsStore } from "@/lib/galleryCms";
import styles from "./style.module.scss";

gsap.registerPlugin(useGSAP);

type FormStatus = "idle" | "submitting" | "success" | "error";

interface ChoiceOption {
  value: string;
  title: string;
  hint?: string;
}

interface FormData {
  regions: string[];
  placesHint: string;
  season: string;
  targetMonth: string;
  duration: string;
  partyType: string;
  travelStyles: string[];
  name: string;
  email: string;
  phone: string;
  preferredReply: string;
  message: string;
}

const OPEN_REGION_OPTION: ChoiceOption = {
  value: "Open to Suggestions",
  title: "Open to Suggestions",
  hint: "Match the valley to my dates",
};

const SEASON_OPTIONS: ChoiceOption[] = [
  {
    value: "Spring (Mar–May)",
    title: "Spring · Mar–May",
    hint: "Blooming ridges & opening passes",
  },
  {
    value: "Monsoon (Jun–Aug)",
    title: "Monsoon · Jun–Aug",
    hint: "Dry rain-shadow Spiti & Mustang",
  },
  {
    value: "Autumn (Sep–Nov)",
    title: "Autumn · Sep–Nov",
    hint: "Crisp air & clear mountain views",
  },
  {
    value: "Winter (Dec–Feb)",
    title: "Winter · Dec–Feb",
    hint: "Snow trails & quiet valley stays",
  },
  {
    value: "Flexible on Dates",
    title: "Flexible on Timing",
    hint: "Tell me when the route peaks",
  },
];

const DURATION_OPTIONS: ChoiceOption[] = [
  { value: "3–5 Days", title: "3–5 Days" },
  { value: "6–9 Days", title: "6–9 Days" },
  { value: "10–14 Days", title: "10–14 Days" },
  { value: "2+ Weeks / Open", title: "2+ Weeks / Open" },
];

const PARTY_OPTIONS: ChoiceOption[] = [
  { value: "Solo", title: "Solo Traveller" },
  { value: "Two of Us", title: "Two of Us" },
  { value: "Family / Friends (3–5)", title: "Family / Friends (3–5)" },
  { value: "Small Group (6+)", title: "Small Group (6+)" },
];

const TRAVEL_STYLE_OPTIONS: ChoiceOption[] = [
  {
    value: "Slow Stays & Villages",
    title: "Slow Stays & Villages",
    hint: "Family homestays & unhurried mornings",
  },
  {
    value: "Day Hikes & Meadows",
    title: "Day Hikes & Meadows",
    hint: "Guided ridge walks returning to bed",
  },
  {
    value: "Multi-Day Trekking",
    title: "Multi-Day Trekking",
    hint: "Tea-houses, passes & ridge camps",
  },
  {
    value: "Scenic Drives & Culture",
    title: "Scenic Drives & Culture",
    hint: "High valleys, monasteries & local craft",
  },
];

const REPLY_CHANNELS: ChoiceOption[] = [
  { value: "WhatsApp", title: "WhatsApp" },
  { value: "Email", title: "Email" },
  { value: "Phone Call", title: "Phone Call" },
];

const STEPS = [
  {
    num: "01",
    shortLabel: "Region",
    title: "DESTINATION & REGION",
    prompt: "Which Himalayan region calls to you?",
    helper: "Pick one or more areas, or let us recommend based on your dates.",
  },
  {
    num: "02",
    shortLabel: "Season",
    title: "SEASON & TIMING",
    prompt: "When are you thinking of travelling?",
    helper: "Mountain weather shifts fast—seasons help us shape a safe window.",
  },
  {
    num: "03",
    shortLabel: "Style",
    title: "GROUP & TRAVEL STYLE",
    prompt: "Who is travelling and how should days feel?",
    helper: "Choose what matches your group best—you can select multiple styles.",
  },
  {
    num: "04",
    shortLabel: "Details",
    title: "YOUR DETAILS",
    prompt: "Where can we share route ideas?",
    helper: "We reply personally—no automated blasts or sales scripts.",
  },
  {
    num: "05",
    shortLabel: "Review",
    title: "REVIEW & SEND",
    prompt: "Check your trip brief before sending.",
    helper: "Jump back to any step if you want to adjust a preference.",
  },
] as const;

const REGION_HINT_FALLBACKS: Record<string, string> = {
  "himachal-pradesh": "Ridge camps, Spiti & cedar valleys",
  uttarakhand: "Bugyal meadows & forest retreats",
  nepal: "High limestone passes & teahouses",
};

const INITIAL_STATE: FormData = {
  regions: ["Himachal Pradesh"],
  placesHint: "",
  season: "Autumn (Sep–Nov)",
  targetMonth: "",
  duration: "6–9 Days",
  partyType: "Two of Us",
  travelStyles: ["Slow Stays & Villages"],
  name: "",
  email: "",
  phone: "",
  preferredReply: "WhatsApp",
  message: "",
};

function formatList(items: string[], fallback: string): string {
  return items.length > 0 ? items.join(" · ") : fallback;
}

function formatRegionHint(slug: string, tag?: string): string {
  if (REGION_HINT_FALLBACKS[slug]) return REGION_HINT_FALLBACKS[slug];
  if (!tag) return "Guided regional routes & stays";
  return tag
    .split("·")
    .map((part) => {
      const clean = part.trim().toLowerCase();
      return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : "";
    })
    .filter(Boolean)
    .join(" · ");
}

interface OptionGridProps {
  options: ChoiceOption[];
  selected: string | string[];
  multi?: boolean;
  fullWidthLast?: boolean;
  onSelect: (value: string) => void;
}

function OptionGrid({
  options,
  selected,
  multi = false,
  fullWidthLast = false,
  onSelect,
}: OptionGridProps) {
  const isSelected = (value: string) =>
    Array.isArray(selected) ? selected.includes(value) : selected === value;

  return (
    <div className={styles.optionGrid}>
      {options.map((opt, idx) => {
        const active = isSelected(opt.value);
        const spanFull = fullWidthLast && idx === options.length - 1;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            className={`${styles.optionBtn} ${
              active ? styles.optionActive : ""
            } ${spanFull ? styles.optionFullSpan : ""}`}
            onClick={() => onSelect(opt.value)}
          >
            <span className={styles.optionTop}>
              <span className={styles.optionTitle}>{opt.title}</span>
              {multi && (
                <span className={styles.optionBadge} aria-hidden="true">
                  {active ? "✓" : "+"}
                </span>
              )}
            </span>
            {opt.hint && <span className={styles.optionHint}>{opt.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

function ChipRow({
  options,
  selected,
  onSelect,
}: {
  options: ChoiceOption[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className={styles.chipRow}>
      {options.map((opt) => {
        const active = selected === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            className={`${styles.chipBtn} ${active ? styles.optionActive : ""}`}
            onClick={() => onSelect(opt.value)}
          >
            {opt.title}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Multi-step Himalayan trip inquiry flow shared between ContactDrawer and /contact.
 * Synchronizes active destination regions with the CMS store.
 */
export default function FormIndex() {
  const cms = useCmsStore();
  const containerRef = useRef<HTMLElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0);
  const [maxVisitedStep, setMaxVisitedStep] = useState(0);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState<FormData>(INITIAL_STATE);

  const regionOptions = useMemo<ChoiceOption[]>(() => {
    const dynamicRegions = cms.destinations.map((dest) => ({
      value: dest.name,
      title: dest.name,
      hint: formatRegionHint(dest.slug, dest.tag),
    }));
    return [...dynamicRegions, OPEN_REGION_OPTION];
  }, [cms.destinations]);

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
        { scaleX: 1, duration: 0.65, ease: "expo.out" }
      );

      if (stepBodyRef.current) {
        gsap.fromTo(
          stepBodyRef.current.children,
          { y: 12, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            stagger: 0.045,
            ease: "expo.out",
            clearProps: "transform",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [step, status] }
  );

  const clearError = () => {
    if (status === "error") {
      setStatus("idle");
      setErrorMsg("");
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearError();
  };

  const selectSingle = (
    field: "season" | "duration" | "partyType" | "preferredReply",
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearError();
  };

  const toggleRegion = (value: string) => {
    clearError();
    setFormData((prev) => {
      if (value === OPEN_REGION_OPTION.value) {
        return { ...prev, regions: [OPEN_REGION_OPTION.value] };
      }

      const withoutOpen = prev.regions.filter(
        (r) => r !== OPEN_REGION_OPTION.value
      );
      const exists = withoutOpen.includes(value);
      if (exists) {
        const next = withoutOpen.filter((r) => r !== value);
        return {
          ...prev,
          regions: next.length > 0 ? next : [value],
        };
      }
      return { ...prev, regions: [...withoutOpen, value] };
    });
  };

  const toggleTravelStyle = (value: string) => {
    clearError();
    setFormData((prev) => {
      const exists = prev.travelStyles.includes(value);
      if (exists && prev.travelStyles.length === 1) {
        return prev;
      }
      return {
        ...prev,
        travelStyles: exists
          ? prev.travelStyles.filter((item) => item !== value)
          : [...prev.travelStyles, value],
      };
    });
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 0 && formData.regions.length === 0) {
      setErrorMsg("Please choose at least one region or select Open to Suggestions.");
      setStatus("error");
      return false;
    }

    if (targetStep === 3) {
      if (!formData.name.trim()) {
        setErrorMsg("Please enter your name so we know how to address you.");
        setStatus("error");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        setErrorMsg("Please enter a valid email address.");
        setStatus("error");
        return false;
      }
      if (formData.phone.replace(/\D/g, "").length < 7) {
        setErrorMsg("Please enter a phone or WhatsApp number we can reach.");
        setStatus("error");
        return false;
      }
    }
    return true;
  };

  const goToStep = (nextStep: number) => {
    if (nextStep < 0 || nextStep >= STEPS.length || status === "submitting") {
      return;
    }

    if (nextStep > step) {
      for (let i = step; i < nextStep; i++) {
        if (!validateStep(i)) {
          setStep(i);
          return;
        }
      }
    }

    setStatus("idle");
    setErrorMsg("");
    setStep(nextStep);
    setMaxVisitedStep((prev) => Math.max(prev, nextStep));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      goToStep(step + 1);
      return;
    }

    if (!validateStep(3)) {
      setStep(3);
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
    setMaxVisitedStep(0);
    setStatus("idle");
    setErrorMsg("");
  };

  const regionSummary = formatList(formData.regions, "Open to Suggestions");
  const timingSummary = formData.targetMonth.trim()
    ? `${formData.season} · ${formData.targetMonth.trim()}`
    : formData.season;
  const styleSummary = formatList(formData.travelStyles, "Slow Stays & Villages");

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Trip Brief: ${regionSummary} (${formData.season})`
    );
    const body = encodeURIComponent(
      [
        `Name: ${formData.name}`,
        `Email: ${formData.email}`,
        `Phone / WhatsApp: ${formData.phone} (Preferred: ${formData.preferredReply})`,
        `Regions: ${regionSummary}`,
        formData.placesHint.trim()
          ? `Specific places: ${formData.placesHint.trim()}`
          : "",
        `Season / Timing: ${timingSummary}`,
        `Duration: ${formData.duration}`,
        `Group: ${formData.partyType}`,
        `Travel Style: ${styleSummary}`,
        formData.message.trim() ? `Notes: ${formData.message.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    );
    return `mailto:concierge@yatrazenith.com?subject=${subject}&body=${body}`;
  }, [
    formData.duration,
    formData.email,
    formData.message,
    formData.name,
    formData.partyType,
    formData.phone,
    formData.placesHint,
    formData.preferredReply,
    formData.season,
    regionSummary,
    styleSummary,
    timingSummary,
  ]);

  const currentStep = STEPS[step];

  return (
    <section className={styles.formSection} ref={containerRef}>
      {status === "success" ? (
        <div className={styles.successState} role="status">
          <div className={styles.stepHeader}>
            <span className={styles.stepTitle}>BRIEF RECEIVED</span>
            <span className={styles.stepRule} data-step-rule aria-hidden="true" />
            <span className={styles.stepCounter}>[05/05]</span>
          </div>

          <h3 className={styles.successTitle}>
            Thank you, {formData.name}. Your brief is with us.
          </h3>
          <p className={styles.successSubtitle}>
            Someone from the Yatra Zenith team will review your plans for{" "}
            <strong>{regionSummary}</strong> and follow up via{" "}
            {formData.preferredReply} within 24 hours with route options and
            seasonal notes.
          </p>

          <div className={styles.summaryBox}>
            <div className={styles.summaryRow}>
              <span>Region</span>
              <span>{regionSummary}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>When · Length</span>
              <span>
                {timingSummary} · {formData.duration}
              </span>
            </div>
            <div className={styles.summaryRow}>
              <span>Group · Style</span>
              <span>
                {formData.partyType} · {styleSummary}
              </span>
            </div>
          </div>

          <div className={styles.actionsRow}>
            <a href={mailtoHref} className={styles.backBtn}>
              OPEN IN EMAIL APP ↗
            </a>
            <button
              type="button"
              className={styles.submitBtn}
              onClick={handleReset}
            >
              <span>PLAN ANOTHER TRIP</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.stepPills} role="tablist" aria-label="Inquiry steps">
            {STEPS.map((item, idx) => {
              const isCurrent = idx === step;
              const isReachable = idx <= maxVisitedStep || idx <= step + 1;
              return (
                <button
                  key={item.num}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  disabled={!isReachable || status === "submitting"}
                  onClick={() => goToStep(idx)}
                  className={`${styles.stepPill} ${
                    isCurrent ? styles.stepPillActive : ""
                  } ${idx < step ? styles.stepPillDone : ""}`}
                >
                  <span className={styles.stepPillNum}>{item.num}</span>
                  <span className={styles.stepPillName}>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.stepHeader}>
            <span className={styles.stepTitle}>{currentStep.title}</span>
            <span className={styles.stepRule} data-step-rule aria-hidden="true" />
            <span className={styles.stepCounter}>
              [{currentStep.num}/0{STEPS.length}]
            </span>
          </div>

          <div className={styles.stepIntro}>
            <h3 className={styles.stepPrompt}>{currentStep.prompt}</h3>
            <p className={styles.stepHelper}>{currentStep.helper}</p>
          </div>

          <div ref={stepBodyRef} className={styles.stepBody}>
            {step === 0 && (
              <>
                <div className={styles.field}>
                  <span className={styles.label}>
                    Regions <span className={styles.req}>*</span>
                  </span>
                  <OptionGrid
                    options={regionOptions}
                    selected={formData.regions}
                    multi
                    onSelect={toggleRegion}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-places" className={styles.label}>
                    Specific valleys, trails, or stays in mind{" "}
                    <span className={styles.optTag}>(Optional)</span>
                  </label>
                  <input
                    id="contact-places"
                    name="placesHint"
                    type="text"
                    placeholder="e.g. Spiti, Triund, Chopta, Mustang, cedar homestays..."
                    value={formData.placesHint}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className={styles.field}>
                  <span className={styles.label}>
                    Time of Year <span className={styles.req}>*</span>
                  </span>
                  <OptionGrid
                    options={SEASON_OPTIONS}
                    selected={formData.season}
                    fullWidthLast
                    onSelect={(val) => selectSingle("season", val)}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Rough Duration</span>
                  <ChipRow
                    options={DURATION_OPTIONS}
                    selected={formData.duration}
                    onSelect={(val) => selectSingle("duration", val)}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-month" className={styles.label}>
                    Target Month / Dates{" "}
                    <span className={styles.optTag}>(Optional)</span>
                  </label>
                  <input
                    id="contact-month"
                    name="targetMonth"
                    type="text"
                    placeholder="e.g. Mid-October, spring break, or flexible week"
                    value={formData.targetMonth}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className={styles.field}>
                  <span className={styles.label}>Who is Travelling</span>
                  <OptionGrid
                    options={PARTY_OPTIONS}
                    selected={formData.partyType}
                    onSelect={(val) => selectSingle("partyType", val)}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>
                    Preferred Pace &amp; Focus{" "}
                    <span className={styles.optTag}>(Multi-select)</span>
                  </span>
                  <OptionGrid
                    options={TRAVEL_STYLE_OPTIONS}
                    selected={formData.travelStyles}
                    multi
                    onSelect={toggleTravelStyle}
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className={styles.fieldGrid}>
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
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      className={styles.input}
                      disabled={status === "submitting"}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="contact-phone" className={styles.label}>
                      Phone / WhatsApp <span className={styles.req}>*</span>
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
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={styles.input}
                    disabled={status === "submitting"}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Preferred Way to Reply</span>
                  <ChipRow
                    options={REPLY_CHANNELS}
                    selected={formData.preferredReply}
                    onSelect={(val) => selectSingle("preferredReply", val)}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="contact-message" className={styles.label}>
                    Anything else we should plan around?{" "}
                    <span className={styles.optTag}>(Optional)</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    placeholder="Trekking comfort, kids or elders joining, preferred stays, or questions..."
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
                  <span>Regions</span>
                  <span>
                    {regionSummary}
                    {formData.placesHint.trim()
                      ? ` (${formData.placesHint.trim()})`
                      : ""}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Season &amp; Dates</span>
                  <span>{timingSummary}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Duration</span>
                  <span>{formData.duration}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Group · Style</span>
                  <span>
                    {formData.partyType} · {styleSummary}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Contact</span>
                  <span>
                    {formData.name} · {formData.email}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Reply via {formData.preferredReply}</span>
                  <span>{formData.phone}</span>
                </div>
                {formData.message.trim() && (
                  <div className={styles.summaryRow}>
                    <span>Notes</span>
                    <span>{formData.message.trim()}</span>
                  </div>
                )}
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
                onClick={() => goToStep(step - 1)}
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
                  : "SEND BRIEF"}
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <p className={styles.legal}>
            Prefer direct contact? Call or message us below, or view our{" "}
            <Link href="/gallery">regional galleries</Link>.
          </p>
        </form>
      )}
    </section>
  );
}
