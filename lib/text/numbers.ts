const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** "three". Numbers above ten stay as figures. */
export const numberWord = (value: number) => WORDS[value] ?? String(value);
/** For the start of a sentence: "Three". */
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "1 lesson", "3 lessons" */
export const count = (value: number, one: string) => `${value} ${one}${value === 1 ? "" : "s"}`;
/** "A", "A and B", "A, B and C" */
export const listed = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
