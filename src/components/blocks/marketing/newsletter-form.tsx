"use client";

import * as React from "react";
import { Send } from "lucide-react";

import { LottieIcon, preloadLottie } from "@/components/motion/lottie-icon";
import { SuccessStill } from "@/components/motion/lottie-fallbacks";
import { Button } from "@/components/ui/button";

/**
 * The interactive half of the newsletter block.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from.
 *
 * The validation and the success state are real: the form checks the address,
 * shows an inline error tied to the input with aria-describedby, and on success
 * plays the tick Lottie once. What it deliberately does not do is pretend to
 * subscribe anyone — there is no backend on this demo, and the confirmation copy
 * is a content field precisely so it cannot quietly start claiming otherwise.
 *
 * Every string here comes in as a prop. A form whose copy is editable except for
 * its error messages is a form that ends up half translated.
 */

export type NewsletterLabels = {
  formLabel: string;
  placeholder: string;
  submit: string;
  emptyError: string;
  invalidError: string;
  successTitle: string;
  successBody: string;
  retry: string;
  disclaimer: string;
};

type State = { status: "idle" | "error" | "done"; message?: string };

export function NewsletterForm({ labels }: { labels: NewsletterLabels }) {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<State>({ status: "idle" });
  const [playCount, setPlayCount] = React.useState(0);

  // Per-instance: the harness renders this block once per variant, and a label
  // pointing at the wrong instance's input is worse than no label at all.
  const uid = React.useId();
  const inputId = `${uid}-email`;
  const errorId = `${uid}-error`;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setState({ status: "error", message: labels.emptyError });
      return;
    }
    // Deliberately loose: enough to catch a typo, not enough to reject a valid
    // but unusual address.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setState({ status: "error", message: labels.invalidError });
      return;
    }

    setState({ status: "done" });
    setPlayCount((n) => n + 1);
  }

  if (state.status === "done") {
    return (
      <div className="flex flex-col items-center py-2 text-center">
        <div className="size-24">
          {/* Plays once per submission — the one animation on the site that
              confirms an action rather than decorating one. */}
          <LottieIcon
            src="/lottie/success.json"
            mode="trigger"
            playKey={playCount}
            fallback={<SuccessStill />}
          />
        </div>
        <p className="mt-3 font-display text-xl">{labels.successTitle}</p>
        <p className="mt-2 text-sm font-semibold text-ink">{email}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{labels.successBody}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          type="button"
          onClick={() => {
            setState({ status: "idle" });
            setEmail("");
          }}
        >
          {labels.retry}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={inputId} className="font-display text-lg">
        {labels.formLabel}
      </label>
      <div className="mt-3 flex flex-col gap-3 @xl:flex-row">
        <input
          id={inputId}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={labels.placeholder}
          value={email}
          // Warm the tick animation the moment someone starts filling this in, so
          // the success state plays immediately instead of waiting on lottie-web.
          // Nobody who ignores the form pays.
          onFocus={() => preloadLottie("/lottie/success.json")}
          onChange={(event) => {
            setEmail(event.target.value);
            if (state.status === "error") setState({ status: "idle" });
          }}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? errorId : undefined}
          className="min-w-0 flex-1 rounded-sm border-2 border-ink bg-paper px-4 py-2.5 text-[0.95rem] placeholder:text-muted/70"
        />
        <Button variant="primary" type="submit">
          {labels.submit}
          <Send aria-hidden="true" />
        </Button>
      </div>

      <p id={errorId} role="alert" className="mt-3 min-h-5 text-sm font-semibold text-coral-deep">
        {state.status === "error" ? state.message : ""}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{labels.disclaimer}</p>
    </form>
  );
}
