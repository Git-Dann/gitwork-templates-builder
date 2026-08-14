"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The interactive half of the FAQ block.
 *
 * Split out because a block definition has to stay server-importable: the
 * registry reads `content`, `variants` and `defaults` off it on the server, and
 * a "use client" module's exports arrive there as reference proxies whose
 * properties cannot be read. Putting the definition in the client file fails at
 * build time with "Cannot convert undefined or null to object" when the harness
 * page tries to enumerate the variants. So the schema and the copy stay on the
 * server and only the accordion ships.
 *
 * Built on buttons with aria-expanded/aria-controls rather than a
 * div-and-onClick pattern: it is reachable by Tab, toggles on Enter and Space
 * for free, and announces its state. The panel stays in the DOM and is hidden
 * with `hidden` so in-page search still finds the answer.
 */

export type FaqItem = { question: string; answer: string };

export function FaqAccordion({
  faqs,
  startOpen,
}: {
  faqs: readonly FaqItem[];
  startOpen: boolean;
}) {
  const [open, setOpen] = React.useState<number | null>(startOpen ? 0 : null);

  // Per-instance, because the harness renders this block once per variant and
  // aria-controls pointing at a duplicated id is worse than no id at all.
  const uid = React.useId();

  return (
    <ul className="flex flex-col gap-3">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        const panelId = `${uid}-panel-${i}`;
        const triggerId = `${uid}-trigger-${i}`;

        return (
          <li
            key={faq.question}
            className="overflow-hidden rounded-2xl border-2 border-ink bg-paper"
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                id={triggerId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base leading-snug transition-colors hover:bg-cream @xl:text-lg"
              >
                {faq.question}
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
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="border-t-2 border-dashed border-ink/12 px-5 py-4"
            >
              <p className="text-sm leading-relaxed text-muted">{faq.answer}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
