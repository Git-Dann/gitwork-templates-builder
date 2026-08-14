import type { Metadata } from "next";
import Link from "next/link";

import { GitworkMark } from "@/components/gitwork/gitwork-mark";
import { SignInForm } from "@/components/gitwork/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in — Gitwork Sites",
  description: "Sign in to edit and publish your site.",
  robots: { index: false, follow: false },
};

/**
 * The front door, and the only public page on the platform.
 *
 * There is no marketing here on purpose. This product's marketing is
 * gitwork.co.uk and the Launch Kit site; anyone arriving at app.gitwork.xx has
 * either been invited or works here, and both of them want the same thing,
 * which is the form. So the page is the form, with just enough around it to say
 * whose it is.
 *
 * Set entirely in the Gitwork brand, using the `gw-` token layer: this is our
 * chrome, and it is never themed by a client's design system.
 */
export default function SignInPage() {
  return (
    <main
      id="main"
      className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-gw-ink text-gw-paper"
    >
      <header className="flex items-center justify-between px-6 py-6 md:px-10">
        <GitworkMark variant="lockup-paper" height={30} />
        <p className="font-gw-mono text-[0.62rem] uppercase tracking-[0.18em] text-gw-ink-muted">
          Sites
        </p>
      </header>

      <div className="flex items-start justify-center px-6 pb-14 pt-6 md:items-center md:pb-20 md:pt-0">
        <div className="w-full max-w-[26rem]">
          <p className="font-gw-mono text-[0.62rem] uppercase tracking-[0.18em] text-gw-ink-muted">
            From prompt to production
          </p>

          {/* One accent per page, and this headline is where it is spent.
              Everything else on the page stays paper on ink. */}
          <h1 className="mt-4 font-gw-display text-[2.35rem] font-bold leading-[1.04] tracking-[-0.022em] md:text-[2.9rem]">
            Your site, <em className="not-italic text-gw-signal">your words</em>.
          </h1>

          <p className="mt-4 max-w-[42ch] font-gw-body text-[1.02rem] leading-relaxed text-gw-ink-muted">
            Sign in to edit your pages and publish them. We look after the
            structure, the brand and the speed.
          </p>

          <div className="mt-9">
            <SignInForm />
          </div>

          <p className="mt-8 font-gw-body text-[0.85rem] leading-relaxed text-gw-ink-muted">
            No account yet? Gitwork sets these up. Ask whoever you deal with, or{" "}
            <Link
              href="https://gitwork.co.uk"
              className="text-gw-paper underline decoration-gw-ink-rule underline-offset-4 transition-colors hover:decoration-gw-signal"
            >
              get in touch
            </Link>
            .
          </p>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gw-ink-rule px-6 py-5 font-gw-mono text-[0.6rem] uppercase tracking-[0.16em] text-gw-ink-muted md:px-10">
        <span>gitwork.co.uk</span>
        <span>Global build capacity, UK quality control</span>
      </footer>
    </main>
  );
}
