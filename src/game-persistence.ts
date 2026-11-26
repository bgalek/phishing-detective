import { createActor, type Snapshot } from "xstate";
import { gameMachine } from "./game-machine";

const STORAGE_KEY = "phishing-detective-game-state";
const STORAGE_VERSION = 1;

type GameStorage = Pick<Storage, "getItem" | "removeItem" | "setItem">;

type SavedGameState = {
  version: typeof STORAGE_VERSION;
  snapshot: Snapshot<unknown>;
};

function isSavedGameState(value: unknown): value is SavedGameState {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === STORAGE_VERSION &&
    "snapshot" in value &&
    typeof value.snapshot === "object" &&
    value.snapshot !== null
  );
}

function getBrowserStorage() {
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
    return;
  }
}

function readSavedSnapshot(storage: GameStorage): Snapshot<unknown> | undefined {
  try {
    const savedState = storage.getItem(STORAGE_KEY);
    if (!savedState) return undefined;

    const parsed: unknown = JSON.parse(savedState);
    if (isSavedGameState(parsed)) return parsed.snapshot;
  } catch {
    removeSavedState(storage);
    return undefined;
  }

  removeSavedState(storage);
  return undefined;
}

export function createPersistentGameActor(storage?: GameStorage) {
  const gameStorage = storage ?? getBrowserStorage();
  const persistedSnapshot = gameStorage ? readSavedSnapshot(gameStorage) : undefined;
  let actor = createActor(gameMachine);

  try {
    if (persistedSnapshot) actor = createActor(gameMachine, { snapshot: persistedSnapshot });
    actor.start();
    if (persistedSnapshot && actor.getSnapshot().value === "feedback") {
      actor.send({ type: "RESUME_FEEDBACK" });
    }
  } catch {
    try {
      actor.stop();
    } catch {
      // The actor may not have started if its saved snapshot was invalid.
    }
    if (gameStorage) removeSavedState(gameStorage);
    actor = createActor(gameMachine).start();
  }

  if (gameStorage) {
    const persistState = () => {
      try {
        const savedState: SavedGameState = {
          version: STORAGE_VERSION,
          snapshot: actor.getPersistedSnapshot(),
        };
        gameStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
      } catch {
        return;
      }
    };

    actor.subscribe(persistState);
    persistState();
  }

  return actor;
}
