"use client";

import * as React from "react";
import { Send } from "lucide-react";

import { LottieIcon, preloadLottie } from "@/components/motion/lottie-icon";
import { SuccessStill } from "@/components/motion/lottie-fallbacks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The interactive half of the enquiry block.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from.
 *
 * Real validation, real error announcement, real success state — and no backend,
 * which the form says on the way in and repeats on the way out. Nothing here
 * implies a message was sent, and the sentence that says so is a content field so
 * that it has to be rewritten deliberately when an inbox does exist.
 *
 * The budget field is a radio group rather than a select: three options do not
 * need a menu, and radios are what a screen-reader user can arrow through and
 * count.
 */

export type ContactLabels = {
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  budgetLegend: string;
  budgets: readonly string[];
  briefLabel: string;
  briefPlaceholder: string;
  submit: string;
  disclaimer: string;
  nameError: string;
  emailError: string;
  emailInvalidError: string;
  briefError: string;
  successTitle: string;
  successBody: string;
  retry: string;
};

type Errors = { name?: string; email?: string; brief?: string };

const FIELD =
  "mt-2 w-full rounded-sm border-2 border-ink bg-paper px-4 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/70";

export function ContactForm({ labels }: { labels: ContactLabels }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [brief, setBrief] = React.useState("");
  // The middle band, because the cheapest option pre-selected reads as a hint.
  const [budget, setBudget] = React.useState(labels.budgets[1] ?? labels.budgets[0]);
  const [errors, setErrors] = React.useState<Errors>({});
  const [sent, setSent] = React.useState(false);
  const [playCount, setPlayCount] = React.useState(0);

  // Per-instance: the harness renders this block once per variant, and a label
  // pointing at another instance's input is worse than no label at all.
  const uid = React.useId();
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    brief: `${uid}-brief`,
    budget: `${uid}-budget`,
  };

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};

    if (!name.trim()) next.name = labels.nameError;
    if (!email.trim()) next.email = labels.emailError;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = labels.emailInvalidError;
    }
    if (brief.trim().length < 12) next.brief = labels.briefError;

    setErrors(next);
    if (Object.keys(next).length) return;

    setSent(true);
    setPlayCount((count) => count + 1);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <div className="size-24">
          <LottieIcon
            src="/lottie/success.json"
            mode="trigger"
            playKey={playCount}
            fallback={<SuccessStill />}
          />
        </div>
        <p className="mt-3 font-display text-xl">{labels.successTitle}</p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{labels.successBody}</p>
        <Button
          variant="outline"
          className="mt-6"
          type="button"
          onClick={() => {
            setSent(false);
            setName("");
            setEmail("");
            setBrief("");
            setErrors({});
          }}
        >
          {labels.retry}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-4 @xl:grid-cols-2">
        <div>
          <label htmlFor={ids.name} className="text-sm font-semibold">
            {labels.nameLabel}
          </label>
          <input
            id={ids.name}
            name="name"
            autoComplete="name"
            placeholder={labels.namePlaceholder}
            value={name}
            onFocus={() => preloadLottie("/lottie/success.json")}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${ids.name}-error` : undefined}
            className={FIELD}
          />
          <p
            id={`${ids.name}-error`}
            role="alert"
            className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
          >
            {errors.name ?? ""}
          </p>
        </div>

        <div>
          <label htmlFor={ids.email} className="text-sm font-semibold">
            {labels.emailLabel}
          </label>
          <input
            id={ids.email}
            name="email"
            type="email"
            autoComplete="email"
            placeholder={labels.emailPlaceholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${ids.email}-error` : undefined}
            className={FIELD}
          />
          <p
            id={`${ids.email}-error`}
            role="alert"
            className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
          >
            {errors.email ?? ""}
          </p>
        </div>
      </div>

      <fieldset className="mt-2">
        <legend className="text-sm font-semibold">{labels.budgetLegend}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {labels.budgets.map((option) => (
            <label
              key={option}
              className={cn(
                "cursor-pointer rounded-sm border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors",
                budget === option ? "bg-ink text-cream" : "bg-paper text-muted hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={ids.budget}
                value={option}
                checked={budget === option}
                onChange={() => setBudget(option)}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor={ids.brief} className="text-sm font-semibold">
          {labels.briefLabel}
        </label>
        <textarea
          id={ids.brief}
          name="brief"
          rows={4}
          placeholder={labels.briefPlaceholder}
          value={brief}
          onChange={(event) => {
            setBrief(event.target.value);
            if (errors.brief) setErrors({ ...errors, brief: undefined });
          }}
          aria-invalid={Boolean(errors.brief)}
          aria-describedby={errors.brief ? `${ids.brief}-error` : undefined}
          className={cn(FIELD, "resize-y")}
        />
        <p
          id={`${ids.brief}-error`}
          role="alert"
          className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
        >
          {errors.brief ?? ""}
        </p>
      </div>

      <Button variant="primary" type="submit" className="mt-3 w-full @xl:w-auto">
        {labels.submit}
        <Send aria-hidden="true" />
      </Button>
      <p className="mt-3 text-xs leading-relaxed text-muted">{labels.disclaimer}</p>
    </form>
  );
}
