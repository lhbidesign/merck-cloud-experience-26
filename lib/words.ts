export const WORD_OPTIONS = [
  'Trust',
  'Representation',
  'Research',
  'Access',
  'Informed',
  'Legacy',
] as const;


export const INITIAL_WORD_WEIGHTS: Record<string, number> = Object.fromEntries(
  WORD_OPTIONS.map((word) => [word, 0])
);

export type WordOption = (typeof WORD_OPTIONS)[number];

export function isWordOption(value: unknown): value is WordOption {
  return (
    typeof value === 'string' &&
    (WORD_OPTIONS as readonly string[]).includes(value)
  );
}