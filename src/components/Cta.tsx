import type { ReactNode } from "react";
import Btn from "./Btn";

export default function Cta({ href, children, main = false }: { href: string | null; children: ReactNode; main?: boolean }) {
  return <Btn href={href} variant={main ? "main" : "ghost"} arrow={href ? "ur" : undefined}>{children}</Btn>;
}
