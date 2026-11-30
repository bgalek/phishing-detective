import { assign, fromCallback, setup } from "xstate";

export const INACTIVITY_DURATION = 5 * 60 * 1000;
export const CONFIRMATION_DURATION = 30 * 1000;
type InactivityEvent = { type: "ACTIVITY" | "CHECK_TIME" | "KEEP_PLAYING" | "RESET" };
type InactivityInput = { onReset: () => void; onIdle: () => void };

export const inactivityMachine = setup({
  types: {
    context: {} as { idleDeadline: number; resetDeadline: number; callbacks: InactivityInput },
    events: {} as InactivityEvent,
    input: {} as InactivityInput,
  },
  actors: {
    browserActivity: fromCallback(function browserActivity({ sendBack }) {
      if (typeof window === "undefined") return;
      let lastActivity = 0;
      function check() {
        sendBack({ type: "CHECK_TIME" });
      }
      function activity(event: Event) {
        // Check the old deadline before accepting input after background suspension.
        sendBack({ type: "CHECK_TIME" });
        if (
          ["pointermove", "wheel", "touchmove"].includes(event.type) &&
          Date.now() - lastActivity < 500
        )
          return;
        lastActivity = Date.now();
        sendBack({ type: "ACTIVITY" });
      }
      for (const name of ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"]) {
        window.addEventListener(name, activity, { passive: true, capture: true });
      }
      window.addEventListener("focus", check);
      document.addEventListener("visibilitychange", check);
      return function cleanup() {
        for (const name of ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"])
          window.removeEventListener(name, activity, true);
        window.removeEventListener("focus", check);
        document.removeEventListener("visibilitychange", check);
      };
    }),
  },
  guards: {
    expired: function expired({ context }) {
      return Date.now() >= context.resetDeadline;
    },
    idle: function idle({ context }) {
      return Date.now() >= context.idleDeadline;
    },
  },
  delays: {
    untilIdle: function untilIdle({ context }) {
      return Math.max(0, context.idleDeadline - Date.now());
    },
    untilReset: function untilReset({ context }) {
      return Math.max(0, context.resetDeadline - Date.now());
    },
  },
  actions: {
    renew: assign(function renew() {
      const idleDeadline = Date.now() + INACTIVITY_DURATION;
      return { idleDeadline, resetDeadline: idleDeadline + CONFIRMATION_DURATION };
    }),
    resetGame: function resetGame({ context }) {
      context.callbacks.onReset();
    },
    pauseGame: function pauseGame({ context }) {
      context.callbacks.onIdle();
    },
  },
}).createMachine({
  id: "inactivity",
  context: function initial({ input }) {
    const idleDeadline = Date.now() + INACTIVITY_DURATION;
    return { idleDeadline, resetDeadline: idleDeadline + CONFIRMATION_DURATION, callbacks: input };
  },
  invoke: { src: "browserActivity" },
  initial: "active",
  on: { RESET: { target: ".active", reenter: true, actions: ["resetGame", "renew"] } },
  states: {
    active: {
      after: { untilIdle: { target: "confirming" } },
      on: {
        ACTIVITY: { target: "active", reenter: true, actions: "renew" },
        CHECK_TIME: [
          { guard: "expired", target: "active", reenter: true, actions: ["resetGame", "renew"] },
          { guard: "idle", target: "confirming" },
        ],
      },
    },
    confirming: {
      entry: "pauseGame",
      after: { untilReset: { target: "active", actions: ["resetGame", "renew"] } },
      on: {
        KEEP_PLAYING: [
          { guard: "expired", target: "active", actions: ["resetGame", "renew"] },
          { target: "active", actions: "renew" },
        ],
        CHECK_TIME: { guard: "expired", target: "active", actions: ["resetGame", "renew"] },
      },
    },
  },
});
