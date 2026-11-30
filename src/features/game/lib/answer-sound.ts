let audioContext: AudioContext | undefined;

export async function playAnswerSound(correct: boolean) {
  if (!window.AudioContext) return;

  try {
    // Create and resume from the answer tap so Safari allows playback.
    if (!audioContext || audioContext.state === "closed") audioContext = new AudioContext();
    const context = audioContext;
    if (context.state !== "running") await context.resume();
    const frequencies = correct ? [523.25, 659.25, 783.99] : [293.66, 220];
    const startTime = context.currentTime;

    for (const [index, frequency] of frequencies.entries()) {
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      const noteStart = startTime + index * 0.09;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      volume.gain.setValueAtTime(0.0001, noteStart);
      volume.gain.exponentialRampToValueAtTime(correct ? 0.075 : 0.06, noteStart + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.2);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.onended = function disconnectNote() {
        oscillator.disconnect();
        volume.disconnect();
      };
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.22);
    }
  } catch {
    // Audio may be unavailable or blocked. The visual result always remains available.
  }
}
