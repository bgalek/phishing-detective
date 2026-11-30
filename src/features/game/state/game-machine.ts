import { assign, setup } from "xstate";
import { isPhishingLink, levels } from "../data/levels";

export const FEEDBACK_DURATION = 5000;

export type GameAnswer = {
  isPhishing: boolean;
  correct: boolean;
  openedLink?: number;
};

export type GameContext = {
  levelIndex: number;
  levelOrder: number[];
  answers: GameAnswer[];
  feedbackDeadline: number | null;
};

export type GameEvent =
  | { type: "GUESS"; isPhishing: boolean }
  | { type: "OPEN_LINK"; index: number }
  | { type: "RESUME_FEEDBACK" }
  | { type: "PAUSE_FEEDBACK" }
  | { type: "CONTINUE" }
  | { type: "RESTART" };

export function createLevelOrder(): number[] {
  const order = levels.map(function indexOfLevel(_level, index) {
    return index;
  });
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

export const gameMachine = setup({
  types: {
    context: {} as GameContext,
    events: {} as GameEvent,
  },
  guards: {
    isPhishingLink: function clickedPhishingLink({ context, event }) {
      return (
        event.type === "OPEN_LINK" &&
        isPhishingLink(levels[context.levelOrder[context.levelIndex]], event.index)
      );
    },
    isLastLevel: function isLastLevel({ context }) {
      return context.levelIndex === levels.length - 1;
    },
  },
  delays: {
    feedbackDuration: function feedbackDuration({ context }) {
      return Math.max(0, (context.feedbackDeadline ?? Date.now() + FEEDBACK_DURATION) - Date.now());
    },
  },
  actions: {
    recordLinkFailure: assign(function recordLinkFailure({ context, event }) {
      if (event.type !== "OPEN_LINK") return {};
      return {
        answers: [
          ...context.answers,
          { isPhishing: false, correct: false, openedLink: event.index },
        ],
        feedbackDeadline: Date.now() + FEEDBACK_DURATION,
      };
    }),
    recordAnswer: assign(function recordAnswer({ context, event }) {
      if (event.type !== "GUESS") return {};
      const currentLevel = levels[context.levelOrder[context.levelIndex]];
      return {
        answers: [
          ...context.answers,
          {
            isPhishing: event.isPhishing,
            correct: event.isPhishing === currentLevel.isPhishing,
          },
        ],
        feedbackDeadline: Date.now() + FEEDBACK_DURATION,
      };
    }),
    advanceLevel: assign(function advanceLevel({ context }) {
      return {
        levelIndex: context.levelIndex + 1,
        feedbackDeadline: null,
      };
    }),
    clearFeedbackDeadline: assign({ feedbackDeadline: null }),
    resetSession: assign(function resetSession() {
      return { levelIndex: 0, levelOrder: createLevelOrder(), answers: [], feedbackDeadline: null };
    }),
  },
}).createMachine({
  id: "phishing-game",
  initial: "playing",
  context: function initialContext() {
    return { levelIndex: 0, levelOrder: createLevelOrder(), answers: [], feedbackDeadline: null };
  },
  on: { RESTART: { target: ".playing", actions: "resetSession", reenter: true } },
  states: {
    playing: {
      on: {
        GUESS: { target: "feedback", actions: "recordAnswer" },
        OPEN_LINK: { guard: "isPhishingLink", target: "feedback", actions: "recordLinkFailure" },
      },
    },
    feedback: {
      after: {
        feedbackDuration: [
          { guard: "isLastLevel", target: "results", actions: "clearFeedbackDeadline" },
          { target: "playing", actions: "advanceLevel" },
        ],
      },
      on: {
        PAUSE_FEEDBACK: { target: "reviewing", actions: "clearFeedbackDeadline" },
        RESUME_FEEDBACK: { target: "feedback", reenter: true },
        CONTINUE: [
          { guard: "isLastLevel", target: "results", actions: "clearFeedbackDeadline" },
          { target: "playing", actions: "advanceLevel" },
        ],
      },
    },
    reviewing: {
      on: {
        CONTINUE: [
          { guard: "isLastLevel", target: "results", actions: "clearFeedbackDeadline" },
          { target: "playing", actions: "advanceLevel" },
        ],
      },
    },
    results: {},
  },
});
