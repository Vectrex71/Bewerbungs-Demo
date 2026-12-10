import { useEffect } from 'react';

const MONITOR_ENDPOINT = 'https://syn-labs-monitor.ai.studio/api/hit';
const LIVE_HOSTNAME = 'hallo.syn-labs.app';
const SESSION_FLAG_KEY = 'syn_monitor_hit_hallo';

/**
 * Passive, fire-and-forget visitor beacon for the Syn-Labs Monitor.
 * Only fires once per browser session on the live production domain.
 */
export function useTelemetryBeacon(): void {
  useEffect(() => {
    try {
      if (typeof window === 'undefined' || window.location.hostname !== LIVE_HOSTNAME) {
        return;
      }

      try {
        if (window.sessionStorage.getItem(SESSION_FLAG_KEY)) {
          return;
        }
        window.sessionStorage.setItem(SESSION_FLAG_KEY, '1');
      } catch {
        // Ignore storage restrictions (e.g. strict privacy modes)
      }

      const payload = JSON.stringify({ id: 'hallo', event: 'hit' });

      let sent = false;
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        sent = navigator.sendBeacon(
          MONITOR_ENDPOINT,
          new Blob([payload], { type: 'text/plain' })
        );
      }

      if (!sent && typeof fetch === 'function') {
        fetch(MONITOR_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Silently ignore all telemetry errors so the app is never blocked
    }
  }, []);
}
