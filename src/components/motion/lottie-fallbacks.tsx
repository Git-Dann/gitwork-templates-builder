/**
 * Static twins of the four Lottie animations, matching their resting frame.
 * These are what reduced-motion users see, and what fills the box for the few
 * hundred milliseconds before the player is fetched — so they have to be
 * finished illustrations in their own right, not grey placeholders.
 */
const svgProps = {
  viewBox: "0 0 120 120",
  className: "size-full",
  "aria-hidden": true,
} as const;

export function PickStill() {
  return (
    <svg {...svgProps}>
      <rect x="37" y="45" width="46" height="46" rx="3" fill="#c8f250" />
      <rect x="9" y="53" width="30" height="30" rx="2" fill="#6c4cf2" />
      <rect x="45" y="53" width="30" height="30" rx="2" fill="#ff5a3c" />
      <rect x="81" y="53" width="30" height="30" rx="2" fill="#3fc6e8" />
      <rect x="54" y="20" width="12" height="12" rx="2" fill="#c8f250" />
    </svg>
  );
}

export function CustomiseStill() {
  return (
    <svg {...svgProps}>
      <rect x="31" y="17" width="58" height="58" rx="3" fill="#6c4cf2" />
      <rect x="18" y="92" width="84" height="8" rx="1" fill="#fbf7f0" opacity="0.28" />
      <rect x="13" y="85" width="22" height="22" rx="2" fill="#fbf7f0" />
    </svg>
  );
}

export function DeployStill() {
  return (
    <svg {...svgProps}>
      <rect x="14" y="30" width="28" height="28" rx="2" fill="#c8f250" />
      <rect x="46" y="52" width="28" height="28" rx="2" fill="#ff5a3c" />
      <rect x="78" y="70" width="28" height="28" rx="2" fill="#3fc6e8" />
      <rect x="14" y="102" width="92" height="8" rx="1" fill="#fbf7f0" />
    </svg>
  );
}

export function SuccessStill() {
  return (
    <svg {...svgProps}>
      <circle cx="60" cy="60" r="42" fill="#c8f250" />
      <path
        d="M41 62 L54 75 L79 47"
        fill="none"
        stroke="#17121f"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
