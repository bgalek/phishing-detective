import { useState, type KeyboardEvent, type FocusEvent } from "react";

type DecisionPanelProps = { onGuess: (isPhishing: boolean) => void };

export default function DecisionPanel({ onGuess }: DecisionPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const nativeFocusGroup = "focusGroup" in HTMLElement.prototype;

  function choosePhishing() {
    onGuess(true);
  }
  function chooseLegitimate() {
    onGuess(false);
  }
  function rememberFocus(event: FocusEvent<HTMLDivElement>) {
    if (nativeFocusGroup) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    if (event.target instanceof HTMLButtonElement) setActiveIndex(buttons.indexOf(event.target));
  }
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (nativeFocusGroup) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = (index + (rtl ? -1 : 1) + buttons.length) % buttons.length;
        break;
      case "ArrowLeft":
        next = (index + (rtl ? 1 : -1) + buttons.length) % buttons.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = buttons.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    buttons[next]?.focus();
  }

  return (
    <section className="decision-panel">
      <p id="decision-question">Phishing or legitimate?</p>
      <div
        className="decision-button-group"
        role="toolbar"
        aria-label="Classify this message"
        aria-controls="message-content"
        {...{ focusgroup: "toolbar wrap" }}
        onKeyDown={moveFocus}
        onFocus={rememberFocus}
      >
        <button
          className="button button-danger"
          type="button"
          onClick={choosePhishing}
          aria-keyshortcuts="K"
          tabIndex={nativeFocusGroup ? undefined : activeIndex === 0 ? 0 : -1}
        >
          Phishing <kbd>K</kbd>
        </button>
        <button
          className="button button-quiet"
          type="button"
          onClick={chooseLegitimate}
          aria-keyshortcuts="L"
          tabIndex={nativeFocusGroup ? undefined : activeIndex === 1 ? 0 : -1}
        >
          Legitimate <kbd>L</kbd>
        </button>
      </div>
    </section>
  );
}
