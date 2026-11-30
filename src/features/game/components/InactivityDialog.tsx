import { useCallback, useState } from "react";

type InactivityDialogProps = { deadline: number; onKeepPlaying: () => void; onReset: () => void };

export default function InactivityDialog({
  deadline,
  onKeepPlaying,
  onReset,
}: InactivityDialogProps) {
  const [seconds, setSeconds] = useState(function remaining() {
    return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  });
  const openDialog = useCallback(
    function openDialog(dialog: HTMLDialogElement | null) {
      if (!dialog) return;
      dialog.querySelector<HTMLButtonElement>(".button-primary")?.setAttribute("autofocus", "");
      dialog.showModal();
      const interval = setInterval(function updateCountdown() {
        setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      }, 1000);
      return function cleanup() {
        clearInterval(interval);
        dialog.close();
      };
    },
    [deadline],
  );
  function closeDialog() {
    onKeepPlaying();
  }
  return (
    <dialog
      className="inactivity-dialog"
      ref={openDialog}
      aria-labelledby="idle-title"
      aria-describedby="idle-description"
      onCancel={closeDialog}
    >
      <h1 id="idle-title">Still playing?</h1>
      <p id="idle-description">Your game will start over in {seconds} seconds.</p>
      <div className="idle-actions">
        <button type="button" className="button button-read" onClick={onReset}>
          Start over
        </button>
        <button type="button" className="button button-primary" onClick={onKeepPlaying}>
          Keep playing
        </button>
      </div>
    </dialog>
  );
}
