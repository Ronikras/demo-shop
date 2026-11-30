const MINUS = '−';

export function formatCents(cents: number): string {
  const sign = cents < 0 ? MINUS : '';
  const abs = Math.abs(cents);
  const euros = Math.floor(abs / 100);
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}${euros}.${rest} €`;
}

export function percentOf(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}
