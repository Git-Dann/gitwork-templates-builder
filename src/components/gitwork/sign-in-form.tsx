"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";

/**
 * The sign-in form, ahead of the auth behind it.
 *
 * Auth.js lands in milestone 2. Until it does, this validates the address and
 * then says plainly that it cannot send anything yet, because the alternative
 * is a form that swallows an email and shows "check your inbox" for a link that
 * will never arrive. That is the worst possible version: it costs the person
 * their time twice, once waiting and once working out why.
 *
 * The validation is real and stays. When `signIn` exists, the only change is
 * what happens after the address passes.
 */
type State = { status: "idle" | "error" | "unbuilt"; message?: string };

export function SignInForm() {
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<State>({ status: "idle" });
  const describedBy = state.status === "error" ? "sign-in-error" : undefined;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!value) {
      setState({ status: "error", message: "Enter your email address to continue." });
      return;
    }
    // Loose on purpose: enough to catch a typo, not enough to reject a valid
    // but unusual address.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setState({ status: "error", message: "That does not look like an email address." });
      return;
    }

    setState({ status: "unbuilt" });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label
        htmlFor="sign-in-email"
        className="block font-gw-mono text-[0.6rem] uppercase tracking-[0.16em] text-gw-ink-muted"
      >
        Email address
      </label>

      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
        <input
          id="sign-in-email"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (state.status !== "idle") setState({ status: "idle" });
          }}
          aria-invalid={state.status === "error"}
          aria-describedby={describedBy}
          placeholder="you@company.co.uk"
          className="min-w-0 flex-1 rounded-full border border-gw-ink-rule bg-gw-white/5 px-5 py-3 font-gw-body text-[0.95rem] text-gw-paper placeholder:text-gw-ink-muted focus:border-gw-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-gw-signal/60"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gw-signal px-6 py-3 font-gw-body text-[0.95rem] font-semibold text-gw-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gw-signal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-gw-ink"
        >
          Send me a link
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* One live region for both outcomes, so a screen reader hears whichever
          one happens without the other having to exist in the DOM first. */}
      <div aria-live="polite" className="mt-3 empty:mt-0">
        {state.status === "error" && (
          <p
            id="sign-in-error"
            className="font-gw-body text-[0.85rem] leading-relaxed text-gw-signal"
          >
            {state.message}
          </p>
        )}

        {state.status === "unbuilt" && (
          <div className="rounded-2xl border border-gw-ink-rule bg-gw-white/5 px-4 py-3.5">
            <p className="font-gw-mono text-[0.58rem] uppercase tracking-[0.16em] text-gw-ink-muted">
              Not connected yet
            </p>
            <p className="mt-1.5 font-gw-body text-[0.88rem] leading-relaxed text-gw-paper">
              Sign-in is still being built, so no link has been sent and your address has not been
              stored. The form works; the post box behind it does not exist yet.
            </p>
          </div>
        )}
      </div>
    </form>
  );
}
