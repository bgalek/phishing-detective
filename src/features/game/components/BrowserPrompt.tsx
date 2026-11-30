import type { Clue } from "../data/levels";

type BrowserPromptProps = { clues: Clue[] };

export default function BrowserPrompt({ clues }: BrowserPromptProps) {
  const clue = clues.find(function findBrowserClue(item) {
    return item.area === "browserPrompt";
  });
  return (
    <figure
      className={`embedded-sign-in ${clue ? "is-clue" : ""}`}
      aria-labelledby="embedded-sign-in-caption"
    >
      <div className="mock-browser-window" aria-hidden="true">
        <div className="mock-browser-bar">
          <span className="mock-window-controls">
            <i />
            <i />
            <i />
          </span>
          <span className="mock-address">northstar.test</span>
          <span className="mock-window-menu">•••</span>
        </div>
        <div className="mock-sign-in">
          <span className="mock-workspace-mark">N</span>
          <p>Northstar Workspace</p>
          <strong>Your session has ended</strong>
          <span>Sign in again to continue to this file.</span>
          <span className="mock-sign-in-action">Continue with Northstar</span>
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
