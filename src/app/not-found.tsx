import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="shell max-w-xl text-center">
        <Badge variant="coral">404</Badge>
        <h1 className="mt-6 font-display text-4xl leading-tight md:text-5xl">
          That block isn’t in the kit.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          The page you were after doesn’t exist. The blocks that do exist are all on the demo
          page.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild variant="primary" size="lg">
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Back to the homepage
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/demo">Browse the blocks</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
