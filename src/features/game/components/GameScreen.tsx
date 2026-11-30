import type { KeyboardEvent } from "react";
import { levels } from "../data/levels";
import type { GameContext } from "../state/game-machine";
import DecisionPanel from "./DecisionPanel";
import FeedbackPanel from "./FeedbackPanel";
import Inbox from "./Inbox";
import Message from "./Message";

type GameScreenProps = {
  context: GameContext;
  isFeedback: boolean;
  isPaused: boolean;
  onPause: () => void;
  onGuess: (isPhishing: boolean) => void;
  onContinue: () => void;
};

export default function GameScreen({
  context,
  isFeedback,
  isPaused,
  onPause,
  onGuess,
  onContinue,
}: GameScreenProps) {
  const level = levels[context.levelOrder[context.levelIndex]];
  function handleShortcut(event: KeyboardEvent<HTMLElement>) {
    if (isFeedback || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (
      event.target instanceof HTMLElement &&
      event.target.closest("input, textarea, select, [contenteditable=true]")
    )
      return;
    if (event.key.toLowerCase() === "k" || event.key.toLowerCase() === "l") {
      event.preventDefault();
      onGuess(event.key.toLowerCase() === "k");
    }
  }
  return (
    <main className="game-page">
      <h1 className="visually-hidden">Read the inbox</h1>
      <div className="mail-workspace">
        <Inbox context={context} />
        <article
          key={level.id}
          className="message-pane"
          onKeyDown={handleShortcut}
          aria-labelledby="message-subject"
        >
          <Message
            level={level}
            levelIndex={context.levelIndex}
            score={
              context.answers.filter(function correct(answer) {
                return answer.correct;
              }).length
            }
            answered={context.answers.length}
            clues={isFeedback ? (level.clues ?? []) : []}
          />
          {isFeedback ? (
            <FeedbackPanel
              level={level}
              context={context}
              isPaused={isPaused}
              onPause={onPause}
              onContinue={onContinue}
            />
          ) : (
            <DecisionPanel onGuess={onGuess} />
          )}
        </article>
      </div>
    </main>
  );
}
