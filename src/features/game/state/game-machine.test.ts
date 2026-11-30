import { createActor } from "xstate";
import { beforeEach, afterEach, describe, expect, it, vi } from "vite-plus/test";
import { isPhishingLink, levels } from "../data/levels";
import { gameMachine } from "./game-machine";

describe("phishing game flow", () => {
  beforeEach(function stableOrder() {
    vi.spyOn(Math, "random").mockReturnValue(0.999999);
  });
  afterEach(function restoreRandom() {
    vi.restoreAllMocks();
  });
  it("starts immediately with the first email and no profile", function startsImmediately() {
    const actor = createActor(gameMachine).start();
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context).toEqual({
      levelIndex: 0,
      levelOrder: levels.map(function indexOfLevel(_level, index) {
        return index;
      }),
      answers: [],
      feedbackDeadline: null,
    });
    actor.stop();
  });

  afterEach(() => vi.useRealTimers());
  function startAtLevel(levelIndex: number) {
    const actor = createActor(gameMachine).start();
    for (let index = 0; index < levelIndex; index++) {
      actor.send({ type: "GUESS", isPhishing: levels[index].isPhishing });
      actor.send({ type: "CONTINUE" });
    }
    return actor;
  }

  it("fails the current round once when any authored phishing link is opened", function phishingLinksFail() {
    for (const [levelIndex, level] of levels.entries()) {
      for (const [index] of level.links.entries()) {
        if (!isPhishingLink(level, index)) continue;
        const actor = startAtLevel(levelIndex);
        actor.send({ type: "OPEN_LINK", index });
        expect(actor.getSnapshot().value).toBe("feedback");
        expect(actor.getSnapshot().context.answers.at(-1)).toEqual({
          isPhishing: false,
          correct: false,
          openedLink: index,
        });
        actor.send({ type: "OPEN_LINK", index });
        actor.send({ type: "GUESS", isPhishing: true });
        expect(actor.getSnapshot().context.answers).toHaveLength(levelIndex + 1);
        actor.stop();
      }
    }
  });

  it("does not grade safe or nonexistent links as phishing", function safeLinksStayNeutral() {
    for (const [levelIndex, level] of levels.entries()) {
      const actor = startAtLevel(levelIndex);
      actor.send({ type: "OPEN_LINK", index: -1 });
      actor.send({ type: "OPEN_LINK", index: level.links.length });
      for (const [index] of level.links.entries()) {
        if (!isPhishingLink(level, index)) actor.send({ type: "OPEN_LINK", index });
      }
      expect(actor.getSnapshot().value).toBe("playing");
      expect(actor.getSnapshot().context.answers).toHaveLength(levelIndex);
      actor.stop();
    }
  });
  it("only accepts decisions during a level and advances after feedback", () => {
    const actor = createActor(gameMachine).start();

    expect(actor.getSnapshot().value).toBe("playing");

    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    expect(actor.getSnapshot().value).toBe("feedback");
    expect(actor.getSnapshot().context.answers).toEqual([{ isPhishing: true, correct: true }]);

    actor.send({ type: "GUESS", isPhishing: !levels[0].isPhishing });
    expect(actor.getSnapshot().context.answers).toHaveLength(1);

    actor.send({ type: "CONTINUE" });
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context.levelIndex).toBe(1);
    actor.stop();
  });

  it("automatically advances after five seconds of feedback", () => {
    vi.useFakeTimers();
    const actor = createActor(gameMachine).start();

    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    vi.advanceTimersByTime(4999);
    expect(actor.getSnapshot().value).toBe("feedback");

    vi.advanceTimersByTime(1);
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context.levelIndex).toBe(1);
    actor.stop();
  });

  it("pauses feedback so a player can finish reading", function pausesFeedback() {
    vi.useFakeTimers();
    const actor = createActor(gameMachine).start();
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    actor.send({ type: "PAUSE_FEEDBACK" });
    vi.advanceTimersByTime(30000);
    expect(actor.getSnapshot().value).toBe("reviewing");
    actor.send({ type: "CONTINUE" });
    expect(actor.getSnapshot().context.levelIndex).toBe(1);
    actor.stop();
  });

  it("finishes after the final level with one answer per level", () => {
    const actor = createActor(gameMachine).start();

    for (const [index, level] of levels.entries()) {
      actor.send({ type: "GUESS", isPhishing: level.isPhishing });
      expect(actor.getSnapshot().value).toBe("feedback");
      actor.send({ type: "CONTINUE" });

      if (index < levels.length - 1) {
        expect(actor.getSnapshot().value).toBe("playing");
        expect(actor.getSnapshot().context.levelIndex).toBe(index + 1);
      }
    }

    const snapshot = actor.getSnapshot();
    expect(snapshot.value).toBe("results");
    expect(snapshot.context.answers).toHaveLength(levels.length);
    expect(snapshot.context.answers.every((answer) => answer.correct)).toBe(true);
    actor.stop();
  });

  it("starts a clean session when replayed", () => {
    const actor = createActor(gameMachine).start();
    for (const [index, level] of levels.entries()) {
      actor.send({ type: "GUESS", isPhishing: index === 0 ? !level.isPhishing : level.isPhishing });
      actor.send({ type: "CONTINUE" });
    }
    actor.send({ type: "RESTART" });

    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context).toEqual({
      levelIndex: 0,
      levelOrder: levels.map(function indexOfLevel(_level, index) {
        return index;
      }),
      answers: [],
      feedbackDeadline: null,
    });
    actor.stop();
  });
  it("shuffles every scenario once per game and creates a new order on reset", function randomizesPlaythroughs() {
    vi.mocked(Math.random).mockReturnValue(0);
    const actor = createActor(gameMachine).start();
    const firstOrder = actor.getSnapshot().context.levelOrder;
    expect(new Set(firstOrder).size).toBe(levels.length);
    expect(
      [...firstOrder].sort(function numeric(a, b) {
        return a - b;
      }),
    ).toEqual(
      levels.map(function indexOfLevel(_level, index) {
        return index;
      }),
    );
    actor.send({ type: "GUESS", isPhishing: levels[firstOrder[0]].isPhishing });
    expect(actor.getSnapshot().context.answers[0].correct).toBe(true);
    vi.mocked(Math.random).mockReturnValue(0.999999);
    actor.send({ type: "RESTART" });
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context.answers).toEqual([]);
    expect(actor.getSnapshot().context.levelOrder).not.toEqual(firstOrder);
    actor.stop();
  });
});
