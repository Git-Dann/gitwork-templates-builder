import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

/**
 * Wears the site chrome itself. Next resolves the global 404 against the *root*
 * layout, which deliberately carries no header or footer — that moved into the
 * (site) route group so the /preview demo sites could opt out of it.
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="bg-cream py-24 md:py-32">
          <div className="shell max-w-xl text-center">
            <Badge variant="coral">404</Badge>
            <h1 className="mt-6 font-display text-4xl leading-tight md:text-5xl">
              That block isn’t in the kit.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              The page you were after doesn’t exist. What does exist: every block on the demo page,
              and three complete demo sites built out of them.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild variant="primary" size="lg">
                <Link href="/">
                  <ArrowLeft aria-hidden="true" />
                  Back to the homepage
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/demo">Blocks and demo sites</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
