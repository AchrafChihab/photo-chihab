import type { CSSProperties } from "react";

/** One span per word, numbered with --i, so that CSS can bring the words in one after the other. */
export default function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="m" style={{ "--i": from + i } as CSSProperties}>{word}</span>{" "}
    </span>
  ));
}
