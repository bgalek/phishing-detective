import { describe, expect, it } from "vite-plus/test";
import { generatePlayerName } from "./player-name";

describe("player name suggestions", () => {
  it("generates a non-empty name that fits the welcome form", () => {
    const name = generatePlayerName();

    expect(name.length).toBeGreaterThan(0);
    expect(name.length).toBeLessThanOrEqual(36);
  });
});
