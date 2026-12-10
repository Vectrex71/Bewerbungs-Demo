import { useEffect, useRef, useCallback } from 'react';

// Microscopic 1-frame silent video data URI fallback for older WebKit / mobile browsers without native Wake Lock
const TINY_SILENT_VIDEO_URI =
  'data:video/mp4;base64,AAAAHGZ0eXBtcDQyAAAAAG1wNDJpc29tYXZjMQAAADpmcmVlAAAABG1kYXQAAAAAMW1vb3YAAABsbXZoZAAAAAB221qhdttaoQAAAPoAAAH0AAEAAAEAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAJbW9vdgAAAAB0cmFrAAAAXHRraGQAAAAFdttaoXbbWqEAAAABAAAAAAA=';

/**
 * Keeps mobile/tablet screens awake while the user watches the demoscene.
 * Combines standard Screen Wake Lock API (iOS 16.4+, Chrome, Edge, Android)
 * with an invisible silent video playback fallback for legacy mobile browsers.
 */
export function useScreenWakeLock(isActive: boolean) {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const fallbackVideoRef = useRef<HTMLVideoElement | null>(null);

  const requestWakeLock = useCallback(async () => {
    // 1. Modern W3C Standard Screen Wake Lock API
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && navigator.wakeLock) {
      try {
        if (!wakeLockRef.current || wakeLockRef.current.released) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
          wakeLockRef.current.addEventListener('release', () => {
            wakeLockRef.current = null;
          });
        }
        return;
      } catch (err) {
        console.warn('[ScreenWakeLock] Native request failed, trying fallback:', err);
      }
    }

    // 2. Video fallback for older WebKit / iOS Safari without Screen Wake Lock API
    if (!fallbackVideoRef.current && typeof document !== 'undefined') {
      try {
        const video = document.createElement('video');
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.setAttribute('loop', '');
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
        video.style.position = 'absolute';
        video.style.opacity = '0.001';
        video.style.pointerEvents = 'none';
        video.style.width = '1px';
        video.style.height = '1px';
        video.style.left = '-100px';
        video.style.top = '-100px';
        video.src = TINY_SILENT_VIDEO_URI;
        document.body.appendChild(video);
        fallbackVideoRef.current = video;
        video.play().catch(() => {});
      } catch (err) {
        console.warn('[ScreenWakeLock] Video fallback failed:', err);
      }
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    if (wakeLockRef.current) {
      try {
        wakeLockRef.current.release();
      } catch (_) {}
      wakeLockRef.current = null;
    }

    if (fallbackVideoRef.current) {
      try {
        fallbackVideoRef.current.pause();
        fallbackVideoRef.current.src = '';
        if (fallbackVideoRef.current.parentNode) {
          fallbackVideoRef.current.parentNode.removeChild(fallbackVideoRef.current);
        }
      } catch (_) {}
      fallbackVideoRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      requestWakeLock();

      // When tab becomes active / visible again, re-acquire lock if demo is still running
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible' && isActive) {
          requestWakeLock();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        releaseWakeLock();
      };
    } else {
      releaseWakeLock();
    }
  }, [isActive, requestWakeLock, releaseWakeLock]);
}
