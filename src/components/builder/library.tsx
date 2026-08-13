"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Copy, GripVertical, Plus, Trash2 } from "lucide-react";

import { blockById, blocks, blocksForKit } from "@/components/demo/registry";
import type { Action } from "@/lib/builder/store";
import type { Doc } from "@/lib/builder/types";
import { kits } from "@/lib/kits";
import { cn } from "@/lib/utils";

/**
 * Left rail: what is on the page, and what can go on it.
 *
 * The outline is drag-reorderable and also has up/down buttons. Both, not either:
 * dragging is what someone reaches for, and buttons are what works with a keyboard,
 * on a touch screen, and when a drag goes wrong. Native HTML5 drag rather than a
 * library — it is a dozen lines and adds nothing to the bundle.
 */
export function Library({
  doc,
  dispatch,
  selectedId,
  onSelect,
}: {
  doc: Doc;
  dispatch: React.Dispatch<Action>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [openKit, setOpenKit] = React.useState<string | null>(kits[0].id);

  const onDrop = (targetId: string) => {
    if (!dragging || dragging === targetId) return;
    const to = doc.blocks.findIndex((block) => block.id === targetId);
    if (to >= 0) dispatch({ type: "move", id: dragging, to });
    setDragging(null);
    setOver(null);
  };

  return (
    <aside className="flex h-full min-h-0 flex-col border-r-2 border-ink-line bg-ink-soft text-cream">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <section className="border-b-2 border-ink-line p-4">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
            This page · {doc.blocks.length} blocks
          </h2>

          {doc.blocks.length === 0 ? (
            <p className="mt-4 rounded-sm border-2 border-dashed border-ink-line px-3 py-4 text-sm leading-relaxed text-cream/55">
              Empty. Add a block from the list below.
            </p>
          ) : (
            <ol className="mt-3 flex flex-col gap-1">
              {doc.blocks.map((instance, index) => {
                const meta = blockById(instance.block);
                const isSelected = instance.id === selectedId;
                return (
                  <li
                    key={instance.id}
                    draggable
                    onDragStart={() => setDragging(instance.id)}
                    onDragEnd={() => {
                      setDragging(null);
                      setOver(null);
                    }}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setOver(instance.id);
                    }}
                    onDrop={() => onDrop(instance.id)}
                    className={cn(
                      "group flex items-center gap-1 rounded-sm border-2 pr-1 transition-colors",
                      isSelected ? "border-lime bg-lime/10" : "border-transparent hover:bg-cream/5",
                      over === instance.id && dragging !== instance.id && "border-lime/60",
                      dragging === instance.id && "opacity-40",
                    )}
                  >
                    <GripVertical
                      className="size-4 shrink-0 cursor-grab text-cream/30"
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => onSelect(instance.id)}
                      className="min-w-0 flex-1 py-2 text-left"
                    >
                      <span className="block truncate text-sm font-semibold">
                        {meta?.name ?? instance.block}
                      </span>
                      <span className="block truncate font-mono text-[0.6rem] uppercase tracking-[0.1em] text-cream/55">
                        {meta?.kit ?? "unknown"}
                        {Object.keys(instance.text).length
                          ? ` · ${Object.keys(instance.text).length} edits`
                          : ""}
                      </span>
                    </button>

                    <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "nudge", id: instance.id, by: -1 })}
                        disabled={index === 0}
                        aria-label={`Move ${meta?.name ?? instance.block} up`}
                        className="grid size-7 place-items-center rounded-xs text-cream/60 hover:bg-cream/10 hover:text-cream disabled:opacity-25"
                      >
                        <ChevronUp className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "nudge", id: instance.id, by: 1 })}
                        disabled={index === doc.blocks.length - 1}
                        aria-label={`Move ${meta?.name ?? instance.block} down`}
                        className="grid size-7 place-items-center rounded-xs text-cream/60 hover:bg-cream/10 hover:text-cream disabled:opacity-25"
                      >
                        <ChevronDown className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "duplicate", id: instance.id })}
                        aria-label={`Duplicate ${meta?.name ?? instance.block}`}
                        className="grid size-7 place-items-center rounded-xs text-cream/60 hover:bg-cream/10 hover:text-cream"
                      >
                        <Copy className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: "remove", id: instance.id })}
                        aria-label={`Remove ${meta?.name ?? instance.block}`}
                        className="grid size-7 place-items-center rounded-xs text-cream/60 hover:bg-coral hover:text-ink"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="p-4">
          <h2 className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
            Add a block · {blocks.length} available
          </h2>

          <div className="mt-3 flex flex-col gap-2">
            {kits.map((kit) => {
              const open = openKit === kit.id;
              const kitBlocks = blocksForKit(kit.id);
              return (
                <div key={kit.id} className="rounded-sm border-2 border-ink-line">
                  <button
                    type="button"
                    onClick={() => setOpenKit(open ? null : kit.id)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                  >
                    <span className="text-sm font-semibold">{kit.name}</span>
                    <span className="flex items-center gap-2 font-mono text-[0.62rem] text-cream/55">
                      {kitBlocks.length}
                      <ChevronDown
                        className={cn(
                          "size-3.5 transition-[rotate] duration-200",
                          open && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {open && (
                    <ul className="border-t-2 border-ink-line p-1.5">
                      {kitBlocks.map((meta) => (
                        <li key={meta.id}>
                          <button
                            type="button"
                            onClick={() => dispatch({ type: "add", block: meta.id })}
                            className="group flex w-full items-start gap-2 rounded-xs px-2 py-2 text-left transition-colors hover:bg-lime hover:text-ink"
                          >
                            <Plus
                              className="mt-0.5 size-3.5 shrink-0 opacity-60"
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold">{meta.name}</span>
                              <span className="block text-xs leading-snug text-cream/50 group-hover:text-ink/70">
                                {meta.summary}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
