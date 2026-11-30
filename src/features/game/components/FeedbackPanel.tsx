import { useState, type CSSProperties } from "react";
import { levels, type Level } from "../data/levels";
import { currentStreak } from "../lib/score";
import { focusElement } from "../lib/focus";
import { FEEDBACK_DURATION, type GameContext } from "../state/game-machine";

type FeedbackPanelProps = {
  level: Level;
  context: GameContext;
  isPaused: boolean;
  onPause: () => void;
  onContinue: () => void;
};

export default function FeedbackPanel({
  level,
  context,
  isPaused,
  onPause,
  onContinue,
}: FeedbackPanelProps) {
  const correct = context.answers[context.levelIndex].correct;
  const openedLink = context.answers[context.levelIndex].openedLink;
  const streak = currentStreak(context.answers);
  const isLast = context.levelIndex === levels.length - 1;
  const [elapsed] = useState(function getInitialElapsed() {
    const now = Date.now();
    return Math.min(
      FEEDBACK_DURATION,
      Math.max(0, FEEDBACK_DURATION - ((context.feedbackDeadline ?? now) - now)),
    );
  });
  const countdownStyle = {
    "--feedback-elapsed": `-${elapsed}ms`,
    "--feedback-duration": `${FEEDBACK_DURATION}ms`,
  } as CSSProperties;

  return (
    <section
      className={`feedback-panel ${correct ? "feedback-correct" : "feedback-incorrect"}`}
      aria-labelledby="feedback-title"
      aria-describedby="feedback-summary"
    >
      <div className="feedback-heading">
        <span className="feedback-symbol" aria-hidden="true">
          {correct ? "✓" : "!"}
        </span>
        <div>
          <h2 id="feedback-title">
            {openedLink !== undefined
              ? "You opened a phishing link."
              : correct
                ? "Correct."
                : "Not quite."}
          </h2>
          <p id="feedback-summary">
            This message is {level.isPhishing ? "phishing" : "legitimate"}.
            {level.isPhishing && !correct ? " The clues are highlighted above." : ""}
          </p>
        </div>
      </div>
      {streak >= 2 && <span className="streak-badge">{streak} in a row</span>}
      <p className="feedback-explanation">{level.explanation}</p>
      <div className="feedback-countdown">
        {isPaused ? (
          <p>Take your time. Continue when you’re ready.</p>
        ) : (
          <>
            <p>
              {isLast ? "Results" : "Next message"} in{" "}
              {Math.max(1, Math.ceil((FEEDBACK_DURATION - elapsed) / 1000))} seconds
            </p>
            <div className="feedback-timer" style={countdownStyle} aria-hidden="true">
              <span />
            </div>
          </>
        )}
      </div>
      <div className="feedback-actions">
        {!isPaused && (
          <button className="button button-read" type="button" onClick={onPause}>
            Keep reading
          </button>
        )}
        <button
          key={isPaused ? "paused" : "counting"}
          ref={focusElement}
          className="button button-primary next-button"
          type="button"
          aria-describedby="feedback-title feedback-summary"
          onClick={onContinue}
        >
          {isLast ? "Finish" : "Continue"} <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
