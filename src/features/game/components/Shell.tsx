import BrandMark from "./BrandMark";
import type { MouseEvent, ReactNode } from "react";

type ShellProps = {
  isResults: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRestart: () => void;
  children: ReactNode;
};

export default function Shell({
  isResults,
  soundEnabled,
  onToggleSound,
  onRestart,
  children,
}: ShellProps) {
  function handleLogoClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (isResults) onRestart();
  }

  return (
    <div className={`app-shell ${isResults ? "app-shell-results" : "app-shell-game"}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <a
            className="wordmark"
            href="/"
            onClick={handleLogoClick}
            aria-label={isResults ? "Phishing Detective — play again" : "Phishing Detective home"}
          >
            <span className="brand-symbol" aria-hidden="true">
              <BrandMark />
            </span>
            <span>Phishing Detective</span>
          </a>
          <div className="topbar-right">
            <button
              className="sound-toggle"
              type="button"
              aria-label="Sound effects"
              aria-pressed={soundEnabled}
              onClick={onToggleSound}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                {soundEnabled ? (
                  <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
                ) : (
                  <path d="m16 9 6 6m0-6-6 6" />
                )}
              </svg>
              <span className="sound-label">Sound {soundEnabled ? "on" : "off"}</span>
            </button>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        made with{" "}
        <span className="footer-heart" role="img" aria-label="love">
          ♥
        </span>{" "}
        by <a href="https://ananasy.it/">ananasy.it</a>
      </footer>
    </div>
  );
}
