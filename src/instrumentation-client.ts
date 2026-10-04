import { clientLogger } from '@/lib/logging/ClientLogger';

// Browser noise that is not an application error (layout observers settling, extensions).
const BENIGN_ERROR_PATTERNS = [/ResizeObserver loop/i];

// Browser-side error capture: anything uncaught is shipped to the server log files.
try {
  window.addEventListener('error', (event) => {
    if (BENIGN_ERROR_PATTERNS.some((pattern) => pattern.test(event.message))) return;
    clientLogger.error(event.message || 'Uncaught error', event.error, { source: event.filename, line: event.lineno, column: event.colno });
  });
  window.addEventListener('unhandledrejection', (event) => {
    clientLogger.error('Unhandled promise rejection', event.reason);
  });
  // Deliver anything still queued before the tab goes away.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') clientLogger.flush();
  });
} catch {
  // Instrumentation must never stop the app from starting.
}
