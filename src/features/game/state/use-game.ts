import { useEffect, useState } from "react";
import { useActorRef, useSelector } from "@xstate/react";
import { gameMachine, type GameEvent } from "./game-machine";
import { getBrowserStorage, persistGame, readSavedSnapshot } from "./game-persistence";

export function useGame() {
  const [storage] = useState(getBrowserStorage);
  const [savedSnapshot] = useState(function loadGame() {
    return readSavedSnapshot(storage);
  });
  const actor = useActorRef(gameMachine, { snapshot: savedSnapshot });
  const snapshot = useSelector(actor, function selectSnapshot(current) {
    return current;
  });

  // Synchronize the actor with browser storage; React cleans up both on unmount.
  useEffect(
    function synchronizeSavedGame() {
      return persistGame(actor, storage);
    },
    [actor, storage],
  );

  function send(event: GameEvent) {
    actor.send(event);
  }

  return { snapshot, send };
}
