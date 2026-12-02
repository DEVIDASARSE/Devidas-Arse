import type { ReactNode } from "react";

const ARROWS = { ur: "M7 17 17 7M8 7h9v9", dn: "M12 5v14m-6-6 6 6 6-6", rt: "M5 12h14m-6-6 6 6-6 6" };

/** Link-button with text roll-over, arrow nudge, shine sweep and magnetic-ready markup. */
export default function Btn({ href, children, variant = "main", arrow, small = false, cursor, external, download }: {
  href: string | null; children: ReactNode; variant?: "main" | "ghost" | "link"; arrow?: keyof typeof ARROWS; small?: boolean; cursor?: string; external?: boolean; download?: boolean;
}) {
  const label = <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
  const arr = arrow && <svg className={`arr ${arrow}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ARROWS[arrow]} /></svg>;
  const cls = `btn btn-${variant}${small ? " btn-sm" : ""}`;
  if (!href) return <span className={`${cls} btn-off`} aria-disabled="true">{children} — coming soon</span>;
  const ext = external ?? href.startsWith("http");
  return <a href={href} className={cls} data-cursor={cursor} {...(download ? { download: true } : {})} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}{arr}</a>;
}
