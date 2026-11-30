export function focusElement(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
}

export function revealCurrentMessage(element: HTMLLIElement | null) {
  element?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}
