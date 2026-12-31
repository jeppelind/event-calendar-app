export const patterns = ['rings', 'rays', 'waves', 'dots'] as const;
export type Pattern = (typeof patterns)[number];

/** The same event always gets the same pattern, wherever it is in a list (spec 7). */
export const patternOf = (id: string): Pattern => {
  let sum = 0;
  for (const character of id) sum = (sum * 31 + (character.codePointAt(0) ?? 0)) % 1_000_003;
  return patterns[sum % patterns.length];
};
