import { Fragment } from "react";
import { Link } from "react-router-dom";

/** Shows text written with [label](/path) links (src/content) as React, with in-app links. */
export default function Rich({ text, linkClass }: { text: string; linkClass?: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return /^https?:/.test(m[2]) ? (
          <a key={i} href={m[2]} className={linkClass} target="_blank" rel="noreferrer noopener">{m[1]}</a>
        ) : (
          <Link key={i} to={m[2]} className={linkClass}>{m[1]}</Link>
        );
      })}
    </>
  );
}
