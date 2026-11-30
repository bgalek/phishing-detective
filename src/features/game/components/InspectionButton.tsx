import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type InspectionButtonProps = {
  children: ReactNode;
  content: ReactNode;
  label: string;
  className?: string;
  destination?: string;
  onActivate?: () => void;
  revealContent?: boolean;
};

// Explicit hover/focus handling also supports iPad Safari without interestfor polyfills.
export default function InspectionButton({
  children,
  content,
  label,
  className = "",
  destination,
  onActivate,
  revealContent = false,
}: InspectionButtonProps) {
  const [isInspected, setIsInspected] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef(false);
  const pinned = useRef(false);
  const destinationId = useId();
  const isVisible = revealContent || isInspected;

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
      if (
        !pinned.current &&
        !hovered.current &&
        !trigger.current?.parentElement?.contains(document.activeElement)
      )
        setIsInspected(false);
    }, 150);
  }
  function inspect() {
    pinned.current = true;
    show();
  }
  function activate() {
    if (onActivate) {
      dismiss();
      onActivate();
    } else {
      inspect();
    }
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
      if (!isInspected || revealContent) return;
      function escape(event: globalThis.KeyboardEvent) {
        if (event.key === "Escape") dismiss();
      }
      function outside(event: PointerEvent) {
        if (
          event.target instanceof Node &&
          !trigger.current?.parentElement?.contains(event.target) &&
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
    [isInspected, revealContent],
  );

  return (
    <span className={`mail-link-container ${revealContent ? "is-revealed" : ""}`}>
      <button
        ref={trigger}
        className={className}
        type="button"
        data-destination={destination}
        aria-expanded={onActivate ? undefined : isVisible}
        aria-controls={!onActivate && isVisible ? destinationId : undefined}
        aria-describedby={onActivate && isVisible ? destinationId : undefined}
        aria-label={label}
        onPointerEnter={enter}
        onPointerLeave={scheduleClose}
        onFocus={show}
        onBlur={scheduleClose}
        onClick={activate}
      >
        {children}
      </button>
      {isVisible && (
        <span
          ref={revealContent ? undefined : positionTooltip}
          id={destinationId}
          role={revealContent ? undefined : "tooltip"}
          popover={revealContent ? undefined : "manual"}
          className={`link-inspection ${revealContent ? "link-inspection-revealed" : ""}`}
          onPointerEnter={enter}
          onPointerLeave={scheduleClose}
        >
          {content}
        </span>
      )}
    </span>
  );
}
