import { describe, expect, it } from "vite-plus/test";
import { appHotkeys } from "./app-hotkeys";

describe("game keyboard shortcuts", () => {
  it("uses single-letter bindings for game actions and help", () => {
    expect(appHotkeys["game.mark-phishing"].hotkey).toBe("P");
    expect(appHotkeys["game.mark-legitimate"].hotkey).toBe("L");
    expect(appHotkeys["game.continue"].hotkey).toBe("N");
    expect(appHotkeys["game.restart"].hotkey).toBe("R");
    expect(appHotkeys["help.shortcuts"].hotkey).toBe("H");
  });
});
