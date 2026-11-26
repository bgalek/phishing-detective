import {
  HotkeysProvider,
  formatForDisplay,
  useAppHotkeyList,
  useAppHotkeys,
  useCustomHotkeys,
  useHotkey,
  useHotkeyRecorder,
} from "@tanstack/react-hotkeys";
import type { CustomHotkeys, Hotkey } from "@tanstack/react-hotkeys";
import { createElement, Fragment, useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { appHotkeys } from "./app-hotkeys";

type GameState = "welcome" | "playing" | "feedback" | "results";

type GameHotkeyActions = {
  onGuess: (isPhishing: boolean) => void;
  onContinue: () => void;
  onRestart: () => void;
};

type HotkeysProps = GameHotkeyActions & { state: GameState };

const STORAGE_KEY = "phishing-detective-hotkeys";

function readSavedHotkeys(): CustomHotkeys<typeof appHotkeys> {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CustomHotkeys<typeof appHotkeys>) : {};
  } catch {
    return {};
  }
}

function saveHotkeys(hotkeys: CustomHotkeys<typeof appHotkeys>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(hotkeys));
  } catch {
    return;
  }
}

function WelcomeHotkeys() {
  return null;
}

function HotkeyDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const list = useAppHotkeyList();
  const { setCustomHotkey, resetCustomHotkey, resetCustomHotkeys } = useCustomHotkeys();
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [recordError, setRecordError] = useState("");
  const recordingIdRef = useRef<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  useHotkey("Escape", onClose, { preventDefault: true });
  useHotkey(appHotkeys["help.shortcuts"], onClose, { preventDefault: true });

  const recorder = useHotkeyRecorder({
    maxSteps: 1,
    recordBy: "key",
    detectConflicts: true,
    onReject: ({ message }) => setRecordError(message ?? "That shortcut could not be recorded."),
    onRecord: (hotkey: Hotkey, context) => {
      const id = recordingIdRef.current;
      if (!id) return;
      const conflicts = setCustomHotkey(id as keyof typeof appHotkeys, hotkey, context);
      if (conflicts.length > 0) {
        setRecordError("That shortcut is already assigned to another action.");
        return;
      }
      setRecordError("");
      recordingIdRef.current = null;
      setRecordingId(null);
    },
  });

  function startRecording(id: string) {
    recordingIdRef.current = id;
    setRecordingId(id);
    setRecordError("");
    recorder.startRecording();
  }

  function cancelRecording() {
    recorder.cancelRecording();
    recordingIdRef.current = null;
    setRecordingId(null);
  }

  return createElement(
    "dialog",
    {
      className: "hotkey-dialog",
      ref: dialogRef,
      "aria-labelledby": "hotkey-dialog-title",
      onCancel: (event: Event) => {
        event.preventDefault();
        onClose();
      },
      onClick: (event: MouseEvent) => {
        if (event.target === event.currentTarget) onClose();
      },
    },
    createElement(
      "div",
      { className: "hotkey-dialog-header" },
      createElement(
        "div",
        null,
        createElement("p", { className: "hotkey-dialog-eyebrow" }, "QUICK CONTROLS"),
        createElement("h2", { id: "hotkey-dialog-title" }, "Keyboard shortcuts"),
      ),
      createElement(
        "button",
        {
          className: "hotkey-close",
          type: "button",
          onClick: onClose,
          "aria-label": "Close shortcuts",
        },
        "×",
      ),
    ),
    createElement(
      "p",
      { className: "hotkey-dialog-copy" },
      "Use these shortcuts to move through the inbox, or record your own.",
    ),
    createElement(
      "ul",
      { className: "hotkey-list" },
      ...list.map(({ appHotkey, isCustom }) => {
        const hotkey = appHotkey.hotkey;
        const label = hotkey ? formatForDisplay(hotkey) : "Unassigned";
        const isRecording = recordingId === appHotkey.id && recorder.isRecording;
        return createElement(
          "li",
          { key: appHotkey.id, className: "hotkey-list-item" },
          createElement(
            "div",
            { className: "hotkey-action" },
            createElement("span", null, appHotkey.meta?.name ?? appHotkey.id),
            createElement("kbd", null, isRecording ? "Press a shortcut…" : label),
          ),
          createElement(
            "div",
            { className: "hotkey-controls" },
            createElement(
              "button",
              {
                type: "button",
                className: "hotkey-small-button",
                onClick: () => (isRecording ? cancelRecording() : startRecording(appHotkey.id)),
              },
              isRecording ? "Cancel" : "Change",
            ),
            isCustom
              ? createElement(
                  "button",
                  {
                    type: "button",
                    className: "hotkey-reset-button",
                    onClick: () => resetCustomHotkey(appHotkey.id as keyof typeof appHotkeys),
                  },
                  "Reset",
                )
              : null,
          ),
        );
      }),
    ),
    recordError
      ? createElement("p", { className: "hotkey-error", role: "alert" }, recordError)
      : null,
    createElement(
      "div",
      { className: "hotkey-dialog-footer" },
      createElement(
        "button",
        { type: "button", className: "hotkey-reset-all", onClick: resetCustomHotkeys },
        "Reset all",
      ),
    ),
  );
}

