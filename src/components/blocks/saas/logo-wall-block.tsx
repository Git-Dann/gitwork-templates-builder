/**
 * SaaS · Logo wall.
 *
 * The wordmarks are set in type rather than fetched as SVGs: a client's real
 * logos arrive as files and go in an `img`, but a demo has no logos to fetch, and
 * six grey rectangles would say nothing. Each is drawn with a different weight,
 * tracking and case so the row reads as six different companies.
 *
 * The names are invented, and the strip says so rather than leaving a visitor to
 * assume these are customers.
 */
const marks = [
  { name: "Tessellate", className: "font-display text-xl font-bold tracking-tight" },
  { name: "HALCYON", className: "font-mono text-base tracking-[0.24em]" },
  { name: "Rivet & Co", className: "font-display text-xl italic" },
  { name: "northbank", className: "font-sans text-lg font-semibold tracking-tight lowercase" },
  { name: "FOUNDRY", className: "font-display text-lg font-bold tracking-[0.14em]" },
  { name: "Brightwater", className: "font-sans text-lg font-medium" },
];

export function LogoWallBlock() {
  return (
    <div className="@container on-ink bg-ink px-5 py-10 text-cream @xl:px-8 @xl:py-12">
      <div className="mx-auto max-w-5xl">
        <p className="text-center font-mono text-[0.68rem] uppercase tracking-[0.16em] text-cream/60">
          Shipping on Northwind
        </p>

        <ul className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border-2 border-ink-line bg-ink-line @xl:grid-cols-3 @3xl:grid-cols-6">
          {marks.map((mark) => (
            <li
              key={mark.name}
              className="flex items-center justify-center bg-ink px-4 py-6 transition-colors duration-200 hover:bg-ink-soft"
            >
              <span className={`whitespace-nowrap text-cream/80 ${mark.className}`}>
                {mark.name}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-center font-mono text-[0.62rem] uppercase tracking-[0.14em] text-cream/55">
          Placeholder client names
        </p>
      </div>
    </div>
  );
}
