import "./game.css";
import levels from "./levels.json";
import { FEEDBACK_DURATION, type GameContext } from "./game-machine";
import { createPersistentGameActor } from "./game-persistence";
import { mountGameHotkeys } from "./hotkeys-ui";
import { generatePlayerName } from "./player-name";

type Clue = {
  area: "sender" | "subject" | "body" | "link" | "browserPrompt";
  text?: string;
  index?: number;
  note: string;
};

type Level = (typeof levels)[number];

const app = document.querySelector<HTMLDivElement>("#app")!;
const actor = createPersistentGameActor();
const suggestedPlayerName = generatePlayerName();
const updateHotkeys = mountGameHotkeys({
  onGuess: (isPhishing) => {
    playChoiceSound(isPhishing);
    actor.send({ type: "GUESS", isPhishing });
  },
  onContinue: () => actor.send({ type: "CONTINUE" }),
  onRestart: () => actor.send({ type: "RESTART" }),
});
let audioContext: AudioContext | undefined;
let feedbackProgressInterval: number | undefined;

function cluesFor(level: Level): Clue[] {
  return "clues" in level && Array.isArray(level.clues) ? (level.clues as Clue[]) : [];
}

function playChoiceSound(isPhishing: boolean) {
  if (!window.AudioContext) return;

  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") void audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    const startTime = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(isPhishing ? 260 : 620, startTime);
    volume.gain.setValueAtTime(0.0001, startTime);
    volume.gain.exponentialRampToValueAtTime(0.07, startTime + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.13);
  } catch {
    return;
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function renderHighlightedText(value: string, clues: Clue[], area: Clue["area"]) {
  const matches = clues
    .filter((clue) => clue.area === area && clue.text)
    .map((clue) => ({ clue, index: value.indexOf(clue.text!) }))
    .filter((match) => match.index >= 0)
    .sort((left, right) => left.index - right.index);
  let cursor = 0;
  let html = "";

  for (const { clue, index } of matches) {
    const text = clue.text!;
    if (index < cursor) continue;
    html += `${escapeHtml(value.slice(cursor, index))}<mark class="clue-highlight"><span>${escapeHtml(text)}</span><span class="clue-note">${escapeHtml(clue.note)}</span></mark>`;
    cursor = index + text.length;
  }

  return html ? `${html}${escapeHtml(value.slice(cursor))}` : escapeHtml(value);
}

function renderBody(level: Level, playerName: string, clues: Clue[], revealClues: boolean) {
  return level.body
    .map((paragraph) => {
      const parts = paragraph.replaceAll("{{name}}", playerName).split(/(\{\{link:\d+\}\})/g);
      const content = parts
        .map((part) => {
          const match = part.match(/^\{\{link:(\d+)\}\}$/);
          if (!match) return renderHighlightedText(part, revealClues ? clues : [], "body");

          const index = Number(match[1]);
          const link = level.links[index];
          if (!link) return "";
          const destination = escapeHtml(link.url);
          const clue = revealClues
            ? clues.find((item) => item.area === "link" && item.index === index)
            : undefined;
          return `<button class="mail-link ${clue ? "is-clue" : ""}" type="button" data-destination="${destination}" aria-label="Inspect ${escapeHtml(link.label)} destination: ${destination}">${escapeHtml(link.label)}</button>`;
        })
        .join("");
      return `<p>${content}</p>`;
    })
    .join("");
}

function renderBrowserPrompt(clues: Clue[], revealClues: boolean) {
  const clue = revealClues ? clues.find((item) => item.area === "browserPrompt") : undefined;
  return `<figure class="embedded-sign-in ${clue ? "is-clue" : ""}" aria-labelledby="embedded-sign-in-caption">
    <div class="mock-browser-window" aria-hidden="true">
      <div class="mock-browser-bar"><span class="mock-window-controls"><i></i><i></i><i></i></span><span class="mock-address">northstar.example</span><span class="mock-window-menu">•••</span></div>
      <div class="mock-sign-in"><span class="mock-workspace-mark">N</span><p>Northstar Workspace</p><strong>Your session has ended</strong><span>Sign in again to continue to this file.</span><span class="mock-sign-in-action">Continue with Northstar</span></div>
    </div>
    <figcaption id="embedded-sign-in-caption">${clue ? `<span class="clue-note">${escapeHtml(clue.note)}</span>` : "A sign-in prompt appears over the shared file."}</figcaption>
  </figure>`;
}

function renderInbox(context: GameContext) {
  return levels
    .map((level, index) => {
      const answered = context.answers[index];
      const isCurrent = context.levelIndex === index;
      const isUpcoming = index > context.levelIndex && !answered;
      const mark = answered
        ? answered.correct
          ? `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10 3.2 3.2L15.5 6" /></svg>`
          : `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8" /></svg>`
        : isCurrent
          ? `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 6.5 10 11l6.5-4.5M4 5h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" /></svg>`
          : `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M4 10h12M4 14h8" /></svg>`;

      return `<li class="inbox-row ${isCurrent ? "is-current" : ""} ${answered ? "is-answered" : ""} ${answered ? (answered.correct ? "is-answer-correct" : "is-answer-incorrect") : ""} ${isUpcoming ? "is-upcoming" : ""}" ${isCurrent ? 'aria-current="step"' : ""}>
        <span class="inbox-mark" ${answered ? `role="img" aria-label="${answered.correct ? "Correct answer" : "Incorrect answer"}"` : 'aria-hidden="true"'}>${mark}</span>
        <span class="inbox-copy"><span class="inbox-sender">${escapeHtml(level.sender)}</span><span class="inbox-subject">${escapeHtml(level.subject)}</span></span>
      </li>`;
    })
    .join("");
}

function shell(content: string, context: GameContext, shellClass = "", gameHeader = "") {
  return `<div class="app-shell ${shellClass}">
    <header class="topbar">
      <a class="wordmark" href="#home" aria-label="Phishing Detective home"><span class="brand-symbol" aria-hidden="true">✓</span><span>Phishing Detective</span></a>
      ${gameHeader}
      <div class="topbar-right">${context.playerName ? `<span class="player-chip"><span class="avatar">${escapeHtml(context.playerName.slice(0, 1).toUpperCase())}</span>${escapeHtml(context.playerName)}</span>` : ""}</div>
    </header>
    ${content}
  </div>`;
}

function renderWelcome(context: GameContext) {
  return renderPlaying(context, "welcome");
}

function renderPlaying(context: GameContext, state: string) {
  const level = levels[context.levelIndex];
  const isFeedback = state === "feedback";
  const isWelcome = state === "welcome";
  const answer = context.answers[context.levelIndex];
  const correct = answer?.correct ?? false;
  const clues = cluesFor(level);
  const progress = isFeedback ? context.levelIndex + 1 : context.levelIndex;
  const percent = Math.round((progress / levels.length) * 100);
  const gameHeader = `<div class="game-topbar">
    <div class="game-topbar-status">
      <div class="game-topbar-level"><span class="round-count"><strong>${String(context.levelIndex + 1).padStart(2, "0")}</strong><span>of ${levels.length}</span></span></div>
      <div class="progress-track" role="progressbar" aria-label="Game progress" aria-valuemin="0" aria-valuemax="${levels.length}" aria-valuenow="${progress}"><span style="width:${percent}%"></span></div>
    </div>
  </div>`;
  const answerBlock = isFeedback
    ? `<section class="feedback-panel ${correct ? "feedback-correct" : "feedback-incorrect"}" aria-live="polite" aria-labelledby="feedback-title" aria-describedby="feedback-summary">
        <div class="feedback-heading"><span class="feedback-symbol" aria-hidden="true">${correct ? "✓" : "!"}</span><div><h2 id="feedback-title">${correct ? "Correct." : "Not quite."}</h2><p id="feedback-summary">${level.isPhishing ? (correct ? "This message is phishing." : "This message is phishing. The clues are highlighted above.") : correct ? "This message is legitimate." : "This message is legitimate."}</p></div></div>
        ${level.isPhishing || !correct ? `<p class="feedback-explanation">${escapeHtml(level.explanation)}</p>` : ""}
        <div class="feedback-countdown"><p>${context.levelIndex === levels.length - 1 ? "Exercise complete" : "Next message"} in 5 seconds</p><progress class="feedback-progress" max="${FEEDBACK_DURATION}" value="0" aria-label="Time until ${context.levelIndex === levels.length - 1 ? "exercise completion" : "the next message"}"></progress></div>
        <button class="button button-primary next-button" type="button" data-action="continue">${context.levelIndex === levels.length - 1 ? "Finish now" : "Continue now"} <kbd class="decision-shortcut" data-shortcut="continue"></kbd><span aria-hidden="true">→</span></button>
      </section>`
    : `<section class="decision-panel" aria-label="Classify this message"><p>What would you do with this message?</p><div class="decision-actions"><button class="button button-danger" type="button" data-action="guess-phishing">FAKE <kbd class="decision-shortcut" data-shortcut="phishing"></kbd></button><button class="button button-quiet" type="button" data-action="guess-legitimate">LEGITIMATE <kbd class="decision-shortcut" data-shortcut="legitimate"></kbd></button></div></section>`;
  const welcomeDialog = isWelcome
    ? `<dialog class="welcome-dialog" aria-labelledby="welcome-title" aria-describedby="welcome-description">
        <div class="welcome-dialog-inner">
          <div class="welcome-hero">
            <div class="welcome-copy">
              <h1 id="welcome-title">Not every message<br>is what it seems.</h1>
              <p class="welcome-description" id="welcome-description">Some belong in your inbox. Others don't.</p>
            </div>
            <svg class="welcome-art" viewBox="0 0 220 190" aria-hidden="true">
              <circle cx="112" cy="94" r="85" fill="#dcebdc" />
              <path d="M41 43h101a10 10 0 0 1 10 10v83a10 10 0 0 1-10 10H41a10 10 0 0 1-10-10V53a10 10 0 0 1 10-10Z" fill="#fff" stroke="#b8cdbb" stroke-width="2" />
              <path d="M48 61h49M48 71h73" stroke="#d7e1d8" stroke-linecap="round" stroke-width="4" />
              <path d="M41 86h101a10 10 0 0 1 10 10v39a10 10 0 0 1-10 10H41a10 10 0 0 1-10-10V96a10 10 0 0 1 10-10Z" fill="#f2f7f2" stroke="#b8cdbb" stroke-width="2" />
              <path d="m33 94 58 42 58-42" fill="none" stroke="#84a88c" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" />
              <path d="m145 141 24 24" stroke="#315d40" stroke-linecap="round" stroke-width="12" />
              <circle cx="127" cy="123" r="29" fill="#fbfdf8" stroke="#315d40" stroke-width="8" />
              <circle cx="127" cy="123" r="19" fill="#e9f2e7" />
              <path d="m120 123 5 5 10-12" fill="none" stroke="#427b50" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5" />
              <circle cx="177" cy="48" r="8" fill="#c8795e" />
              <path d="M177 44v5m0 3h.01" stroke="#fff" stroke-linecap="round" stroke-width="2" />
            </svg>
          </div>
          <form class="login-form" data-form="start">
            <label for="event-login">What should we call you?</label>
            <div class="login-row"><input id="event-login" name="playerName" type="text" autocomplete="name" maxlength="36" value="${escapeHtml(suggestedPlayerName)}" required autofocus><button class="button button-primary" type="submit">Open the inbox <span aria-hidden="true">→</span></button></div>
          </form>
        </div>
      </dialog>`
    : "";

  return shell(
    `<main class="game-page">
    <div class="mail-workspace">
      <aside class="inbox-pane"><div class="pane-heading"><div><h2>Inbox</h2><p>${levels.length} messages in this exercise</p></div></div><ol class="inbox-list">${renderInbox(context)}</ol></aside>
      <article class="message-pane" aria-labelledby="message-subject">
        <div class="message-toolbar"><span><span class="toolbar-dot"></span> Message ${String(context.levelIndex + 1).padStart(2, "0")}</span><span class="toolbar-date">${escapeHtml(level.receivedAt)}</span></div>
        <header class="message-header"><h2 id="message-subject">${renderHighlightedText(level.subject, isFeedback ? clues : [], "subject")}</h2><div class="sender-row"><span class="sender-avatar" aria-hidden="true">${escapeHtml(level.sender.slice(0, 1).toUpperCase())}</span><div class="sender-details"><strong>${escapeHtml(level.sender)}</strong><span class="sender-address">${renderHighlightedText(level.senderEmail, isFeedback ? clues : [], "sender")}</span></div><span class="recipient"><span>to me</span><span aria-hidden="true">⌄</span></span></div></header>
        <div class="message-body">${renderBody(level, context.playerName, clues, isFeedback)}${"browserPrompt" in level ? renderBrowserPrompt(clues, isFeedback) : ""}<p class="message-signoff">${escapeHtml(level.signature)}</p></div>
        ${answerBlock}
      </article>
    </div>
    ${welcomeDialog}
  </main>`,
    context,
    "app-shell-game",
    gameHeader,
  );
}

function renderResults(context: GameContext) {
  const score = context.answers.filter((answer) => answer.correct).length;
  const percentage = Math.round((score / levels.length) * 100);
  const message =
    percentage === 100
      ? "Sharp instincts. You checked the details before trusting the message."
      : percentage >= 67
        ? "A strong read. Keep checking the sender and destination, even when a message feels familiar."
        : "Every round is practice. Slow down, inspect the sender, and preview where links lead.";

  return shell(
    `<main class="results-page">
    <div class="results-intro"><p class="eyebrow">Exercise complete</p><h1>Nice work, ${escapeHtml(context.playerName)}.</h1><p>${message}</p></div>
    <section class="score-sheet" aria-label="Your results"><div class="score-main"><span class="score-number">${score}<span>/${levels.length}</span></span><span class="score-caption">messages read correctly</span><div class="score-rule"><span style="width:${percentage}%"></span></div><span class="score-percent">${percentage}% accuracy</span></div><div class="score-detail"><span class="detail-mark detail-alert" aria-hidden="true">⚑</span><span><strong>${context.answers.filter((answer, index) => answer.correct && levels[index].isPhishing).length}</strong><small>phishing messages spotted</small></span><span class="detail-divider"></span><span class="detail-mark detail-safe" aria-hidden="true">✓</span><span><strong>${context.answers.filter((answer, index) => answer.correct && !levels[index].isPhishing).length}</strong><small>legitimate messages trusted</small></span></div></section>
    <section class="review-list"><h2>Your inbox, reviewed</h2><ol>${levels.map((level, index) => `<li><span class="review-result ${context.answers[index].correct ? "review-right" : "review-missed"}" aria-label="${context.answers[index].correct ? "Correct" : "Incorrect"}">${context.answers[index].correct ? "✓" : "!"}</span><span class="review-message"><strong>${escapeHtml(level.subject)}</strong><small>${escapeHtml(level.takeawayTitle)}</small></span><span class="review-classification">${level.isPhishing ? "Phishing" : "Legitimate"}</span></li>`).join("")}</ol></section>
    <div class="results-actions"><p>Remember: pause, inspect, verify.</p><button class="button button-primary" type="button" data-action="restart">Play again <span aria-hidden="true">↻</span></button></div>
  </main>`,
    context,
  );
}

function render(state: string, context: GameContext) {
  if (state === "welcome") app.innerHTML = renderWelcome(context);
  else if (state === "results") app.innerHTML = renderResults(context);
  else app.innerHTML = renderPlaying(context, state);

  const welcomeDialog = app.querySelector<HTMLDialogElement>(".welcome-dialog");
  if (welcomeDialog && !welcomeDialog.open) {
    welcomeDialog.showModal();
    welcomeDialog.addEventListener("cancel", (event) => event.preventDefault());
  }

  const focusTarget = app.querySelector<HTMLElement>(
    state === "welcome"
      ? "#event-login"
      : state === "playing"
        ? ".decision-actions button"
        : state === "feedback"
          ? ".next-button"
          : ".results-actions button",
  );
  focusTarget?.focus();
}

actor.subscribe((snapshot) => {
  if (feedbackProgressInterval !== undefined) window.clearInterval(feedbackProgressInterval);
  const state = String(snapshot.value);
  render(state, snapshot.context);
  updateHotkeys(state as "welcome" | "playing" | "feedback" | "results");

  if (state === "feedback") {
    const progress = app.querySelector<HTMLProgressElement>(".feedback-progress");
    if (!progress) return;
    const remaining = Math.max(
      0,
      (snapshot.context.feedbackDeadline ?? Date.now() + FEEDBACK_DURATION) - Date.now(),
    );
    const startedAt = performance.now() - (FEEDBACK_DURATION - remaining);
    const refreshRate = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1000 : 100;
    feedbackProgressInterval = window.setInterval(() => {
      progress.value = Math.min(FEEDBACK_DURATION, performance.now() - startedAt);
    }, refreshRate);
  }
});

app.addEventListener("submit", (event) => {
  const form = (event.target as HTMLElement).closest<HTMLFormElement>('[data-form="start"]');
  if (!form) return;
  event.preventDefault();
  const formData = new FormData(form);
  const playerNameValue = formData.get("playerName");
  const playerName = typeof playerNameValue === "string" ? playerNameValue.trim() : "";
  if (playerName) actor.send({ type: "START", playerName });
});

app.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-action]");
  if (!button) return;

  if (button.dataset.action === "guess-phishing") {
    playChoiceSound(true);
    actor.send({ type: "GUESS", isPhishing: true });
  }
  if (button.dataset.action === "guess-legitimate") {
    playChoiceSound(false);
    actor.send({ type: "GUESS", isPhishing: false });
  }
  if (button.dataset.action === "continue") actor.send({ type: "CONTINUE" });
  if (button.dataset.action === "restart") actor.send({ type: "RESTART" });
});

render(String(actor.getSnapshot().value), actor.getSnapshot().context);
updateHotkeys(String(actor.getSnapshot().value) as "welcome" | "playing" | "feedback" | "results");