function HotkeysApp(props: HotkeysProps) {
  const hotkeys = useAppHotkeys();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const phishingShortcut = formatForDisplay(hotkeys["game.mark-phishing"].hotkey!);
  const legitimateShortcut = formatForDisplay(hotkeys["game.mark-legitimate"].hotkey!);
  const continueShortcut = formatForDisplay(hotkeys["game.continue"].hotkey!);

  useHotkey(hotkeys["game.mark-phishing"], () => props.onGuess(true), {
    enabled: props.state === "playing",
  });
  useHotkey(hotkeys["game.mark-legitimate"], () => props.onGuess(false), {
    enabled: props.state === "playing",
  });
  useHotkey(hotkeys["game.continue"], props.onContinue, { enabled: props.state === "feedback" });
  useHotkey(hotkeys["game.restart"], props.onRestart, { enabled: props.state === "results" });
  useHotkey(hotkeys["help.shortcuts"], () => setIsHelpOpen(true), {
    enabled: props.state !== "welcome",
  });

  useEffect(() => {
    const shortcuts = [
      ["phishing", phishingShortcut],
      ["legitimate", legitimateShortcut],
      ["continue", continueShortcut],
    ] as const;

    for (const [action, shortcut] of shortcuts) {
      const hint = document.querySelector<HTMLElement>(
        `.decision-shortcut[data-shortcut="${action}"]`,
      );
      if (hint) hint.textContent = shortcut;
    }
  }, [continueShortcut, legitimateShortcut, phishingShortcut, props.state]);

  return createElement(
    Fragment,
    null,
    props.state === "welcome"
      ? createElement(HotkeysProvider, {
          scope: "welcome-dialog",
          exclusive: true,
          children: createElement(WelcomeHotkeys),
        })
      : null,
    isHelpOpen
      ? createElement(HotkeysProvider, {
          scope: "keyboard-shortcuts",
          exclusive: true,
          children: createElement(HotkeyDialog, { onClose: () => setIsHelpOpen(false) }),
        })
      : null,
  );
}

function HotkeysRoot(props: HotkeysProps) {
  const [savedHotkeys] = useState(readSavedHotkeys);
  return createElement(HotkeysProvider, {
    appHotkeys,
    customHotkeys: savedHotkeys,
    onCustomHotkeysChange: saveHotkeys,
    children: createElement(HotkeysApp, props),
  });
}

export function mountGameHotkeys(actions: GameHotkeyActions) {
  const container = document.querySelector<HTMLDivElement>("#hotkeys-root");
  if (!container) throw new Error("Missing #hotkeys-root host element");
  const root: Root = createRoot(container);

  return (state: GameState) => {
    root.render(createElement(HotkeysRoot, { ...actions, state }));
  };
}
