import { assign, setup } from "xstate";
import levels from "./levels.json";

export const FEEDBACK_DURATION = 5000;

export type GameAnswer = {
  isPhishing: boolean;
  correct: boolean;
};

export type GameContext = {
  playerName: string;
  levelIndex: number;
  answers: GameAnswer[];
  feedbackDeadline: number | null;
};

type GameEvent =
  | { type: "START"; playerName: string }
  | { type: "GUESS"; isPhishing: boolean }
  | { type: "RESUME_FEEDBACK" }
  | { type: "CONTINUE" }
  | { type: "RESTART" };

export const gameMachine = setup({
  types: {
    context: {} as GameContext,
    events: {} as GameEvent,
  },
  guards: {
    isLastLevel: ({ context }) => context.levelIndex === levels.length - 1,
  },
  delays: {
    feedbackDuration: ({ context }) =>
      Math.max(0, (context.feedbackDeadline ?? Date.now() + FEEDBACK_DURATION) - Date.now()),
  },
  actions: {
    startSession: assign(({ event }) => ({
      playerName: event.type === "START" ? event.playerName.trim() : "",
      levelIndex: 0,
      answers: [],
      feedbackDeadline: null,
    })),
    recordAnswer: assign(({ context, event }) => {
      if (event.type !== "GUESS") return {};
      const currentLevel = levels[context.levelIndex];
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
    advanceLevel: assign(({ context }) => ({
      levelIndex: context.levelIndex + 1,
      feedbackDeadline: null,
    })),
    clearFeedbackDeadline: assign({ feedbackDeadline: null }),
    resetSession: assign({ playerName: "", levelIndex: 0, answers: [], feedbackDeadline: null }),
  },
}).createMachine({
  id: "phishing-game",
  initial: "welcome",
  context: {
    playerName: "",
    levelIndex: 0,
    answers: [],
    feedbackDeadline: null,
  },
  states: {
    welcome: {
      on: {
        START: { target: "playing", actions: "startSession" },
      },
    },
    playing: {
      on: {
        GUESS: { target: "feedback", actions: "recordAnswer" },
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
        RESUME_FEEDBACK: { target: "feedback", reenter: true },
        CONTINUE: [
          { guard: "isLastLevel", target: "results", actions: "clearFeedbackDeadline" },
          { target: "playing", actions: "advanceLevel" },
        ],
      },
    },
    results: {
      on: {
        RESTART: { target: "welcome", actions: "resetSession" },
      },
    },
  },
});
