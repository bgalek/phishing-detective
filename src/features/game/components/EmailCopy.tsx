import type { Clue, Level } from "../data/levels";
import HighlightedText from "./HighlightedText";
import MailLink from "./MailLink";

type EmailCopyProps = { level: Level; clues: Clue[] };

export default function EmailCopy({ level, clues }: EmailCopyProps) {
  return (
    <div className="email-copy">
      {level.body.map(function renderParagraph(paragraph, paragraphIndex) {
        return (
          <p key={paragraphIndex}>
            {paragraph.split(/(\{\{link:\d+\}\})/g).map(function renderPart(part, partIndex) {
              const match = part.match(/^\{\{link:(\d+)\}\}$/);
              return match ? (
                <MailLink key={partIndex} level={level} index={Number(match[1])} clues={clues} />
              ) : (
                <HighlightedText key={partIndex} value={part} clues={clues} area="body" />
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
