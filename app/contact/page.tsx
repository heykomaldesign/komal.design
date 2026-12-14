"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Em } from "@/components/ui";

const PROJECT_TYPES = [
  "Product / SaaS",
  "Website",
  "E-commerce",
  "App",
  "Branding",
  "Something else",
];
const TIMINGS = [
  "As soon as possible",
  "In 1-3 Months",
  "Later this year",
  "Just exploring",
];
const GREETINGS = ["hello!", "hola!", "bonjour!", "नमस्ते!", "こんにちは!"];

type FormStatus = "idle" | "submitting" | "sent" | "error";

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`t-body-sm whitespace-nowrap rounded-full border border-black/80 px-[14px] py-[7px] transition-colors duration-200 ${
        active ? "bg-black text-white" : "bg-transparent text-black/70 hover:bg-black/5"
      }`}
    >
      {label}
    </button>
  );
}

const labelCls = "t-body font-medium text-black";
const fieldCls =
  "t-body-sm w-full border-0 border-b border-black/30 bg-transparent px-0 pb-4 pt-5 text-black outline-none transition-colors placeholder:text-black/40 focus:border-black";

export default function ContactPage() {
  const [type, setType] = useState<string | null>(null);
  const [timing, setTiming] = useState<string | null>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [greetingIndex, setGreetingIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pageLoaded = document.readyState === "complete";
    let interval: number | undefined;

    const startRotation = () => {
      if (interval !== undefined) window.clearInterval(interval);
      interval = window.setInterval(() => {
        setGreetingIndex((index) => (index + 1) % GREETINGS.length);
      }, pageLoaded ? 2200 : 100);
    };

    const handleLoad = () => {
      pageLoaded = true;
      startRotation();
    };

    if (!pageLoaded) window.addEventListener("load", handleLoad, { once: true });
    startRotation();

    return () => {
      if (interval !== undefined) window.clearInterval(interval);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    const form = e.currentTarget;
    const f = new FormData(form);

    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name") ?? "",
          email: f.get("email") ?? "",
          website: f.get("website") ?? "",
          projectType: type ?? "",
          timing: timing ?? "",
          message: f.get("message") ?? "",
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        return;
      }

      form.reset();
      setType(null);
      setTiming(null);
      setStatus("sent");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please check your connection and try again.");
    }
  }

  return (
    <main className="relative min-h-screen tablet:[--gutter:2.7vw]">
      <Navbar />

      <section className="px-5 pb-16 pt-12 tablet:px-[2.7vw] tablet:pb-24 tablet:pt-[72px]">
        {/* Heading + intro */}
        <div className="grid items-center gap-6 laptop:grid-cols-[59%_1fr]">
          <h1 className="t-h1 font-medium">
            Want to <Em>discuss</Em> a new
            <br className="hidden tablet:block" /> project? Just say{" "}
            <span key={greetingIndex} className="text-accent greeting-swap">
              {GREETINGS[greetingIndex]}
            </span>
          </h1>
          <p className="t-body-lg text-black/90 laptop:max-w-[640px]">
            Two things about your project and a rough budget
            <br className="hidden min-[1440px]:block" /> are enough to start.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={onSubmit}
          className="mt-14 w-full tablet:mt-[150px] tablet:max-laptop:mt-[75px] tablet:w-[48%] tablet:min-w-[520px] tablet:max-laptop:w-full tablet:max-laptop:min-w-0"
        >
          <div>
            <label htmlFor="name" className={labelCls}>
              Enter Your Name
            </label>
            <input
              id="name"
              name="name"
              required
              autoComplete="name"
              placeholder="Name"
              className={fieldCls}
            />
          </div>

          <div className="mt-6">
            <label htmlFor="email" className={labelCls}>
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Abc@gmail.com"
              className={fieldCls}
            />
          </div>

          <div className="mt-6">
            <label htmlFor="website" className={labelCls}>
              Current Website (If Available)
            </label>
            <input
              id="website"
              name="website"
              autoComplete="url"
              placeholder="website.com"
              className={fieldCls}
            />
          </div>

          <fieldset className="mt-6">
            <legend className={labelCls}>What Kind Of Project?</legend>
            <div className="mt-5 flex flex-wrap gap-[10px]">
              {PROJECT_TYPES.map((t) => (
                <Chip
                  key={t}
                  label={t}
                  active={type === t}
                  onClick={() => setType(type === t ? null : t)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-9">
            <legend className={labelCls}>Timing (Optional)</legend>
            <div className="mt-5 flex flex-wrap gap-[10px]">
              {TIMINGS.map((t) => (
                <Chip
                  key={t}
                  label={t}
                  active={timing === t}
                  onClick={() => setTiming(timing === t ? null : t)}
                />
              ))}
            </div>
          </fieldset>

          <div className="mt-9">
            <label htmlFor="message" className={labelCls}>
              Message (Optional)
            </label>
            <textarea
              id="message"
              name="message"
              rows={2}
              className={`${fieldCls} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="t-body-sm max-tablet:!text-[16px] mt-10 inline-flex h-[58px] w-full items-center justify-center rounded-full bg-black text-white transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#FF5D37] [@media(hover:hover)]:hover:text-black tablet:w-[400px] tablet:max-laptop:w-full"
          >
            {status === "submitting"
              ? "Sending..."
              : status === "sent"
                ? "Brief sent! Thank you."
                : "Send the brief"}
          </button>

          {status === "error" && errorMessage && (
            <p role="alert" className="mt-4 text-[14px] text-[#d9381e]">
              {errorMessage}
            </p>
          )}

          {status === "sent" && (
            <p role="status" className="mt-4 text-[14px] text-black/80">
              Your message has been sent directly to hey.komaldesign@gmail.com.
            </p>
          )}
        </form>
      </section>

      <Footer showCta={false} />
    </main>
  );
}
