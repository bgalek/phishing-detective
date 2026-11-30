import { useState } from "react";
import { getBrowserStorage } from "./game-persistence";

const SOUND_KEY = "phishing-detective-sound";

function readSoundPreference() {
  try {
    return getBrowserStorage()?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);

  function toggleSound() {
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    try {
      getBrowserStorage()?.setItem(SOUND_KEY, nextEnabled ? "on" : "off");
    } catch {
      // Muting still works for this session when storage is disabled.
    }
  }

  return { soundEnabled, toggleSound };
}
