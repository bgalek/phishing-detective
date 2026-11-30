import { createActor } from "xstate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  CONFIRMATION_DURATION,
  INACTIVITY_DURATION,
  inactivityMachine,
} from "./inactivity-machine";

function startSession() {
  const onReset = vi.fn();
  const onIdle = vi.fn();
  const actor = createActor(inactivityMachine, { input: { onReset, onIdle } }).start();
  return { actor, onReset, onIdle };
}

describe("inactivity confirmation", function () {
  beforeEach(function fakeClock() {
    vi.useFakeTimers();
  });
  afterEach(function restoreClock() {
    vi.useRealTimers();
  });

  it("prompts after five minutes and resets after another thirty seconds", function timesOut() {
    const { actor, onReset, onIdle } = startSession();
    vi.advanceTimersByTime(INACTIVITY_DURATION - 1);
    expect(actor.getSnapshot().value).toBe("active");
    vi.advanceTimersByTime(1);
    expect(actor.getSnapshot().value).toBe("confirming");
    expect(onIdle).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(CONFIRMATION_DURATION - 1);
    expect(onReset).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onReset).toHaveBeenCalledOnce();
    expect(actor.getSnapshot().value).toBe("active");
    actor.stop();
  });

  it("renews the idle deadline on activity but requires confirmation once prompted", function requiresButton() {
    const { actor, onReset } = startSession();
    vi.advanceTimersByTime(INACTIVITY_DURATION - 1000);
    actor.send({ type: "ACTIVITY" });
    vi.advanceTimersByTime(1000);
    expect(actor.getSnapshot().value).toBe("active");
    vi.advanceTimersByTime(INACTIVITY_DURATION - 1000);
    actor.send({ type: "ACTIVITY" });
    expect(actor.getSnapshot().value).toBe("confirming");
    vi.advanceTimersByTime(20000);
    actor.send({ type: "KEEP_PLAYING" });
    expect(actor.getSnapshot().value).toBe("active");
    vi.advanceTimersByTime(CONFIRMATION_DURATION);
    expect(onReset).not.toHaveBeenCalled();
    actor.stop();
  });

  it("uses the original deadlines after browser suspension", function backgroundResume() {
    const { actor, onReset } = startSession();
    vi.setSystemTime(Date.now() + INACTIVITY_DURATION + 10000);
    actor.send({ type: "CHECK_TIME" });
    expect(actor.getSnapshot().value).toBe("confirming");
    vi.advanceTimersByTime(19999);
    expect(onReset).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onReset).toHaveBeenCalledOnce();
    actor.stop();
  });

  it("resets immediately when returning after both deadlines", function expiredInBackground() {
    const { actor, onReset } = startSession();
    vi.setSystemTime(Date.now() + INACTIVITY_DURATION + CONFIRMATION_DURATION + 1);
    actor.send({ type: "CHECK_TIME" });
    expect(onReset).toHaveBeenCalledOnce();
    expect(actor.getSnapshot().value).toBe("active");
    actor.stop();
  });

  it("does not accept a confirmation after the deadline", function lateConfirmation() {
    const { actor, onReset } = startSession();
    vi.advanceTimersByTime(INACTIVITY_DURATION);
    vi.setSystemTime(Date.now() + CONFIRMATION_DURATION + 1);
    actor.send({ type: "KEEP_PLAYING" });
    expect(onReset).toHaveBeenCalledOnce();
    actor.stop();
  });
});
