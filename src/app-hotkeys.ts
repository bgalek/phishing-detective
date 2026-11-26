import { defineAppHotkeys } from "@tanstack/react-hotkeys";

export const appHotkeys = defineAppHotkeys({
  "game.mark-phishing": {
    hotkey: "P",
    meta: { name: "Mark as phishing", group: "Message" },
  },
  "game.mark-legitimate": {
    hotkey: "L",
    meta: { name: "Mark as legitimate", group: "Message" },
  },
  "game.continue": {
    hotkey: "N",
    meta: { name: "Continue to the next message", group: "Game" },
  },
  "game.restart": {
    hotkey: "R",
    meta: { name: "Play again", group: "Game" },
  },
  "help.shortcuts": {
    hotkey: "H",
    meta: { name: "Open keyboard shortcuts", group: "Help" },
  },
});

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}
