import { levels } from "../data/levels";
import { focusElement } from "../lib/focus";
import type { GameContext } from "../state/game-machine";

type ResultsProps = { context: GameContext; onRestart: () => void };

export default function Results({ context, onRestart }: ResultsProps) {
  const correctAnswers = context.answers.filter(function isCorrect(answer) {
    return answer.correct;
  });
  const score = correctAnswers.length;
  const percentage = Math.round((score / levels.length) * 100);
  const phishingCount = context.answers.filter(function isCorrectPhishing(answer, index) {
    return answer.correct && levels[context.levelOrder[index]].isPhishing;
  }).length;

  return (
    <main className="results-page">
      <div className="results-intro">
        <p className="eyebrow">Game finished</p>
        <h1>Inbox complete.</h1>
      </div>
      <section className="score-sheet" aria-label="Your results">
        <div className="score-main">
          <span className="score-number">
            {score}
            <span>/{levels.length}</span>
          </span>
          <span className="score-caption">messages read correctly</span>
          <div className="score-rule">
            <span style={{ width: `${percentage}%` }} />
          </div>
          <span className="score-percent">{percentage}% accuracy</span>
        </div>
        <div className="score-detail">
          <span className="detail-mark detail-alert" aria-hidden="true">
            ⚑
          </span>
          <span>
            <strong>{phishingCount}</strong>{" "}
            <small>phishing {phishingCount === 1 ? "message" : "messages"} spotted</small>
          </span>
          <span className="detail-mark detail-safe" aria-hidden="true">
            ✓
          </span>
          <span>
            <strong>{score - phishingCount}</strong>{" "}
            <small>legitimate {score - phishingCount === 1 ? "message" : "messages"} trusted</small>
          </span>
        </div>
      </section>
      <section className="review-list">
        <h2>Your inbox, reviewed</h2>
        <ol tabIndex={0} aria-label="Reviewed messages">
          {context.levelOrder.map(function renderReview(levelId, index) {
            const level = levels[levelId];
            const correct = context.answers[index].correct;
            return (
              <li key={level.id}>
                <span
                  className={`review-result ${correct ? "review-right" : "review-missed"}`}
                  role="img"
                  aria-label={correct ? "Correct" : "Incorrect"}
                >
                  {correct ? "✓" : "!"}
                </span>
                <span className="review-message">
                  <strong>{level.subject}</strong>
                  <small>{level.takeawayTitle}</small>
                </span>
                <span className="review-classification">
                  {level.isPhishing ? "Phishing" : "Legitimate"}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
      <div className="results-actions">
        <button
          ref={focusElement}
          className="button button-primary"
          type="button"
          onClick={onRestart}
        >
          Play again <span aria-hidden="true">↻</span>
        </button>
      </div>
    </main>
  );
}
