"use client";

import * as React from "react";
import { Send } from "lucide-react";

import { LottieIcon, preloadLottie } from "@/components/motion/lottie-icon";
import { SuccessStill } from "@/components/motion/lottie-fallbacks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Portfolio · Project enquiry form.
 *
 * Real validation, real error announcement, real success state — and no backend,
 * which the form says on the way in and repeats on the way out. Nothing here
 * implies a message was sent.
 *
 * The budget field is a radio group rather than a select: three options do not
 * need a menu, and radios are what a screen-reader user can arrow through and
 * count.
 */
type Errors = { name?: string; email?: string; brief?: string };

const budgets = ["£5–10k", "£10–20k", "£20k+"];

export function ContactBlock() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [brief, setBrief] = React.useState("");
  const [budget, setBudget] = React.useState(budgets[1]);
  const [errors, setErrors] = React.useState<Errors>({});
  const [sent, setSent] = React.useState(false);
  const [playCount, setPlayCount] = React.useState(0);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};

    if (!name.trim()) next.name = "Tell me who you are.";
    if (!email.trim()) next.email = "I need somewhere to reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = "That doesn’t look like an email address.";
    }
    if (brief.trim().length < 12) next.brief = "A sentence or two is plenty — just not one word.";

    setErrors(next);
    if (Object.keys(next).length) return;

    setSent(true);
    setPlayCount((count) => count + 1);
  }

  const field =
    "mt-2 w-full rounded-sm border-2 border-ink bg-paper px-4 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/70";

  return (
    <div className="@container on-ink bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div className="mx-auto grid max-w-4xl gap-10 @3xl:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Badge variant="outlineLight">Enquiries</Badge>
          <h2 className="mt-5 font-display text-3xl leading-tight @xl:text-4xl">
            Tell me what you are trying to fix
          </h2>
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-cream/70">
            I reply to everything within two working days, including the ones I turn down — usually
            with a suggestion of who would be better for it.
          </p>
          <dl className="mt-8 space-y-4 border-t border-ink-line pt-6 text-sm">
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                Next availability
              </dt>
              <dd className="mt-1 font-semibold">March, two projects</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                Based in
              </dt>
              <dd className="mt-1 font-semibold">Leeds, working anywhere in the UK</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl border-2 border-ink bg-cream p-6 text-ink">
          {sent ? (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="size-24">
                <LottieIcon
                  src="/lottie/success.json"
                  mode="trigger"
                  playKey={playCount}
                  fallback={<SuccessStill />}
                />
              </div>
              <p className="mt-3 font-display text-xl">Validated, not sent</p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                Everything you entered passed validation. This is a demo block with no inbox behind
                it, so <span className="font-semibold text-ink">{name.trim()}</span>&rsquo;s enquiry
                went nowhere.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                type="button"
                onClick={() => {
                  setSent(false);
                  setName("");
                  setEmail("");
                  setBrief("");
                }}
              >
                Fill it in again
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <div className="grid gap-4 @xl:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="text-sm font-semibold">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    placeholder="Rachel Coombe"
                    value={name}
                    onFocus={() => preloadLottie("/lottie/success.json")}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors({ ...errors, name: undefined });
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    className={field}
                  />
                  <p
                    id="contact-name-error"
                    role="alert"
                    className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
                  >
                    {errors.name ?? ""}
                  </p>
                </div>

                <div>
                  <label htmlFor="contact-email" className="text-sm font-semibold">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@practice.co.uk"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email) setErrors({ ...errors, email: undefined });
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    className={field}
                  />
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
                  >
                    {errors.email ?? ""}
                  </p>
                </div>
              </div>

              <fieldset className="mt-2">
                <legend className="text-sm font-semibold">Rough budget</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {budgets.map((option) => (
                    <label
                      key={option}
                      className={`cursor-pointer rounded-sm border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                        budget === option
                          ? "bg-ink text-cream"
                          : "bg-paper text-muted hover:text-ink"
                      }`}
                    >
                      <input
                        type="radio"
                        name="budget"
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
                <label htmlFor="contact-brief" className="text-sm font-semibold">
                  What are you trying to fix?
                </label>
                <textarea
                  id="contact-brief"
                  name="brief"
                  rows={4}
                  placeholder="We take bookings through a six-step form and lose most people at step three."
                  value={brief}
                  onChange={(event) => {
                    setBrief(event.target.value);
                    if (errors.brief) setErrors({ ...errors, brief: undefined });
                  }}
                  aria-invalid={Boolean(errors.brief)}
                  aria-describedby={errors.brief ? "contact-brief-error" : undefined}
                  className={`${field} resize-y`}
                />
                <p
                  id="contact-brief-error"
                  role="alert"
                  className="mt-1.5 min-h-4 text-xs font-semibold text-coral-deep"
                >
                  {errors.brief ?? ""}
                </p>
              </div>

              <Button variant="primary" type="submit" className="mt-3 w-full @xl:w-auto">
                Send it
                <Send aria-hidden="true" />
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Demo block — everything is validated in the browser and nothing is sent anywhere.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
