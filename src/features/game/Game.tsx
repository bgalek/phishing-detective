import { useMachine } from "@xstate/react";
import { inactivityMachine } from "./state/inactivity-machine";
import InactivityDialog from "./components/InactivityDialog";
import Shell from "./components/Shell";
import GameScreen from "./components/GameScreen";
import Results from "./components/Results";
import { isPhishingLink, levels } from "./data/levels";
import { LinkActionContext } from "./state/LinkActionContext";
import { playAnswerSound } from "./lib/answer-sound";
import { useGame } from "./state/use-game";
import { useSound } from "./state/use-sound";

export default function Game() {
  const { snapshot, send } = useGame();
  const { soundEnabled, toggleSound } = useSound();
  const [inactivity, sendInactivity] = useMachine(inactivityMachine, {
    input: { onReset: resetGameState, onIdle: pauseFeedback },
  });
  const { context } = snapshot;
  const isResults = snapshot.matches("results");

  function guess(isPhishing: boolean) {
    if (!snapshot.matches("playing")) return;
    const correct = isPhishing === levels[context.levelOrder[context.levelIndex]].isPhishing;
    if (soundEnabled) void playAnswerSound(correct);
    send({ type: "GUESS", isPhishing });
  }

  function continueGame() {
    send({ type: "CONTINUE" });
  }
  function openMessageLink(index: number) {
    if (!snapshot.matches("playing")) return;
    if (soundEnabled && isPhishingLink(levels[context.levelOrder[context.levelIndex]], index))
      void playAnswerSound(false);
    send({ type: "OPEN_LINK", index });
  }
  function pauseFeedback() {
    send({ type: "PAUSE_FEEDBACK" });
  }
  function resetGameState() {
    send({ type: "RESTART" });
  }
  function restartGame() {
    sendInactivity({ type: "RESET" });
  }
  function keepPlaying() {
    sendInactivity({ type: "KEEP_PLAYING" });
  }

  return (
    <Shell
      isResults={isResults}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={restartGame}
    >
      {isResults ? (
        <Results context={context} onRestart={restartGame} />
      ) : (
        <LinkActionContext value={openMessageLink}>
          <GameScreen
            context={context}
            isFeedback={snapshot.matches("feedback") || snapshot.matches("reviewing")}
            isPaused={snapshot.matches("reviewing")}
            onPause={pauseFeedback}
            onGuess={guess}
            onContinue={continueGame}
          />
        </LinkActionContext>
      )}
      {inactivity.matches("confirming") && (
        <InactivityDialog
          deadline={inactivity.context.resetDeadline}
          onKeepPlaying={keepPlaying}
          onReset={restartGame}
        />
      )}
    </Shell>
  );
}
