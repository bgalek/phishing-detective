import { useContext } from "react";
import type { Clue, Level } from "../data/levels";
import { LinkActionContext } from "../state/LinkActionContext";
import InspectionButton from "./InspectionButton";

type MailLinkProps = { level: Level; index: number; clues: Clue[]; className?: string };

export default function MailLink({ level, index, clues, className = "" }: MailLinkProps) {
  const openLink = useContext(LinkActionContext);
  const link = level.links[index];
  if (!link) return null;
  const clue = clues.find(function findClue(item) {
    return item.area === "link" && item.index === index;
  });
  function activate() {
    openLink?.(index);
  }
  return (
    <InspectionButton
      className={`mail-link ${className} ${clue ? "is-clue" : ""}`}
      destination={link.url}
      label={link.label}
      onActivate={activate}
      revealContent={level.isPhishing && clues.length > 0}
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
