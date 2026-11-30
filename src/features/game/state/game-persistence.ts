import type { ActorRefFrom, SnapshotFrom } from "xstate";
import { isPhishingLink, levels } from "../data/levels";
import { FEEDBACK_DURATION, gameMachine, type GameAnswer } from "./game-machine";

const STORAGE_KEY = "phishing-detective-game-state";
const STORAGE_VERSION = 3;

export type GameStorage = Pick<Storage, "getItem" | "removeItem" | "setItem">;
type GameSnapshot = SnapshotFrom<typeof gameMachine>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAnswer(value: unknown, levelId: number): value is GameAnswer {
  return (
    isRecord(value) &&
    typeof value.isPhishing === "boolean" &&
    typeof value.correct === "boolean" &&
    levelId < levels.length &&
    (value.openedLink === undefined
      ? value.correct === (value.isPhishing === levels[levelId].isPhishing)
      : Number.isInteger(value.openedLink) &&
        typeof value.openedLink === "number" &&
        isPhishingLink(levels[levelId], value.openedLink) &&
        value.isPhishing === false &&
        value.correct === false)
  );
}

function isGameSnapshot(value: unknown): value is GameSnapshot {
  if (!isRecord(value) || value.status !== "active" || !isRecord(value.context)) return false;
  const { levelIndex, levelOrder, answers, feedbackDeadline } = value.context;
  if (
    typeof levelIndex !== "number" ||
    !Number.isInteger(levelIndex) ||
    levelIndex < 0 ||
    levelIndex >= levels.length ||
    !Array.isArray(answers) ||
    !Array.isArray(levelOrder) ||
    levelOrder.length !== levels.length ||
    new Set(levelOrder).size !== levels.length ||
    !levelOrder.every(function validIndex(index) {
      return Number.isInteger(index) && index >= 0 && index < levels.length;
    }) ||
    !answers.every(function validAnswer(answer, index) {
      return isAnswer(answer, levelOrder[index]);
    })
  )
    return false;

  switch (value.value) {
    case "playing":
      return answers.length === levelIndex && feedbackDeadline === null;
    case "feedback":
      return (
        answers.length === levelIndex + 1 &&
        typeof feedbackDeadline === "number" &&
        Number.isFinite(feedbackDeadline) &&
        feedbackDeadline <= Date.now() + FEEDBACK_DURATION
      );
    case "reviewing":
      return answers.length === levelIndex + 1 && feedbackDeadline === null;
    case "results":
      return (
        levelIndex === levels.length - 1 &&
        answers.length === levels.length &&
        feedbackDeadline === null
      );
    default:
      return false;
  }
}

export function getBrowserStorage(): GameStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function removeSavedState(storage: GameStorage) {
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // The game still works when storage is unavailable.
  }
}

export function readSavedSnapshot(storage?: GameStorage): GameSnapshot | undefined {
  if (!storage) return undefined;
  try {
    const savedState = storage.getItem(STORAGE_KEY);
    if (!savedState) return undefined;
    const parsed: unknown = JSON.parse(savedState);
    if (isRecord(parsed) && parsed.version === STORAGE_VERSION && isGameSnapshot(parsed.snapshot)) {
      // Only restore data owned by this machine, never serialized child actors or actions.
      return gameMachine.resolveState({
        value: parsed.snapshot.value,
        context: parsed.snapshot.context,
      });
    }
  } catch {
    // Invalid or obsolete saves should start a fresh game.
  }
  removeSavedState(storage);
  return undefined;
}

export function persistGame(actor: ActorRefFrom<typeof gameMachine>, storage?: GameStorage) {
  function persistState() {
    if (!storage) return;
    try {
      storage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: STORAGE_VERSION,
          snapshot: actor.getPersistedSnapshot(),
        }),
      );
    } catch {
      // Storage can be disabled or full; gameplay does not depend on it.
    }
  }

  // XState does not restart delayed transitions when restoring a persisted snapshot.
  if (actor.getSnapshot().matches("feedback")) actor.send({ type: "RESUME_FEEDBACK" });
  const subscription = actor.subscribe(persistState);
  persistState();
  return function stopPersisting() {
    subscription.unsubscribe();
  };
}
