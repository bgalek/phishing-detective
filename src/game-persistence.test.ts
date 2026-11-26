import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import levels from "./levels.json";
import { createPersistentGameActor } from "./game-persistence";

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
  afterEach(() => vi.useRealTimers());

  it("restores the current round and answers after actor recreation", () => {
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);

    actor.send({ type: "START", playerName: "Alex" });
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    actor.send({ type: "CONTINUE" });
    actor.stop();

    const restoredActor = createPersistentGameActor(storage);
    expect(restoredActor.getSnapshot().value).toBe("playing");
    expect(restoredActor.getSnapshot().context).toEqual({
      playerName: "Alex",
      levelIndex: 1,
      answers: [{ isPhishing: levels[0].isPhishing, correct: true }],
      feedbackDeadline: null,
    });
    restoredActor.stop();
  });

  it("resumes the remaining feedback delay after actor recreation", () => {
    vi.useFakeTimers();
    const storage = createMemoryStorage();
    const actor = createPersistentGameActor(storage);

    actor.send({ type: "START", playerName: "Alex" });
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
});
