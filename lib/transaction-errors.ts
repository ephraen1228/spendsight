import { toast } from 'sonner';

export function extractErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const e = error as { message?: string; details?: string; hint?: string };
    if (e.message) return e.message;
    if (e.details) return e.details;
  }
  if (error instanceof Error) return error.message;
  return String(error);
}

export function parsePeriodClosedError(error: unknown): string | null {
  const raw = extractErrorMessage(error);
  if (raw.startsWith('PERIOD_CLOSED:')) {
    const message = raw.slice('PERIOD_CLOSED:'.length).trim();
    return message || 'This period is closed. Reopen it to make changes.';
  }
  return null;
}

export function showTransactionError(
  error: unknown,
  onGoToPeriods?: () => void
): void {
  const periodMessage = parsePeriodClosedError(error);
  if (periodMessage) {
    toast.error(periodMessage, {
      action: onGoToPeriods
        ? { label: 'Go to Periods', onClick: onGoToPeriods }
        : undefined,
    });
    return;
  }
  toast.error('Something went wrong. Please try again.');
}
