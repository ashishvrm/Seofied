import { clientLogger } from '@/lib/logging/ClientLogger';

// Browser-side error capture: anything uncaught is shipped to the server log files.
try {
  window.addEventListener('error', (event) => {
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
