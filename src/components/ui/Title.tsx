import type { ReactNode } from "react";

/** The h1 of a page: two lines that rise one after the other. */
export default function Title({ lines: [first, second], className }: { lines: ReactNode[]; className?: string }) {
  return (
    <h1>
      <span>{first} </span>
      <span><em className={className}>{second}</em></span>
    </h1>
  );
}
