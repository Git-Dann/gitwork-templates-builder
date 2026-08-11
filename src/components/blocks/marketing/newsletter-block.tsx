"use client";

import * as React from "react";
import { Send } from "lucide-react";

import { LottieIcon, preloadLottie } from "@/components/motion/lottie-icon";
import { SuccessStill } from "@/components/motion/lottie-fallbacks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Marketing · Newsletter capture.
 *
 * The validation and the success state are real: the form checks the address,
 * shows an inline error tied to the input with aria-describedby, and on success
 * plays the tick Lottie once. What it deliberately does not do is pretend to
 * subscribe anyone — there is no backend on this demo, and the confirmation copy
 * says so rather than implying an email is on its way.
 */
type State = { status: "idle" | "error" | "done"; message?: string };

export function NewsletterBlock() {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<State>({ status: "idle" });
  const [playCount, setPlayCount] = React.useState(0);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setState({ status: "error", message: "Enter an email address to continue." });
      return;
    }
    // Deliberately loose: enough to catch a typo, not enough to reject a valid
    // but unusual address.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setState({ status: "error", message: "That doesn’t look like an email address." });
      return;
    }

    setState({ status: "done" });
    setPlayCount((n) => n + 1);
  }

  return (
    <div className="@container bg-violet px-5 py-12 text-white @xl:px-8 @xl:py-16">
      <div className="mx-auto grid max-w-4xl items-center gap-9 @3xl:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Badge variant="outlineLight" className="border-white/40 text-white/85">
            Monthly, not weekly
          </Badge>
          <h2 className="mt-5 font-display text-3xl leading-tight @xl:text-4xl">
            One email a month about building faster
          </h2>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-white/80">
            What we shipped, what broke, and the bits of the process worth stealing. No sequences,
            no webinars.
          </p>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-cream p-6 text-ink">
          {state.status === "done" ? (
            <div className="flex flex-col items-center py-2 text-center">
              <div className="size-24">
                {/* Plays once per submission — the one animation on the site
                    that confirms an action rather than decorating one. */}
                <LottieIcon
                  src="/lottie/success.json"
                  mode="trigger"
                  playKey={playCount}
                  fallback={<SuccessStill />}
                />
              </div>
              <p className="mt-3 font-display text-xl">Validated, not subscribed</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                <span className="font-semibold text-ink">{email}</span> passed validation. This is a
                demo block with no mailing list behind it, so nothing was sent.
              </p>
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
                Try another address
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <label htmlFor="newsletter-email" className="font-display text-lg">
                Get the next one
              </label>
              <div className="mt-3 flex flex-col gap-3 @xl:flex-row">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@studio.com"
                  value={email}
                  // Warm the tick animation the moment someone starts filling
                  // this in, so the success state plays immediately instead of
                  // waiting on lottie-web. Nobody who ignores the form pays.
                  onFocus={() => preloadLottie("/lottie/success.json")}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (state.status === "error") setState({ status: "idle" });
                  }}
                  aria-invalid={state.status === "error"}
                  aria-describedby={state.status === "error" ? "newsletter-error" : undefined}
                  className="min-w-0 flex-1 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-[0.95rem] placeholder:text-muted/70"
                />
                <Button variant="primary" type="submit">
                  Subscribe
                  <Send aria-hidden="true" />
                </Button>
              </div>

              <p
                id="newsletter-error"
                role="alert"
                className="mt-3 min-h-5 text-sm font-semibold text-coral-deep"
              >
                {state.status === "error" ? state.message : ""}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Demo block — the address is validated in the browser and never sent anywhere.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
