import { Boxes, GitBranch, Globe2, LineChart, Lock, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";

/**
 * SaaS · Feature grid.
 *
 * One column at narrow widths, two at @xl, three at @3xl — driven by the block's
 * own width via container queries.
 */
const features = [
  {
    icon: GitBranch,
    title: "Preview per branch",
    body: "Every push gets its own URL with the branch name in it. Share it, get comments, merge.",
  },
  {
    icon: Zap,
    title: "Edge rendering",
    body: "Pages are served from the nearest region. Cold starts measured in single-digit milliseconds.",
  },
  {
    icon: Lock,
    title: "SSO and audit trails",
    body: "SAML, SCIM provisioning, and an export of who changed what — available on every plan tier.",
  },
  {
    icon: LineChart,
    title: "Real-user vitals",
    body: "LCP, INP and CLS from actual visitors, broken down by route and device class.",
  },
  {
    icon: Globe2,
    title: "Domains without tickets",
    body: "Add a domain, get the DNS records, and certificates renew themselves quietly.",
  },
  {
    icon: Boxes,
    title: "Block library",
    body: "Forty-odd typed components that compose. Drop one in and it inherits your tokens.",
  },
];

export function FeatureGridBlock() {
  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          <Badge variant="violet">Platform</Badge>
          <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
            Everything the deploy pipeline used to do
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            Six things you would otherwise wire together yourself, maintained by someone whose job
            it is.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 @xl:grid-cols-2 @3xl:grid-cols-3">
          {features.map(({ icon: Icon, ...feature }) => (
            <li key={feature.title} className="border-t-2 border-ink/10 pt-5">
              <span className="inline-flex size-10 items-center justify-center rounded-xl border-2 border-ink bg-cream">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg leading-snug">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
