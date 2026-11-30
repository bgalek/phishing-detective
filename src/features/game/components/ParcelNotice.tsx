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
        <span className="parcel-service">ON DEMAND DELIVERY</span>
      </header>
      <div className="parcel-content">
        <p className="parcel-tracking">{presentation.detail}</p>
        <svg className="parcel-status-icon" viewBox="0 0 64 64" aria-hidden="true">
          <path d="m9 19 23-11 23 11v27L32 57 9 46V19Zm0 0 23 12 23-12M32 31v26M21 14l23 12v12" />
          <circle cx="50" cy="47" r="12" />
          <path d="M50 40v8m0 5v1" />
        </svg>
        <h3>{presentation.heading}</h3>
        <EmailFacts facts={presentation.facts} />
        <EmailCopy level={level} clues={clues} />
      </div>
      <footer className="parcel-footer">
        <p>{level.signature}</p>
        <p>You are receiving this email because you are the recipient of a DHL Express shipment.</p>
        <p>This is an automated notification. Please do not reply to this email.</p>
        <p>© DHL International GmbH. All rights reserved.</p>
      </footer>
    </article>
  );
}
