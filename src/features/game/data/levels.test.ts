import { describe, expect, it } from "vite-plus/test";
import { levels } from "./levels";

describe("level data", function () {
  it("includes all difficulty categories and an embedded browser-window scenario", function hasVariety() {
    expect(levels).toHaveLength(17);
    expect(
      new Set(
        levels.map(function difficulty(level) {
          return level.difficulty;
        }),
      ),
    ).toEqual(new Set(["Warm-up", "Read closely", "Close inspection", "Expert"]));
    expect(
      levels.find(function embedded(level) {
        return level.id === "embedded-sign-in-window";
      }),
    ).toMatchObject({ browserPrompt: true, isPhishing: true });
    expect(
      levels.find(function consent(level) {
        return level.id === "oauth-consent";
      }),
    ).toMatchObject({ presentation: { kind: "consent" }, isPhishing: true });
    expect(
      levels.find(function gameControl(level) {
        return level.id === "game-control-impersonation";
      }),
    ).toMatchObject({ presentation: { kind: "game" }, isPhishing: true });
  });

  it("maps phishing clues to visible details in each message", () => {
    const phishingLevels = levels.filter((level) => level.isPhishing);

    for (const level of phishingLevels) {
      const clues: { area: string; text?: string; index?: number }[] =
        "clues" in level ? (level.clues ?? []) : [];
      expect(clues.length).toBeGreaterThan(0);

      for (const clue of clues) {
        if (clue.area === "sender" && clue.text) expect(level.senderEmail).toContain(clue.text);
        if (clue.area === "subject" && clue.text) expect(level.subject).toContain(clue.text);
        if (clue.area === "body" && clue.text) expect(level.body.join(" ")).toContain(clue.text);
        if (clue.area === "link") expect(level.links[clue.index ?? -1]).toBeDefined();
        if (clue.area === "browserPrompt") expect("browserPrompt" in level).toBe(true);
      }
    }
  });

  it("uses simulated lookalike domains and removes example domains", () => {
    for (const level of levels) {
      expect(level.senderEmail).not.toContain(".example");
      expect(level.body.join(" ")).not.toContain(".example");
      for (const link of level.links) expect(link.url).not.toContain(".example");

      if (!level.isPhishing) continue;
      if (level.id === "paypal-payment-notice") {
        expect(level.senderEmail).toBe("service@pay-pal.com");
        expect(level.links[0].url).toBe("https://pay-pal.com/activity");
        continue;
      }
      expect(level.senderEmail.split("@").at(-1)).toMatch(/\.test$/);
      for (const link of level.links) {
        if (level.id === "oauth-consent") {
          const url = new URL(link.url);
          expect(url.hostname).toBe("login.microsoftonline.com");
          expect(new URL(url.searchParams.get("redirect_uri")!).hostname).toMatch(/\.test$/);
          expect(url.searchParams.get("scope")).toContain(
            "Mail.Read Files.Read.All offline_access",
          );
        } else expect(new URL(link.url).hostname).toMatch(/\.test$/);
      }
    }
  });

  it("includes transaction summaries only in legitimate order messages", () => {
    const orderLevels = levels.filter((level) => "orderDetails" in level);

    expect(orderLevels).toHaveLength(2);
    for (const level of orderLevels) {
      const details = level.orderDetails;
      if (!details) throw new Error("An order example is missing its transaction summary.");
      expect(level.isPhishing).toBe(false);
      expect(details.items.length).toBeGreaterThan(0);
      expect(details.orderNumber).not.toBe("");
      expect(details.total).not.toBe("");
    }
  });

  it("includes a PayPal-style phishing payment notice with a simulated lookalike destination", () => {
    const paymentLevel = levels.find((level) => level.id === "paypal-payment-notice");

    expect(paymentLevel).toBeDefined();
    if (!paymentLevel || !("paymentDetails" in paymentLevel)) {
      throw new Error("The PayPal payment notice is missing its transaction details.");
    }

    expect(paymentLevel.isPhishing).toBe(true);
    expect(paymentLevel.senderEmail).toBe("service@pay-pal.com");
    expect(paymentLevel.links[0].url).toBe("https://pay-pal.com/activity");
    expect(paymentLevel.paymentDetails).toMatchObject({
      amount: "$11.07 USD",
      merchant: "Paddle.net",
      transactionNumber: "7YM79837L5578402W",
    });
  });

  it("does not expose context spoilers or username placeholders", function noSpoilers() {
    for (const level of levels) {
      expect(level).not.toHaveProperty("context");
      expect(JSON.stringify(level)).not.toContain("{{name}}");
    }
  });

  it("has unique IDs and resolves every authored link placeholder", function () {
    expect(
      new Set(
        levels.map(function getId(level) {
          return level.id;
        }),
      ).size,
    ).toBe(levels.length);
    for (const level of levels) {
      for (const paragraph of level.body) {
        for (const match of paragraph.matchAll(/\{\{link:(\d+)\}\}/g)) {
          expect(level.links[Number(match[1])]).toBeDefined();
        }
      }
    }
  });
});
