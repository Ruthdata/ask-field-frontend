import { useId } from "react";

/**
 * The joinStudy mark: three yellow circles joined in a cluster.
 * Two versions:
 * - simple (default): no outer rings. Stays legible at 16–24px (nav, sidebars, favicon).
 * - full: adds the two orbit rings. Use at 32px and larger.
 * Each instance gets its own gradient ids (useId), so several marks on one page never clash.
 * Source files: the logo kit (joinstudy-mark.svg, favicon.svg).
 */

type Ids = { a: string; b: string; c: string };

/** The three gradients every version of the mark uses. */
export const Defs = ({ ids }: { ids: Ids }) => (
  <defs>
    <linearGradient id={ids.a} gradientUnits="userSpaceOnUse" x1="-620" y1="-620" x2="620" y2="620">
      <stop offset="0" stopColor="#FFEC58" />
      <stop offset="1" stopColor="#FBC22E" />
    </linearGradient>
    <linearGradient id={ids.b} gradientUnits="userSpaceOnUse" x1="767" y1="-767" x2="145" y2="-145">
      <stop offset="0" stopColor="#FFE955" />
      <stop offset="1" stopColor="#FAC22F" />
    </linearGradient>
    <linearGradient id={ids.c} gradientUnits="userSpaceOnUse" x1="-767" y1="767" x2="-145" y2="145">
      <stop offset="0" stopColor="#FFD24B" />
      <stop offset="1" stopColor="#FAC02E" />
    </linearGradient>
  </defs>
);

/** The shapes of the mark, drawn around (0,0). */
export const Shapes = ({ ids, full = false }: { ids: Ids; full?: boolean }) =>
  full ? (
    <>
      <path
        d="M-0.07 -447.86A456.14 456.14 0 0 0 447.86 0.07A440 440 0 1 1 0.07 447.86A456.14 456.14 0 0 0 -447.86 -0.07A440 440 0 1 1 -0.07 -447.86Z"
        fill={`url(#${ids.a})`}
      />
      <circle cx="456" cy="-456" r="440" fill={`url(#${ids.b})`} />
      <circle cx="-456" cy="456" r="440" fill={`url(#${ids.c})`} />
      <g fill="none" stroke="#FABF2D" strokeWidth="80" strokeLinecap="round">
        <path d="M-693.07 16.55A522 522 0 1 1 16.55 -693.07" />
        <path d="M693.07 -16.55A522 522 0 1 1 -16.55 693.07" />
      </g>
    </>
  ) : (
    <>
      <path
        d="M-1.04 -470.19A507.23 507.23 0 0 0 470.19 1.04A440 440 0 1 1 1.04 470.19A507.23 507.23 0 0 0 -470.19 -1.04A440 440 0 1 1 -1.04 -470.19Z"
        fill={`url(#${ids.a})`}
      />
      <circle cx="505" cy="-505" r="440" fill={`url(#${ids.b})`} />
      <circle cx="-505" cy="505" r="440" fill={`url(#${ids.c})`} />
    </>
  );

const useIds = (): Ids => {
  const id = useId().replace(/:/g, "");
  return { a: `js${id}a`, b: `js${id}b`, c: `js${id}c` };
};

/** The mark alone. Decorative by default; pass a title when it stands alone as a link or image. */
export const JoinStudyMark = ({
  className = "h-6 w-6 flex-none",
  full = false,
  title,
}: {
  className?: string;
  full?: boolean;
  title?: string;
}) => {
  const ids = useIds();
  return (
    <svg
      viewBox={full ? "-1006.5 -1006.5 2013 2013" : "-945 -945 1890 1890"}
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <Defs ids={ids} />
      <Shapes ids={ids} full={full} />
    </svg>
  );
};

/** Mark plus the live-text wordmark (Bricolage Grotesque), as used in the site header. */
export const JoinStudyLogo = ({
  className = "inline-flex items-center gap-2.5",
  markClassName = "h-6 w-6 flex-none",
  full = false,
}: {
  className?: string;
  markClassName?: string;
  full?: boolean;
}) => (
  <span className={className}>
    <JoinStudyMark className={markClassName} full={full} />
    <span>joinStudy</span>
  </span>
);
