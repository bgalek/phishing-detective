import type { ReactNode } from "react";
import type { Clue } from "../data/levels";

type HighlightedTextProps = { value: string; clues: Clue[]; area: Clue["area"] };

export default function HighlightedText({ value, clues, area }: HighlightedTextProps) {
  const matches = clues
    .flatMap(function findMatch(clue) {
      if (clue.area !== area || !clue.text) return [];
      const index = value.indexOf(clue.text);
      return index < 0 ? [] : [{ clue, index, text: clue.text }];
    })
    .sort(function comparePosition(left, right) {
      return left.index - right.index;
    });
  const content: ReactNode[] = [];
  let cursor = 0;

  for (const { clue, index, text } of matches) {
    if (index < cursor) continue;
    content.push(value.slice(cursor, index));
    content.push(
      <mark className="clue-highlight" key={index}>
        <span>{text}</span>
        <span className="clue-note">{clue.note}</span>
      </mark>,
    );
    cursor = index + text.length;
  }
  content.push(value.slice(cursor));
  return <>{content}</>;
}
