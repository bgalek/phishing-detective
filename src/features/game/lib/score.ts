import type { GameAnswer } from "../state/game-machine";

export function currentStreak(answers: GameAnswer[]) {
  let streak = 0;
  for (let index = answers.length - 1; index >= 0 && answers[index].correct; index--) streak++;
  return streak;
}
