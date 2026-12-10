import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang?: 'de' | 'en';
  variant?: 'banner' | 'card' | 'pill';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang = 'de', variant = 'card' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showGeneralGuide, setShowGeneralGuide] = useState(false);

  // If running in standalone PWA window, suppress install prompt
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowGeneralGuide(true);
    }
  };

  return (
    <>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          title={lang === 'en' ? 'Install as App (PWA)' : 'Als App installieren (PWA)'}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 hover:border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.3)] transition-all duration-200 cursor-pointer active:scale-95"
        >
          <svg className="w-3 h-3 text-cyan-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>{lang === 'en' ? 'INSTALL PWA' : 'APP INSTALLIEREN'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          title={lang === 'en' ? 'Install application as Progressive Web App' : 'Als Progressive Web App auf Gerät installieren'}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl font-mono text-[11px] font-bold tracking-wider uppercase text-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/30 hover:border-cyan-400/70 shadow-[0_0_16px_rgba(0,240,255,0.25)] hover:shadow-[0_0_24px_rgba(0,240,255,0.45)] transition-all duration-200 cursor-pointer group active:scale-[0.98]"
        >
          <svg className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>{lang === 'en' ? 'INSTALL AS APP (PWA)' : 'ALS APP INSTALLIEREN (PWA)'}</span>
        </button>
      )}

      {/* iOS Safari Guided Installation Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div 
            className="w-full max-w-sm rounded-2xl p-5 border border-cyan-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.9)] text-white font-mono"
            style={{
              backgroundColor: 'rgba(10, 16, 28, 0.95)',
              backdropFilter: 'blur(30px)',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xl">📲</span>
                <h3 className="text-sm font-bold tracking-wide text-cyan-300 uppercase">
                  {lang === 'en' ? 'Install on iPhone / iPad' : 'Auf iPhone / iPad installieren'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="text-neutral-400 hover:text-white p-1 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-neutral-300 leading-relaxed">
              <div className="flex items-start gap-2.5 bg-white/[0.04] p-2.5 rounded-lg border border-white/5">
                <span className="text-cyan-400 font-bold">1.</span>
                <p>
                  {lang === 'en' ? (
                    <>Tap the <strong className="text-white">Share</strong> icon (square with arrow) at the bottom or top of Safari.</>
                  ) : (
                    <>Tippe auf das <strong className="text-white">Teilen</strong>-Symbol (Viereck mit Pfeil) in Safari.</>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-2.5 bg-white/[0.04] p-2.5 rounded-lg border border-white/5">
                <span className="text-cyan-400 font-bold">2.</span>
                <p>
                  {lang === 'en' ? (
                    <>Scroll down and tap <strong className="text-cyan-300">"Add to Home Screen"</strong>.</>
                  ) : (
                    <>Scrolle nach unten und tippe auf <strong className="text-cyan-300">„Zum Home-Bildschirm“</strong>.</>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-2.5 bg-white/[0.04] p-2.5 rounded-lg border border-white/5">
                <span className="text-cyan-400 font-bold">3.</span>
                <p>
                  {lang === 'en' ? (
                    <>Tap <strong className="text-white">Add</strong> in the top right to launch full-screen with native 60fps performance.</>
                  ) : (
                    <>Tippe oben rechts auf <strong className="text-white">Hinzufügen</strong> für den echten Vollbild-Genuss mit 60 FPS.</>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.4)]"
            >
              {lang === 'en' ? 'Understood' : 'Verstanden'}
            </button>
          </div>
        </div>
      )}

      {/* Desktop / Android General Instructions Modal */}
      {showGeneralGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div 
            className="w-full max-w-sm rounded-2xl p-5 border border-cyan-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.9)] text-white font-mono"
            style={{
              backgroundColor: 'rgba(10, 16, 28, 0.95)',
              backdropFilter: 'blur(30px)',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xl">💻</span>
                <h3 className="text-sm font-bold tracking-wide text-cyan-300 uppercase">
                  {lang === 'en' ? 'Install Application' : 'App installieren'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGeneralGuide(false)}
                className="text-neutral-400 hover:text-white p-1 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-neutral-300 leading-relaxed">
              <p>
                {lang === 'en' ? (
                  <>You can install this app directly onto your PC, Mac, or Android device: Look for the <strong className="text-cyan-300">Install icon</strong> (computer screen with down-arrow) in your browser address bar on Chrome, Edge, or Brave, or select <em>Install App</em> from the browser menu.</>
                ) : (
                  <>Du kannst diese Anwendung direkt auf deinem PC, Mac oder Android-Gerät installieren: Klicke in der Adresszeile deines Browsers (Chrome, Edge, Brave) auf das <strong className="text-cyan-300">Installieren-Symbol</strong> oder wähle im Menü <em>„App installieren“</em>.</>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowGeneralGuide(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.4)]"
            >
              {lang === 'en' ? 'Got It' : 'Alles klar'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
