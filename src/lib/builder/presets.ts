import { HOUSE_THEME, type Doc } from "@/lib/builder/types";
import { kitSiteList, kitSites } from "@/lib/kit-sites";
import type { KitId } from "@/lib/kits";

/**
 * Starting points.
 *
 * The three kit presets are the same section orders the demo sites use, read
 * straight from lib/kit-sites — so a preset can never drift from the site it
 * claims to be. Ids are derived from the block id and its position rather than
 * generated, because a preset is rendered on the server first and a random id
 * would not survive hydration.
 */
function fromKit(kit: KitId): Doc {
  const site = kitSites[kit];
  return {
    name: `${site.brand} — ${site.kind}`,
    kit,
    theme: HOUSE_THEME,
    blocks: site.sections.map((section, index) => ({
      id: `${section.block}-${index}`,
      block: section.block,
      text: {},
    })),
  };
}

export type Preset = { id: KitId | "blank"; label: string; detail: string; doc: Doc };

export const presets: Preset[] = [
  ...kitSiteList.map((site) => ({
    id: site.kit,
    label: site.brand,
    detail: `${site.sections.length} blocks · ${site.kind.toLowerCase()}`,
    doc: fromKit(site.kit),
  })),
  {
    id: "blank",
    label: "Empty page",
    detail: "Start from nothing",
    doc: { name: "Untitled page", kit: "blank", theme: HOUSE_THEME, blocks: [] },
  },
];

export const defaultDoc = presets[0].doc;
