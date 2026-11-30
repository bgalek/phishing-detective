import EmailBrand from "./EmailBrand";
import MailLink from "./MailLink";
import type { Clue, Level } from "../data/levels";

type BrowserPromptProps = { level: Level; clues: Clue[] };

export default function BrowserPrompt({ level, clues }: BrowserPromptProps) {
  const clue = clues.find(function findBrowserClue(item) {
    return item.area === "browserPrompt";
  });
  return (
    <figure
      className={`embedded-sign-in ${clue ? "is-clue" : ""}`}
      aria-labelledby="embedded-sign-in-caption"
    >
      <div className="mock-browser-window">
        <div className="mock-browser-bar" aria-label="Address bar drawn inside the message">
          <span className="mock-window-controls">
            <i />
            <i />
            <i />
          </span>
          <span className="mock-address">login.salesforce.com</span>
          <span className="mock-window-menu">•••</span>
        </div>
        <div className="mock-sign-in">
          <EmailBrand brand="Salesforce" />
          <strong>Log in to Salesforce</strong>
          <span className="mock-field-label">Username</span>
          <span className="mock-login-field">name@company.com</span>
          <span className="mock-field-label">Password</span>
          <span className="mock-login-field">••••••••••</span>
          <MailLink level={level} index={1} clues={clues} className="mock-sign-in-action" />
        </div>
      </div>
      <figcaption id="embedded-sign-in-caption">
        {clue ? (
          <span className="clue-note">{clue.note}</span>
        ) : (
          "A sign-in prompt appears over the shared file."
        )}
      </figcaption>
    </figure>
  );
}
