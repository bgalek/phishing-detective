import { levels } from "../data/levels";
import { focusElement } from "../lib/focus";
import type { Clue, Level } from "../data/levels";
import HighlightedText from "./HighlightedText";
import NetflixSenderLogo from "./NetflixSenderLogo";
import SenderVerification from "./SenderVerification";
import MessageBody from "./MessageBody";

type MessageProps = {
  level: Level;
  levelIndex: number;
  clues: Clue[];
  score: number;
  answered: number;
};

export default function Message({ level, levelIndex, clues, score, answered }: MessageProps) {
  return (
    <>
      <div className="message-toolbar">
        <span className="round-count">
          <strong>{levelIndex + 1}</strong> / {levels.length}
        </span>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Game progress"
          aria-valuemin={0}
          aria-valuemax={levels.length}
          aria-valuenow={answered}
        >
          <span style={{ width: `${(answered / levels.length) * 100}%` }} />
        </div>
        <span className="score-chip">
          <span aria-hidden="true">✓</span> {score} correct
        </span>
      </div>
      <header className="message-header">
        <h2 id="message-subject" tabIndex={-1} ref={focusElement}>
          <HighlightedText value={level.subject} clues={clues} area="subject" />
        </h2>
        <div className="sender-row">
          <span
            className={`sender-avatar ${level.senderVerification ? "sender-avatar-verified" : ""}`}
            aria-hidden={level.senderVerification ? undefined : true}
          >
            {level.senderVerification ? (
              <NetflixSenderLogo />
            ) : (
              level.sender.slice(0, 1).toUpperCase()
            )}
          </span>
          <div className="sender-details">
            <div className="sender-name-line">
              <strong>{level.sender}</strong>
              {level.senderVerification && (
                <SenderVerification verification={level.senderVerification} />
              )}
            </div>
            <span className="sender-address">
              <HighlightedText value={level.senderEmail} clues={clues} area="sender" />
            </span>
          </div>
          <span className="recipient">
            <span>to me</span>
            <span aria-hidden="true">⌄</span>
          </span>
        </div>
      </header>
      <div
        className="message-body"
        id="message-content"
        role="region"
        aria-label="Message content"
        tabIndex={0}
      >
        <MessageBody level={level} clues={clues} />
      </div>
    </>
  );
}
