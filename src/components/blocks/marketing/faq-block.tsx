"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Marketing · FAQ accordion.
 *
 * Built on buttons with aria-expanded/aria-controls rather than a div-and-onClick
 * pattern: it is reachable by Tab, toggles on Enter and Space for free, and
 * announces its state. The panel stays in the DOM and is hidden with `hidden`
 * so in-page search still finds the answer.
 */
const faqs = [
  {
    q: "How long does a build actually take?",
    a: "Two to four weeks from kickoff for a standard marketing site, assuming content is ready. The first shareable preview URL usually lands within four days.",
  },
  {
    q: "Who owns the code at the end?",
    a: "You do, outright. The repository is transferred to your organisation on the final invoice, along with the deploy configuration and a written handover.",
  },
  {
    q: "Can we edit the content ourselves?",
    a: "Yes. Copy and images live in typed content files by default, and we can wire a CMS in if your team would rather not touch a repository.",
  },
  {
    q: "What happens if something breaks after launch?",
    a: "Thirty days of fixes are included for anything that shipped broken. After that we offer a monthly retainer covering monitoring, dependency updates and small changes.",
  },
  {
    q: "Do you work with our existing brand guidelines?",
    a: "Usually, yes — we translate them into design tokens so the site stays consistent with print and product. If the guidelines are thin, we extend them and hand back the additions.",
  },
];

export function FaqBlock() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto grid max-w-4xl gap-9 @3xl:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Badge variant="outline">FAQ</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            The five things everyone asks
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            Still stuck on something? Reply to any of our emails and a person answers.
          </p>
        </div>

        <ul className="flex flex-col gap-3">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li key={faq.q} className="overflow-hidden rounded-2xl border-2 border-ink bg-paper">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    id={`faq-trigger-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base leading-snug transition-colors hover:bg-cream @xl:text-lg"
                  >
                    {faq.q}
                    <Plus
                      className={cn(
                        "size-5 shrink-0 transition-[rotate] duration-200 ease-out motion-reduce:transition-none",
                        isOpen && "rotate-45",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${i}`}
                  hidden={!isOpen}
                  className="border-t-2 border-dashed border-ink/12 px-5 py-4"
                >
                  <p className="text-sm leading-relaxed text-muted">{faq.a}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
