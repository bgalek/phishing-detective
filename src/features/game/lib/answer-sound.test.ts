import { afterEach, describe, expect, it, vi } from "vite-plus/test";

function mockAudio(state = "running") {
  const frequencies: number[] = [];
  const resume = vi.fn(async function resumeAudio() {});
  const context = {
    state,
    currentTime: 12,
    destination: {},
    resume,
    createOscillator: vi.fn(function createOscillator() {
      return {
        type: "",
        frequency: {
          setValueAtTime: function setFrequency(value: number) {
            frequencies.push(value);
          },
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null,
      };
    }),
    createGain: function createGain() {
      return {
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    },
  };
  const AudioContextMock = vi.fn(function createAudioContext() {
    return context;
  });
  vi.stubGlobal("window", { AudioContext: AudioContextMock });
  vi.stubGlobal("AudioContext", AudioContextMock);
  return { context, frequencies, AudioContextMock };
}

describe("answer sounds", function answerSounds() {
  afterEach(function cleanupAudio() {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("plays a rising chime for correct answers and a descending tone for mistakes", async function distinguishesResults() {
    const { frequencies } = mockAudio();
    const { playAnswerSound } = await import("./answer-sound");
    await playAnswerSound(true);
    expect(frequencies.length).toBeGreaterThan(1);
    expect(frequencies.at(-1)).toBeGreaterThan(frequencies[0]);
    frequencies.length = 0;
    await playAnswerSound(false);
    expect(frequencies.length).toBeGreaterThan(1);
    expect(frequencies.at(-1)).toBeLessThan(frequencies[0]);
  });

  it("resumes suspended audio before scheduling tones and reuses its context", async function resumesSafariAudio() {
    const { context, AudioContextMock, frequencies } = mockAudio("suspended");
    const { playAnswerSound } = await import("./answer-sound");
    const sound = playAnswerSound(true);
    expect(context.resume).toHaveBeenCalledOnce();
    expect(frequencies).toHaveLength(0);
    await sound;
    context.state = "running";
    await playAnswerSound(false);
    expect(AudioContextMock).toHaveBeenCalledOnce();
  });

  it("does not interrupt gameplay when audio is unavailable or blocked", async function toleratesBlockedAudio() {
    const { context } = mockAudio("suspended");
    context.resume.mockRejectedValueOnce(new Error("Not allowed"));
    const { playAnswerSound } = await import("./answer-sound");
    await expect(playAnswerSound(true)).resolves.toBeUndefined();
    expect(context.createOscillator).not.toHaveBeenCalled();
    vi.stubGlobal("window", {});
    await expect(playAnswerSound(false)).resolves.toBeUndefined();
  });
});
