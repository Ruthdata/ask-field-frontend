import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/** Pieces shared by the public Help and Guides pages. */

/** A walkthrough video from public/videos, with a poster and native controls. Loads only when played. */
export function Walkthrough({ src, poster, title }: { src: string; poster: string; title: string }) {
  return (
    <figure className="walk">
      <video controls preload="none" poster={poster} playsInline aria-label={title}>
        <source src={src} type="video/mp4" />
        <a href={src}>Download the video</a>
      </video>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

/** "Ready? Sign up" box at the end of a page. */
export function Cta({ title, text, to, label, second }: { title: string; text: ReactNode; to: string; label: string; second?: { to: string; label: string } }) {
  return (
    <aside className="cta-box">
      <b>{title}</b>
      <p>{text}</p>
      <div className="row">
        <Link className="btn btn-sun" to={to}>{label}</Link>
        {second && <Link className="more" to={second.to}>{second.label}</Link>}
      </div>
    </aside>
  );
}

/** "Also read" links at the end of a page. */
export function Related({ links }: { links: { to: string; label: string }[] }) {
  return (
    <nav aria-label="Related" className="related">
      <b>Also read</b>
      <ul>
        {links.map((l) => (
          <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
