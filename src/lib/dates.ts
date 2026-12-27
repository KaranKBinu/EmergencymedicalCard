import { format, isValid, parseISO } from 'date-fns';

export function formatBirthDate(value: string, pattern: string) {
  const date = parseISO(value);
  return isValid(date) ? format(date, pattern) : '---';
}
