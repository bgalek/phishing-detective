import type { Clue, Level } from "../data/levels";
import EmailBrand from "./EmailBrand";
import EmailCopy from "./EmailCopy";
import EmailFacts from "./EmailFacts";

type ParcelNoticeProps = { level: Level; clues: Clue[] };

export default function ParcelNotice({ level, clues }: ParcelNoticeProps) {
  const presentation = level.presentation;
  if (!presentation) return null;
  return (
    <article className="parcel-email">
      <header className="parcel-masthead">
        <EmailBrand brand={presentation.brand} />
        <span>Express</span>
      </header>
      <div className="parcel-content">
        <p className="parcel-tracking">{presentation.detail}</p>
        <h3>{presentation.heading}</h3>
        <EmailFacts facts={presentation.facts} />
        <EmailCopy level={level} clues={clues} />
      </div>
      <footer className="parcel-footer">
        <p>{level.signature}</p>
        <p>This is an automated shipment notification. Please do not reply.</p>
      </footer>
    </article>
  );
}
