import { beforeEach, afterEach, describe, expect, it, vi } from "vite-plus/test";
import { levels } from "../data/levels";
import { createActor } from "xstate";
import { gameMachine } from "./game-machine";
import { persistGame, readSavedSnapshot, type GameStorage } from "./game-persistence";

function createPersistentGameActor(storage: GameStorage) {
  const actor = createActor(gameMachine, { snapshot: readSavedSnapshot(storage) }).start();
  persistGame(actor, storage);
  return actor;
}

function createMemoryStorage() {
  let value: string | null = null;

  return {
    getItem: () => value,
    setItem: (_key: string, nextValue: string) => {
      value = nextValue;
    },
    removeItem: () => {
      value = null;
    },
  };
}

describe("persistent game state", () => {
  beforeEach(function stableOrder() {
    vi.spyOn(Math, "random").mockReturnValue(0.999999);
  });
  afterEach(function restoreRandom() {
    vi.restoreAllMocks();
  });
  afterEach(() => vi.useRealTimers());

  it("preserves a phishing-link failure through reload without adding another answer", function restoresLinkFailure() {
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);
    actor.send({ type: "OPEN_LINK", index: 0 });
    actor.send({ type: "PAUSE_FEEDBACK" });
    actor.stop();

    const restored = createPersistentGameActor(storage);
    expect(restored.getSnapshot().value).toBe("reviewing");
    expect(restored.getSnapshot().context.answers).toEqual([
      { isPhishing: false, correct: false, openedLink: 0 },
    ]);
    restored.send({ type: "OPEN_LINK", index: 0 });
    expect(restored.getSnapshot().context.answers).toHaveLength(1);
    restored.stop();
  });

  it("restores the current round and answers after actor recreation", () => {
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);

    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    actor.send({ type: "CONTINUE" });
    actor.stop();

    const restoredActor = createPersistentGameActor(storage);
    expect(restoredActor.getSnapshot().value).toBe("playing");
    expect(restoredActor.getSnapshot().context).toEqual({
      levelIndex: 1,
      levelOrder: levels.map(function indexOfLevel(_level, index) {
        return index;
      }),
      answers: [{ isPhishing: levels[0].isPhishing, correct: true }],
      feedbackDeadline: null,
    });
    restoredActor.stop();
  });

  it("ignores broken JSON, invalid state, and inconsistent answers", function () {
    const storage = createMemoryStorage();
    const invalidSaves = [
      "{",
      JSON.stringify({ version: 99, snapshot: {} }),
      JSON.stringify({
        version: 3,
        snapshot: {
          status: "active",
          value: "playing",
          context: {
            levelOrder: levels.map(function levelId(_level, index) {
              return index;
            }),
            levelIndex: 1,
            answers: [{ isPhishing: levels[0].isPhishing, correct: false }],
            feedbackDeadline: null,
          },
        },
      }),
      JSON.stringify({
        version: 3,
        snapshot: {
          status: "active",
          value: "playing",
          context: {
            levelOrder: levels.map(function levelId(_level, index) {
              return index;
            }),
            levelIndex: 99,
            answers: [],
            feedbackDeadline: null,
          },
        },
      }),
      JSON.stringify({
        version: 3,
        snapshot: {
          status: "active",
          value: "results",
          context: {
            levelOrder: levels.map(function levelId(_level, index) {
              return index;
            }),
            levelIndex: levels.length - 1,
            answers: [],
            feedbackDeadline: null,
          },
        },
      }),
    ];
    for (const value of invalidSaves) {
      storage.setItem("save", value);
      expect(readSavedSnapshot(storage)).toBeUndefined();
      expect(storage.getItem()).toBeNull();
    }
  });

  it("keeps playing when storage access fails", function () {
    const storage = {
      getItem: function () {
        throw new Error("Blocked");
      },
      setItem: function () {
        throw new Error("Full");
      },
      removeItem: function () {
        throw new Error("Blocked");
      },
    };
    const actor = createPersistentGameActor(storage);
    expect(actor.getSnapshot().value).toBe("playing");
    actor.stop();
  });

  it("advances expired feedback immediately after restoration", function () {
    vi.useFakeTimers();
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    actor.stop();
    vi.advanceTimersByTime(10000);
    const restored = createPersistentGameActor(storage);
    vi.advanceTimersByTime(0);
    expect(restored.getSnapshot().value).toBe("playing");
    expect(restored.getSnapshot().context.levelIndex).toBe(1);
    restored.stop();
  });

  it("unsubscribes persistence when its owner unmounts", function () {
    const storage = createMemoryStorage();
    const actor = createActor(gameMachine).start();
    const stopPersisting = persistGame(actor, storage);
    const savedBefore = storage.getItem();
    stopPersisting();
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    expect(storage.getItem()).toBe(savedBefore);
    actor.stop();
  });

  it("restores paused feedback without restarting the countdown", function restoresReview() {
    vi.useFakeTimers();
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    actor.send({ type: "PAUSE_FEEDBACK" });
    actor.stop();
    const restored = createPersistentGameActor(storage);
    vi.advanceTimersByTime(30000);
    expect(restored.getSnapshot().value).toBe("reviewing");
    restored.send({ type: "CONTINUE" });
    expect(restored.getSnapshot().context.levelIndex).toBe(1);
    restored.stop();
  });

  it("resumes the remaining feedback delay after actor recreation", () => {
    vi.useFakeTimers();
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);

    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    vi.advanceTimersByTime(2500);
    actor.stop();

    const restoredActor = createPersistentGameActor(storage);
    expect(restoredActor.getSnapshot().value).toBe("feedback");
    vi.advanceTimersByTime(2499);
    expect(restoredActor.getSnapshot().value).toBe("feedback");
    vi.advanceTimersByTime(1);
    expect(restoredActor.getSnapshot().value).toBe("playing");
    expect(restoredActor.getSnapshot().context.levelIndex).toBe(1);
    restoredActor.stop();
  });
  it("keeps a shuffled order and grades answers against that order after reload", function preservesOrder() {
    vi.mocked(Math.random).mockReturnValue(0);
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);
    const order = actor.getSnapshot().context.levelOrder;
    actor.send({ type: "GUESS", isPhishing: levels[order[0]].isPhishing });
    actor.send({ type: "CONTINUE" });
    actor.stop();
    vi.mocked(Math.random).mockReturnValue(0.8);
    const restored = createPersistentGameActor(storage);
    expect(restored.getSnapshot().context.levelOrder).toEqual(order);
    expect(restored.getSnapshot().context.levelIndex).toBe(1);
    restored.send({ type: "GUESS", isPhishing: levels[order[1]].isPhishing });
    expect(
      restored.getSnapshot().context.answers.every(function correct(answer) {
        return answer.correct;
      }),
    ).toBe(true);
    restored.stop();
  });

  it("rejects duplicate or out-of-range level orders", function rejectsInvalidOrder() {
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);
    const saved = JSON.parse(storage.getItem()!);
    actor.stop();
    for (const invalid of [
      Array(levels.length).fill(0),
      [...saved.snapshot.context.levelOrder.slice(1), levels.length],
    ]) {
      saved.snapshot.context.levelOrder = invalid;
      storage.setItem("save", JSON.stringify(saved));
      expect(readSavedSnapshot(storage)).toBeUndefined();
    }
  });
});
