import type { Clue, Level } from "../data/levels";
import InspectionButton from "./InspectionButton";

type MailLinkProps = { level: Level; index: number; clues: Clue[]; className?: string };

export default function MailLink({ level, index, clues, className = "" }: MailLinkProps) {
  const link = level.links[index];
  if (!link) return null;
  const clue = clues.find(function findClue(item) {
    return item.area === "link" && item.index === index;
  });
  return (
    <InspectionButton
      className={`mail-link ${className} ${clue ? "is-clue" : ""}`}
      destination={link.url}
      label={`Inspect ${link.label} destination`}
      content={
        <>
          <span>{link.url}</span>
          {clue && <span className="clue-note">{clue.note}</span>}
        </>
      }
    >
      {link.label}
    </InspectionButton>
  );
}
