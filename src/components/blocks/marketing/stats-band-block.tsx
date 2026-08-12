/**
 * Marketing · Figures band.
 *
 * A definition list, so each figure is bound to what it measures rather than
 * being a large number with a caption near it. Deliberately short: this sits
 * directly under a hero and its job is to be read in about two seconds.
 */
const figures = [
  { figure: "8", label: "talks, no panels" },
  { figure: "220", label: "seats, one room" },
  { figure: "1", label: "day, no track clashes" },
  { figure: "£95", label: "all in, lunch included" },
];

export function StatsBandBlock() {
  return (
    <div className="@container on-ink grain bg-ink px-5 py-10 text-cream @xl:px-8 @xl:py-14">
      <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-8 @3xl:grid-cols-4">
        {figures.map((item) => (
          <div key={item.label}>
            <dt className="sr-only">{item.label}</dt>
            <dd>
              <span className="opsz-lg block font-display text-4xl font-bold leading-none @xl:text-6xl">
                {item.figure}
              </span>
              <span className="mt-3 block font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cream/60">
                {item.label}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
