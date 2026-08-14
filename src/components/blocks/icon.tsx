import {
  Bolt,
  Boxes,
  Clock,
  Globe2,
  GitBranch,
  LineChart,
  Lock,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";

import type { IconName } from "@/lib/blocks/types";

/**
 * The icon set a client can choose from.
 *
 * A closed map rather than a dynamic import of whatever string is in the
 * database. Two reasons, and the second is the important one: an arbitrary name
 * cannot be tree-shaken, so the bundle would carry every lucide icon; and
 * content that can name a module is content that can reach further than content
 * should.
 */
const ICONS = {
  branch: GitBranch,
  bolt: Bolt,
  lock: Lock,
  chart: LineChart,
  globe: Globe2,
  boxes: Boxes,
  sparkles: Sparkles,
  shield: Shield,
  clock: Clock,
  users: Users,
} as const;

export function BlockIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
