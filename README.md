# Phishing Detective

A React and TypeScript game for practicing phishing detection in a fictional inbox. Gameplay is driven by XState through `@xstate/react`; progress is saved locally in the browser.

## Development

Use the existing Vite+ toolchain:

```sh
vp dev
vp check
vp test --run
vp run build
vp preview
```

## Source structure

- `src/main.tsx`: React entry point.
- `src/app/`: application composition.
- `src/features/game/components/`: inbox, messages, decisions, feedback, and results.
- `src/features/game/state/`: state machine, React integration, and validated browser persistence.
- `src/features/game/data/`: level JSON, types, and content checks.
- `src/features/game/lib/`: answer sounds, score helpers, and focus management.
- `src/features/game/game.css`: game styles.

## Levels

Edit `src/features/game/data/levels.json` to add or update scenarios. Each session shuffles the complete set of entries. Each level has a unique `id`, sender details, subject, body paragraphs, links, classification, explanation, and takeaway. The TypeScript model in `levels.ts` documents all fields.

Use `{{link:0}}`, `{{link:1}}`, etc. for inline links. Opening a phishing link fails the current round and shows feedback; simulated destinations never open externally. Links inherit the message's phishing classification unless they explicitly set `isPhishing`, allowing safe links within a phishing message. Scenarios use plausible domains rather than reserved testing suffixes; clues depend on the full hostname and requested action. Optional `presentation`, `clues`, `orderDetails`, `paymentDetails`, and `browserPrompt` fields enable richer examples.

The state machine controls playing → feedback → results. Feedback advances after five seconds or when the player chooses Continue. Keep reading pauses the countdown, including across reloads. Saved feedback resumes its remaining delay after a reload; invalid or incompatible saved state starts a new game.

During phishing feedback, link destinations and their authored clues stay visible beneath each link, including while Keep reading is active. During play they appear only on hover or focus.

The game starts immediately without a profile or onboarding. Correct answers play a rising chime; incorrect answers play a soft descending tone. The header sound control remembers the player’s preference locally. Desktop headers and game content share one width; portrait tablets use a horizontal inbox strip to preserve reading space.

Each playthrough shuffles all 18 scenarios, including OAuth consent phishing and messages that impersonate game controls. The order is saved with progress. Hover or focus the link or button itself to inspect its destination; Escape dismisses previews. Clicking or tapping it commits the action and fails the round if the link is phishing. K classifies as phishing, L as legitimate when focus is in the message pane. Arrow keys move between decision buttons.

After five minutes without activity, a native confirmation dialog gives the player 30 seconds to keep playing. Otherwise the game starts over; background suspension uses absolute deadlines. The results logo also starts a new game.

Branded examples include DHL, Amazon, Apple, Twilio, Google Calendar, PayPal, Jira, Slack, T-Mobile, Salesforce, Adobe Acrobat, and Netflix. Netflix’s sender metadata models mail-provider BIMI verification; it is a training simulation, not a live email-authentication check. A copied logo inside a message is not a verified sender badge.

Downloaded SVG brand artwork is served locally from `public/brands`; [asset sources and adaptations](docs/brand-assets.md) are documented separately.
