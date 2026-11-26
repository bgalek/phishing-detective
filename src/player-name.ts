import { adjectives, nouns, uniqueUsernameGenerator } from "unique-username-generator";

export function generatePlayerName() {
  return uniqueUsernameGenerator({
    dictionaries: [adjectives, nouns],
    separator: "-",
    randomDigits: 0,
    length: 36,
    style: "titleCase",
  });
}
