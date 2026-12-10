import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  lang?: 'de' | 'en';
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ lang = 'de' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-cyan-950/90 border border-cyan-400/50 px-3.5 py-2 text-xs font-mono font-medium text-cyan-200 shadow-[0_0_20px_rgba(0,240,255,0.3)] backdrop-blur-md animate-in fade-in duration-300">
      <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
      <span>
        {lang === 'en' 
          ? 'Offline Mode — Cached demoscene assets active' 
          : 'Offline-Modus — Gecachte Demoscene-Assets aktiv'}
      </span>
    </div>
  );
};
