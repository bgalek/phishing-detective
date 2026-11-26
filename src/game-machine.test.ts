import { createActor } from "xstate";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import levels from "./levels.json";
import { gameMachine } from "./game-machine";

describe("phishing game flow", () => {
  afterEach(() => vi.useRealTimers());
  it("orders scenarios by rising difficulty and ends with a Browser-in-the-Browser case", () => {
    const difficultyRank = new Map([
      ["Warm-up", 1],
      ["Read closely", 2],
      ["Close inspection", 3],
      ["Expert", 4],
    ]);
    const ranks = levels.map((level) => difficultyRank.get(level.difficulty) ?? 0);

    expect(levels).toHaveLength(11);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(levels.at(-1)).toMatchObject({
      id: "embedded-sign-in-window",
      difficulty: "Expert",
      browserPrompt: true,
      isPhishing: true,
    });
  });

  it("maps phishing clues to visible details in each message", () => {
    const phishingLevels = levels.filter((level) => level.isPhishing);

    for (const level of phishingLevels) {
      const clues: { area: string; text?: string; index?: number }[] =
        "clues" in level ? (level.clues ?? []) : [];
      expect(clues.length).toBeGreaterThan(0);

      for (const clue of clues) {
        if (clue.area === "sender" && clue.text) expect(level.senderEmail).toContain(clue.text);
        if (clue.area === "subject" && clue.text) expect(level.subject).toContain(clue.text);
        if (clue.area === "body" && clue.text) expect(level.body.join(" ")).toContain(clue.text);
        if (clue.area === "link") expect(level.links[clue.index ?? -1]).toBeDefined();
        if (clue.area === "browserPrompt") expect("browserPrompt" in level).toBe(true);
      }
    }
  });

  it("only accepts decisions during a level and advances after feedback", () => {
    const actor = createActor(gameMachine).start();

    actor.send({ type: "GUESS", isPhishing: true });
    expect(actor.getSnapshot().value).toBe("welcome");

    actor.send({ type: "START", playerName: "  Alex  " });
    expect(actor.getSnapshot().context.playerName).toBe("Alex");
    expect(actor.getSnapshot().value).toBe("playing");

    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    expect(actor.getSnapshot().value).toBe("feedback");
    expect(actor.getSnapshot().context.answers).toEqual([{ isPhishing: true, correct: true }]);

    actor.send({ type: "CONTINUE" });
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context.levelIndex).toBe(1);
    actor.stop();
  });

  it("automatically advances after five seconds of feedback", () => {
    vi.useFakeTimers();
    const actor = createActor(gameMachine).start();

    actor.send({ type: "START", playerName: "Alex" });
    actor.send({ type: "GUESS", isPhishing: levels[0].isPhishing });
    vi.advanceTimersByTime(4999);
    expect(actor.getSnapshot().value).toBe("feedback");

    vi.advanceTimersByTime(1);
    expect(actor.getSnapshot().value).toBe("playing");
    expect(actor.getSnapshot().context.levelIndex).toBe(1);
    actor.stop();
  });

  it("finishes after the final level with one answer per level", () => {
    const actor = createActor(gameMachine).start();
    actor.send({ type: "START", playerName: "Morgan" });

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
    actor.send({ type: "START", playerName: "Sam" });
    for (const [index, level] of levels.entries()) {
      actor.send({ type: "GUESS", isPhishing: index === 0 ? !level.isPhishing : level.isPhishing });
      actor.send({ type: "CONTINUE" });
    }
    actor.send({ type: "RESTART" });

    expect(actor.getSnapshot().value).toBe("welcome");
    expect(actor.getSnapshot().context).toEqual({
      playerName: "",
      levelIndex: 0,
      answers: [],
      feedbackDeadline: null,
    });
    actor.stop();
  });
});
