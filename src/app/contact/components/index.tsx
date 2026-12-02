"use client";

import styles from "./style.module.scss";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef, useState, type FormEvent, type ChangeEvent } from "react";

gsap.registerPlugin(useGSAP);

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FormData {
    name: string;
    email: string;
    phone: string;
    message: string;
}

const INITIAL_STATE: FormData = {
    name: "",
    email: "",
    phone: "",
    message: "",
};

export default function FormIndex() {
    const containerRef = useRef<HTMLElement>(null);
    const [status, setStatus] = useState<FormStatus>("idle");
    const [formData, setFormData] = useState<FormData>(INITIAL_STATE);

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (status === "error") setStatus("idle");
    };
    return (
        <section className={styles.formSection} ref={containerRef}>
            {status === "success" ? (
                <div className={styles.successState} role="status">
                    <p className={styles.successTitle}>Message received.</p>
                    <p className={styles.successSubtitle}>
                        Thanks for reaching out — I&apos;ll get back to you soon.
                    </p>
                    <button
                        type="button"
                        className={styles.resetButton}
                        onClick={() => setStatus("idle")}
                    >
                        Send another
                    </button>
                </div>
            ) : (
                <form className={styles.form}>
                    <div className={styles.field}>
                        <label htmlFor="contact-name" className={styles.label}>
                            Name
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
                </form>
            )}
        </section>
    );
}