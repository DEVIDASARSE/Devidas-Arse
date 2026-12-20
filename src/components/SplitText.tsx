import { Fragment, type CSSProperties, type ElementType } from "react";

/** Word-by-word masked reveal (animated in CSS by <Reveal>). Screen readers get the full text via aria-label. */
export default function SplitText({ children, as: Tag = "h2", className = "", italic = [] }: { children: string; as?: ElementType; className?: string; italic?: number[] }) {
  return (
    <Tag className={`split ${className}`} aria-label={children}>
      {children.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true"><span className={`wi${italic.includes(i) ? " it" : ""}`} style={{ "--i": i } as CSSProperties}>{w}</span></span>{" "}
        </Fragment>
      ))}
    </Tag>
  );
}
