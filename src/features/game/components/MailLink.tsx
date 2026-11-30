import { useEffect, useId, useRef, useState } from "react";
import type { Clue, Level } from "../data/levels";

type MailLinkProps = { level: Level; index: number; clues: Clue[]; className?: string };

// Explicit hover/focus handling also supports iPad Safari without interestfor polyfills.
export default function MailLink({ level, index, clues, className = "" }: MailLinkProps) {
  const [isInspected, setIsInspected] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef(false);
  const pinned = useRef(false);
  const destinationId = useId();
  const link = level.links[index];
  const clue = clues.find(function findLinkClue(item) {
    return item.area === "link" && item.index === index;
  });

  function cancelClose() {
    clearTimeout(closeTimer.current);
  }
  function show() {
    cancelClose();
    setIsInspected(true);
  }
  function dismiss() {
    cancelClose();
    pinned.current = false;
    setIsInspected(false);
  }
  function enter() {
    hovered.current = true;
    show();
  }
  function scheduleClose() {
    hovered.current = false;
    cancelClose();
    closeTimer.current = setTimeout(function closeIfInactive() {
      if (!pinned.current && !hovered.current && document.activeElement !== trigger.current)
        setIsInspected(false);
    }, 150);
  }
  function inspect() {
    pinned.current = true;
    show();
  }
  function positionTooltip(node: HTMLSpanElement | null) {
    tooltip.current = node;
    if (!node || !trigger.current) return;
    // Native top-layer rendering avoids clipping inside the scrolling email.
    node.showPopover?.();
    const rect = trigger.current.getBoundingClientRect();
    const size = node.getBoundingClientRect();
    node.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - size.width - 12))}px`;
    const top =
      rect.bottom + size.height + 8 <= innerHeight ? rect.bottom + 8 : rect.top - size.height - 8;
    node.style.top = `${Math.max(12, top)}px`;
  }

  useEffect(
    function synchronizeTooltip() {
      if (!isInspected) return;
      function escape(event: globalThis.KeyboardEvent) {
        if (event.key === "Escape") dismiss();
      }
      function outside(event: PointerEvent) {
        if (
          event.target instanceof Node &&
          !trigger.current?.contains(event.target) &&
          !tooltip.current?.contains(event.target)
        )
          dismiss();
      }
      function onScroll(event: Event) {
        if (event.target === tooltip.current) return;
        const rect = trigger.current?.getBoundingClientRect();
        if (rect && rect.bottom > 0 && rect.top < innerHeight) positionTooltip(tooltip.current);
        else dismiss();
      }
      document.addEventListener("keydown", escape);
      document.addEventListener("pointerdown", outside);
      document.addEventListener("scroll", onScroll, true);
      window.addEventListener("resize", dismiss);
      return function cleanup() {
        cancelClose();
        document.removeEventListener("keydown", escape);
        document.removeEventListener("pointerdown", outside);
        document.removeEventListener("scroll", onScroll, true);
        window.removeEventListener("resize", dismiss);
      };
    },
    [isInspected],
  );

  if (!link) return null;
  return (
    <span className="mail-link-container">
      <button
        ref={trigger}
        className={`mail-link ${className} ${clue ? "is-clue" : ""}`}
        type="button"
        data-destination={link.url}
        aria-expanded={isInspected}
        aria-controls={isInspected ? destinationId : undefined}
        aria-label={`Inspect ${link.label} destination`}
        onPointerEnter={enter}
        onPointerLeave={scheduleClose}
        onFocus={show}
        onBlur={scheduleClose}
        onClick={inspect}
      >
        {link.label}
      </button>
      {isInspected && (
        <span
          ref={positionTooltip}
          id={destinationId}
          role="tooltip"
          popover="manual"
          className="link-inspection"
          onPointerEnter={enter}
          onPointerLeave={scheduleClose}
        >
          <span>{link.url}</span>
          {clue && <span className="clue-note">{clue.note}</span>}
        </span>
      )}
    </span>
  );
}
