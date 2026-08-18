export const WORD_OPTIONS = [
  'Trust',
  'Representation',
  'Access',
  'Confidence',
  'Legacy',
] as const;

export type WordOption = (typeof WORD_OPTIONS)[number];

export function isWordOption(value: unknown): value is WordOption {
  return (
    typeof value === 'string' &&
    (WORD_OPTIONS as readonly string[]).includes(value)
  );
}