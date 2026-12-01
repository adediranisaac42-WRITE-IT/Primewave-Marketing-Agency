"use client";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { validateReview, type ReviewInput } from "@/lib/review-schema";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "success" | "error";
const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof ReviewInput, string>>>({});
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const raw = {
      name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), business: String(fd.get("business") ?? ""),
      website: String(fd.get("website") ?? ""),
      quote: String(fd.get("quote") ?? ""), rating, consent: fd.get("consent") === "on", company_fax: String(fd.get("company_fax") ?? ""),
    };
    const v = validateReview(raw);
    setErrors(v.errors);
    if (!v.ok) {
      setStatus("error"); setMessage("Please check the highlighted fields.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...raw, started_at: startedAt.current }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.fields) setErrors(json.fields);
        throw new Error(json.error ?? "Something went wrong.");
      }
      setStatus("success");
      form.reset(); setRating(0);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  const field = (name: keyof ReviewInput) => ({
    id: name, name, "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-err` : undefined,
    className: cn("field", errors[name] && "border-red-400 focus:border-red-500 focus:ring-red-100"),
  });
  const Err = ({ name }: { name: keyof ReviewInput }) =>
    errors[name] ? <p id={`${name}-err`} className="mt-1.5 text-sm text-red-600">{errors[name]}</p> : null;

  if (status === "success") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} role="status"
        className="flex flex-col items-center rounded-3xl border border-line bg-surface p-12 text-center shadow-card">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent"><CheckCircle2 className="h-8 w-8" /></span>
        <h2 className="mt-6 text-3xl font-bold text-white">Thank you for your review!</h2>
        <p className="mt-3 max-w-md text-muted">We really appreciate you taking the time. Your review will appear on our website once our team has checked it.</p>
        <Button href="/" variant="ghost" className="mt-8" arrow={false}>Back to the homepage</Button>
      </motion.div>
    );
  }

  const shown = hover || rating;

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-surface p-6 shadow-card md:p-10">
      {/* Honeypot — hidden from humans and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company_fax">Leave this empty</label>
        <input id="company_fax" name="company_fax" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset>
        <legend className="label">Your rating *</legend>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)} onMouseEnter={() => setHover(n)}
              className="rounded-md p-1 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Star className={cn("h-8 w-8 transition", n <= shown ? "fill-amber-400 text-amber-400" : "text-white/25")} />
            </button>
          ))}
          <span className="ml-3 text-sm font-medium text-muted">{ratingWords[shown]}</span>
        </div>
        {errors.rating && <p className="mt-1.5 text-sm text-red-600">{errors.rating}</p>}
      </fieldset>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div><label htmlFor="name" className="label">Your name *</label><input {...field("name")} autoComplete="name" required /><Err name="name" /></div>
        <div><label htmlFor="email" className="label">Email address *</label><input {...field("email")} type="email" autoComplete="email" required /><Err name="email" /><p className="mt-1.5 text-xs text-muted">Never shown publicly.</p></div>
        <div><label htmlFor="business" className="label">Business or store name</label><input {...field("business")} autoComplete="organization" placeholder="e.g. Founder, Acme Store" /><Err name="business" /></div>
        <div><label htmlFor="website" className="label">Your website or store</label><input {...field("website")} inputMode="url" autoComplete="url" placeholder="yourstore.com" /><Err name="website" /><p className="mt-1.5 text-xs text-muted">Optional. Linked from your review so visitors can see the work.</p></div>
        <div className="md:col-span-2">
          <label htmlFor="quote" className="label">Your review *</label>
          <textarea {...field("quote")} rows={6} placeholder="What did we work on together, and how did it go?" required /><Err name="quote" />
        </div>
      </div>

      <label className="mt-6 flex items-start gap-3 text-sm text-muted">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D6FF2]" aria-invalid={errors.consent ? true : undefined} />
        <span>I agree that Primewave Marketing Agency can show my review, name, business name and website on its website. *</span>
      </label>
      {errors.consent && <p className="mt-1.5 text-sm text-red-600">{errors.consent}</p>}

      <AnimatePresence>
        {status === "error" && (
          <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />{message}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-8 flex justify-end">
        <Button type="submit" disabled={status === "sending"} arrow={status !== "sending"}>
          {status === "sending" ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Sending…</span> : "Submit Review"}
        </Button>
      </div>
    </form>
  );
}
