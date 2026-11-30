import { levels } from "../data/levels";
import { revealCurrentMessage } from "../lib/focus";
import type { GameContext } from "../state/game-machine";

type InboxProps = { context: GameContext };

export default function Inbox({ context }: InboxProps) {
  return (
    <aside className="inbox-pane">
      <div className="pane-heading">
        <div>
          <h2>Inbox</h2>
          <p>{levels.length} messages in this exercise</p>
        </div>
      </div>
      <ol className="inbox-list">
        {context.levelOrder.map(function renderMessage(levelId, index) {
          const level = levels[levelId];
          const answer = context.answers[index];
          const isCurrent = context.levelIndex === index;
          const classes = [
            "inbox-row",
            isCurrent ? "is-current" : "",
            answer
              ? `is-answered ${answer.correct ? "is-answer-correct" : "is-answer-incorrect"}`
              : "",
            index > context.levelIndex && !answer ? "is-upcoming" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const path = answer
            ? answer.correct
              ? "m5 10 3.2 3.2L15.5 6"
              : "m6 6 8 8m0-8-8 8"
            : isCurrent
              ? "M3.5 6.5 10 11l6.5-4.5M4 5h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"
              : "M4 6h12M4 10h12M4 14h8";
          return (
            <li
              key={level.id}
              ref={isCurrent ? revealCurrentMessage : undefined}
              className={classes}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span
                className="inbox-mark"
                role={answer ? "img" : undefined}
                aria-label={
                  answer ? (answer.correct ? "Correct answer" : "Incorrect answer") : undefined
                }
                aria-hidden={answer ? undefined : true}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d={path} />
                </svg>
              </span>
              <span className="visually-hidden">
                {index > context.levelIndex ? "Upcoming message" : ""}
              </span>
              <span className="inbox-copy" aria-hidden={index > context.levelIndex || undefined}>
                <span className="inbox-sender">{level.sender}</span>
                <span className="inbox-subject">{level.subject}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
