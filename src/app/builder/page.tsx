import type { Metadata } from "next";

import { Builder } from "@/components/builder/builder";

export const metadata: Metadata = {
  title: "Builder — proof of concept",
  description:
    "Assemble a page out of Launch Kit blocks, edit the copy in place, retheme it, and build it out as a static page or a Next.js route.",
  // A design in progress is not a thing to index, and the interesting URLs are
  // hash-encoded documents that only mean anything to whoever was sent them.
  robots: { index: false, follow: false },
};

/**
 * No site chrome and no page scroll: the builder is an application, and it manages
 * its own height. It sits outside the (site) route group for the same reason the
 * demo sites do.
 */
export default function BuilderPage() {
  return (
    <main id="main">
      <Builder />
    </main>
  );
}
