import type { Clue, Level } from "../data/levels";
import HighlightedText from "./HighlightedText";
import MailLink from "./MailLink";

type DriveShareNoticeProps = { level: Level; clues: Clue[] };

export default function DriveShareNotice({ level, clues }: DriveShareNoticeProps) {
  const presentation = level.presentation;
  if (!presentation) return null;

  return (
    <article className="drive-share-email">
      <div className="drive-wordmark" aria-label="Google Drive">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#0066da" d="m16 30-7 12h29l7-12Z" />
          <path fill="#00ac47" d="M17 5 3 30l7 12L31 5Z" />
          <path fill="#ffba00" d="M17 5h14l14 25H31Z" />
          <path fill="#00832d" d="m3 30 7 12 7-12Z" />
          <path fill="#2684fc" d="m31 30 7 12 7-12Z" />
          <path fill="#ea4335" d="m17 5 7 12 7-12Z" />
        </svg>
        <span aria-hidden="true">Drive</span>
      </div>
      <section className="drive-share-card">
        <header className="drive-share-heading">
          <span className="drive-sharer-avatar" aria-hidden="true">
            {level.body[0].slice(0, 1)}
          </span>
          <h3>{presentation.heading}</h3>
        </header>
        <p className="drive-share-intro">
          <HighlightedText value={level.body[0]} clues={clues} area="body" />
        </p>
        <blockquote className="drive-share-note">
          <p>
            <HighlightedText value={level.body[1]} clues={clues} area="body" />
          </p>
        </blockquote>
        <div className="drive-shared-file">
          <svg viewBox="0 0 32 40" aria-hidden="true">
            <path
              fill="#0f9d58"
              d="M3 0h17l12 12v25a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Z"
            />
            <path fill="#87ceac" d="M20 0v9a3 3 0 0 0 3 3h9Z" />
            <path
              fill="none"
              stroke="#fff"
              strokeWidth="1.5"
              d="M7 19h18v13H7Zm0 4.3h18M7 27.7h18M13 19v13"
            />
          </svg>
          <strong>{presentation.detail}</strong>
        </div>
        <MailLink level={level} index={0} clues={clues} className="drive-open" />
      </section>
      <footer className="drive-share-footer">
        <span className="drive-google-wordmark" aria-hidden="true">
          Google
        </span>
        <p>{level.signature}</p>
        <p>You received this email because a spreadsheet was shared with you using Google Drive.</p>
      </footer>
    </article>
  );
}
