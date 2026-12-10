/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { DemosceneEngine } from './engine/DemosceneEngine';
import { Scene01Logo } from './scenes/Scene01Logo';
import { OutroCredits } from './components/OutroCredits';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useScreenWakeLock } from './hooks/useScreenWakeLock';
import { useTelemetryBeacon } from './hooks/useTelemetryBeacon';

const START_BG_IMAGES = [
  '/assets/textures/1.jpg',
  '/assets/textures/2.jpg',
  '/assets/textures/3.jpg',
  '/assets/textures/4.jpg',
  '/assets/textures/5.jpg',
  '/assets/textures/6.jpg',
];

/**
 * Szene 0 / Start-Menü Hintergrund:
 * Sanft überblendende 16:9 JPG-Bilder (1.jpg bis 6.jpg),
 * hochgradig optimiert für Tablets & Mobile (minimaler RAM-Bedarf, hardwarebeschleunigt),
 * mit kontinuierlichem Ken-Burns-Zoom und wolkenartiger Weichzeichnung.
 */
function StartMenuSlideshow() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    // Schneller Preload der leichten JPG-Bilder
    START_BG_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % START_BG_IMAGES.length);
    }, 6000); // Alle 6 Sekunden wechselt das Bild

    return () => clearInterval(interval);
  }, []);

  // Organische, ultra-weich auslaufende 16:9 Wolken- & Nebel-Maske
  const CLOUD_MASK = 'radial-gradient(ellipse 75% 65% at 50% 50%, black 10%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.40) 60%, transparent 85%)';

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none bg-black">
      {/* 16:9 Extrem weichgezeichnete Ambient-Lichtwolken (nicht erkennbar, rein atmosphärische Farb-Aura) */}
      {START_BG_IMAGES.map((src, idx) => {
        const isActive = idx === activeIdx;
        const kbClass = `kenburns-${idx}`;

        return (
          <div
            key={src}
            className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-[3000ms] ease-in-out"
            style={{
              opacity: isActive ? 0.50 : 0,
              willChange: 'opacity',
              maskImage: CLOUD_MASK,
              WebkitMaskImage: CLOUD_MASK,
            }}
          >
            {/* 1. Weite atmosphärische Farb-Aurora (85px Weichzeichner – keinerlei Konturen oder Bildinhalte mehr erkennbar) */}
            <div
              className="absolute -inset-[25%] pointer-events-none"
              style={{
                filter: 'blur(85px) saturate(180%) brightness(1.30)',
                mixBlendMode: 'screen',
                opacity: 0.85,
                transform: 'translateZ(0)',
                WebkitTransform: 'translateZ(0)',
              }}
            >
              <img
                src={src}
                alt=""
                className={`w-full h-full object-cover object-center ${kbClass}`}
              />
            </div>

            {/* 2. Zentraler weicher Farbkörper (50px Weichzeichner – erzeugt samtige, lebendige Farbverläufe) */}
            <div
              className="absolute -inset-[25%] pointer-events-none"
              style={{
                filter: 'blur(50px) saturate(160%) brightness(1.15)',
                mixBlendMode: 'screen',
                opacity: 0.70,
                transform: 'translateZ(0)',
                WebkitTransform: 'translateZ(0)',
              }}
            >
              <img
                src={src}
                alt=""
                className={`w-full h-full object-cover object-center ${kbClass}`}
              />
            </div>
          </div>
        );
      })}

      {/* Tiefe kosmische Vignette für kinoreife Integration in den schwarzen Raum */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 20%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.85) 75%, black 95%)',
        }} 
      />
    </div>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DemosceneEngine | null>(null);
  const scene01Ref = useRef<Scene01Logo | null>(null);
  const [lang, setLang] = useState<'de' | 'en'>('de');
  const [isReady, setIsReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const hasStartedRef = useRef(false);
  const [isOutroActive, setIsOutroActive] = useState(false);
  const outroActiveRef = useRef(false);
  const [showWebsiteLink, setShowWebsiteLink] = useState(false);
  const showWebsiteLinkRef = useRef(false);

  // Passive visitor telemetry beacon (fires once per session on hallo.syn-labs.app)
  useTelemetryBeacon();

  // Screen Wake Lock: Keeps mobile / tablet displays awake while demo is running
  useScreenWakeLock(hasStarted);

  const handleLanguageChange = useCallback((newLang: 'de' | 'en') => {
    setLang(newLang);
    if (scene01Ref.current) {
      scene01Ref.current.setLanguage(newLang);
    }
  }, []);

  // Auto-hiding Cursor System:
  // Blendet Cursor beim Start aus und bei Maus-, Trackpad-, Tastendruck (SPACE) oder Videoende wieder ein
  const [isCursorVisible, setIsCursorVisible] = useState(true);
  const cursorTimeoutRef = useRef<number | null>(null);

  const showCursorTemporarily = useCallback(() => {
    setIsCursorVisible(true);
    if (cursorTimeoutRef.current !== null) {
      window.clearTimeout(cursorTimeoutRef.current);
      cursorTimeoutRef.current = null;
    }
    // Wenn die Demo läuft, nach 2,5 Sekunden ohne Eingabe den Cursor wieder ausblenden
    if (hasStartedRef.current) {
      cursorTimeoutRef.current = window.setTimeout(() => {
        if (hasStartedRef.current) {
          setIsCursorVisible(false);
        }
      }, 2500);
    }
  }, []);

  const triggerResize = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.handleResize();
    }
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new DemosceneEngine(canvasRef.current);
    engineRef.current = engine;

    const timeline = engine.getTimeline();

    timeline.onTimeUpdate = (currentTime: number) => {
      // Outro Credits & Showcase ("HANSJÜRG WÜTHRICH") aktiv beim Verlassen des 3D Sci-Fi Tunnels (138.0s bis 156.0s)
      const shouldShowOutro = currentTime >= 138.0 && currentTime <= 156.0;
      if (shouldShowOutro !== outroActiveRef.current) {
        outroActiveRef.current = shouldShowOutro;
        setIsOutroActive(shouldShowOutro);
      }

      // Anklickbarer Website-Link am finalen Schlag (ab 170.65s bis zum Ende der Demo): www.HJ-Wuethrich.cv
      const shouldShowLink = currentTime >= 170.65;
      if (shouldShowLink !== showWebsiteLinkRef.current) {
        showWebsiteLinkRef.current = shouldShowLink;
        setShowWebsiteLink(shouldShowLink);
      }
    };

    // Am Schluss des Demos (176s / 2:56): Automatisch Vollbild beenden, Menü öffnen & Cursor dauerhaft wieder einblenden
    timeline.onDemoComplete = () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      hasStartedRef.current = false;
      setHasStarted(false);
      setIsCursorVisible(true);
      if (cursorTimeoutRef.current !== null) {
        window.clearTimeout(cursorTimeoutRef.current);
        cursorTimeoutRef.current = null;
      }
      outroActiveRef.current = false;
      setIsOutroActive(false);
      showWebsiteLinkRef.current = false;
      setShowWebsiteLink(false);
    };

    // Configure Audio Track (Synthek - Industrial Chaos Engine)
    timeline.setAudioTrack('/assets/audio/IndustrialChaosEngine.mp3');

    // Instantiate and initialize Scene 01
    const scene01 = new Scene01Logo();
    scene01Ref.current = scene01;

    scene01.init(engine.getRenderer(), (id) => engine.getAssetManager().getAsset(id))
      .then(() => {
        engine.registerScene(scene01);
        scene01.setLanguage(lang);
        setIsReady(true);
        triggerResize();
      })
      .catch((err) => {
        console.error('Failed to init Scene 01:', err);
      });

    const handleResize = () => {
      triggerResize();
    };

    const handleFullscreenChange = () => {
      setTimeout(triggerResize, 80);
    };

    const handleUserInteraction = () => {
      showCursorTemporarily();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Bei jedem Tastendruck Cursor kurz einblenden
      showCursorTemporarily();

      // SPACE: Stoppen und zurück zum Anfang -> Cursor dauerhaft wieder einblenden
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        timeline.stopAndReset();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        hasStartedRef.current = false;
        setHasStarted(false);
        setIsCursorVisible(true);
        if (cursorTimeoutRef.current !== null) {
          window.clearTimeout(cursorTimeoutRef.current);
          cursorTimeoutRef.current = null;
        }
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
        return;
      }

      // S: Neu starten von Anfang an mit Sound & Auto-Fullscreen
      if (e.code === 'KeyS' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
        hasStartedRef.current = true;
        setHasStarted(true);
        setIsCursorVisible(false);
        timeline.startFromBeginning();
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // 1: Direkt zu den Loader-Quadraten springen (5.0s)
      if (e.code === 'Digit1' || e.key === '1') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(5.0);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // 2: Direkt zu Szene 2 Würfel & Text unten links (21.5s)
      if (e.code === 'Digit2' || e.key === '2') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(21.5);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // 3: Direkt zu SYN-2027 Logo & Aufladung (41.2s)
      if (e.code === 'Digit3' || e.key === '3') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(41.2);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // 4: Direkt zu Wasser-Füllung & Cybercity (53.0s)
      if (e.code === 'Digit4' || e.key === '4') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(53.0);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // 5: Direkt zu Cybercity Höhen-Aufstieg & Kamera-Kippen (84.5s)
      if (e.code === 'Digit5' || e.key === '5') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(84.5);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // T: Direkt in den 3D Sci-Fi Tunnel mit den 3 Orbs (117.0s)
      if (e.code === 'KeyT' || e.key === 't' || e.key === 'T') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) timeline.startFromBeginning();
        timeline.seek(117.0);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // O: Direkt zum Tunnelausgang / Film-Abspann springen (ab 138.0s)
      if (e.code === 'KeyO' || e.key === 'o' || e.key === 'O') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(138.0);
        const shouldShow = true;
        outroActiveRef.current = shouldShow;
        setIsOutroActive(shouldShow);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // B: Direkt zur Begrüssung / Würfel mit Kugeln springen (21.8s)
      if (e.code === 'KeyB' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(21.8);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // H: Direkt zum grossen Logo (DemoLogoIch.png) springen (44.5s)
      if (e.code === 'KeyH' || e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(44.5);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // T: Direkt zu den Services & Skills im Sternenhimmel springen (88.5s)
      if (e.code === 'KeyT' || e.key === 't' || e.key === 'T') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(88.5);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // W: Direkt zum Website-Link am Ende springen (169.8s)
      if (e.code === 'KeyW' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(169.8);
        outroActiveRef.current = false;
        setIsOutroActive(false);
      }

      // C: Direkt zum 3D Showcase mit den 6 PNG Bildern springen (154.0s)
      if (e.code === 'KeyC' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(154.0);
        outroActiveRef.current = false;
        setIsOutroActive(false);
        showWebsiteLinkRef.current = false;
        setShowWebsiteLink(false);
      }

      // S: Direkt zum Finale mit dem gummig wabbelnden SynthekLogo springen (164.8s)
      if (e.code === 'KeyS' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        hasStartedRef.current = true;
        setHasStarted(true);
        if (!timeline.getIsPlaying()) {
          timeline.startFromBeginning();
        }
        timeline.seek(164.8);
        outroActiveRef.current = false;
        setIsOutroActive(false);
      }

      // F: Vollbild umschalten
      if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousemove', handleUserInteraction);
    window.addEventListener('pointermove', handleUserInteraction);
    window.addEventListener('wheel', handleUserInteraction, { passive: true });
    window.addEventListener('touchstart', handleUserInteraction, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', handleUserInteraction);
      window.removeEventListener('pointermove', handleUserInteraction);
      window.removeEventListener('wheel', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      if (cursorTimeoutRef.current !== null) {
        window.clearTimeout(cursorTimeoutRef.current);
      }
      engine.destroy();
      engineRef.current = null;
    };
  }, [triggerResize, showCursorTemporarily]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const handleStartDemo = () => {
    if (!engineRef.current || !isReady) return;
    // Automatisch in den Vollbildmodus schalten
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    const timeline = engineRef.current.getTimeline();
    hasStartedRef.current = true;
    setHasStarted(true);
    // Cursor beim Starten sofort ausblenden
    setIsCursorVisible(false);
    if (cursorTimeoutRef.current !== null) {
      window.clearTimeout(cursorTimeoutRef.current);
      cursorTimeoutRef.current = null;
    }
    timeline.startFromBeginning();
  };

  return (
    <div className={`relative w-full h-full bg-black overflow-hidden m-0 p-0 select-none flex items-center justify-center ${
      hasStarted && !isCursorVisible ? 'hide-cursor' : 'cursor-default'
    }`}>
      {/* 16:9 Demoscene Theater: Der weltweite 16:9 Standard auf allen Monitoren */}
      <div 
        className="relative w-full h-full flex items-center justify-center overflow-hidden shadow-2xl"
        style={{
          aspectRatio: '16 / 9',
          maxWidth: 'calc(100vh * 16 / 9)',
          maxHeight: 'calc(100vw * 9 / 16)',
        }}
      >
        {/* 3D WebGL Realtime Canvas */}
        <canvas 
          ref={canvasRef} 
          className="w-full h-full block bg-black"
        />

        {/* Film Abspann & Demo Highlights Recap Showcase (Nach Verlassen des Tunnels) */}
        <OutroCredits 
          timeline={engineRef.current ? engineRef.current.getTimeline() : null}
          isVisible={isOutroActive}
          lang={lang}
        />

        {/* Anklickbarer Website-Link am Schluss auf dem letzten Paukenschlag (ab 170.65s): WWW.HJ-WUETHRICH.CV */}
        {showWebsiteLink && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center pointer-events-auto select-none gap-2 sm:gap-3 px-2">
            <a
              href="https://hj-wuethrich.cv/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-orbitron font-black text-white no-underline tracking-normal sm:tracking-wider whitespace-nowrap text-[clamp(1.15rem,4.4vw,3.75rem)] drop-shadow-[0_0_35px_rgba(255,255,255,0.95)] hover:text-cyan-300 hover:drop-shadow-[0_0_45px_rgba(0,240,255,1.0)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer text-center px-2 sm:px-6 py-2 inline-block max-w-[96vw]"
            >
              WWW.HJ-WUETHRICH.CV
            </a>
            <div className="font-orbitron font-bold text-[11px] sm:text-sm md:text-base tracking-[0.22em] uppercase text-cyan-400 drop-shadow-[0_0_16px_rgba(0,240,255,0.85)]">
              {lang === 'en' ? 'CLICK TO OPEN' : 'KLICKEN ZUM ÖFFNEN'}
            </div>
          </div>
        )}
      </div>

      {/* START DEMO SCREEN: Vollbild-Overlay außerhalb des 16:9 Rahmens für perfekte Mobile-Darstellung (kein Abschneiden des Kopfes!) */}
      {!hasStarted && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black gap-3 sm:gap-4 overflow-y-auto p-2 sm:p-4">
          {/* Sanft überblendende, 90% transparente 16:9 Hintergrundbilder (1.jpg bis 6.jpg) */}
          <StartMenuSlideshow />

          {/* Profil-Kachel im Stil des Inspirationsdesigns (Frosted Glass Profile Card) */}
          <div 
            className="relative z-10 flex flex-col w-[94%] max-w-[360px] sm:max-w-[400px] my-auto rounded-3xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)] border border-white/15 select-none transition-all duration-300"
            style={{
              backgroundColor: 'rgba(8, 12, 20, 0.85)',
              backdropFilter: 'blur(36px) saturate(190%)',
              WebkitBackdropFilter: 'blur(36px) saturate(190%)',
            }}
          >
            {/* 1. Top Cover Banner: Mit Sprach-Umschalter Flaggen */}
            <div className="relative h-24 sm:h-28 w-full bg-gradient-to-b from-cyan-900/50 via-slate-900/80 to-slate-950 flex items-start justify-between pt-3 px-3 sm:px-4 overflow-hidden">
              <div className="relative z-10 flex items-center h-[26px] font-mono text-[9px] sm:text-[10px] tracking-[0.25em] uppercase text-cyan-300 font-semibold drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]">
                Clean Code
              </div>

              {/* Demoscene Bilingual Flag Switcher (DE 🇩🇪 / EN 🇬🇧) */}
              <div className="relative z-10 flex items-center h-[26px] gap-1 bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/20 shadow-[0_0_15px_rgba(0,0,0,0.6)]">
                <button
                  type="button"
                  onClick={() => handleLanguageChange('de')}
                  title="Deutsch"
                  aria-label="Sprache Deutsch"
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    lang === 'de'
                      ? 'bg-cyan-400 text-black shadow-[0_0_12px_rgba(34,211,238,0.9)] scale-105'
                      : 'text-neutral-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs">🇩🇪</span>
                  <span>DE</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  title="English"
                  aria-label="Language English"
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    lang === 'en'
                      ? 'bg-cyan-400 text-black shadow-[0_0_12px_rgba(34,211,238,0.9)] scale-105'
                      : 'text-neutral-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs">🇬🇧</span>
                  <span>EN</span>
                </button>
              </div>
            </div>

            {/* 2. Unterer Kachel-Körper: Edles graues Milchglas für Namen, Links und Button */}
            <div 
              className="relative flex flex-col flex-1"
              style={{
                backgroundColor: 'rgba(25, 32, 48, 0.62)',
                backdropFilter: 'blur(28px) saturate(160%)',
                WebkitBackdropFilter: 'blur(28px) saturate(160%)',
              }}
            >
              {/* Runder Avatar (Meround.png): Kopf oben durch object-top und responsive Dimensionen voll sichtbar */}
              <div className="relative -mt-11 sm:-mt-13 flex justify-center z-10">
                <div className="relative p-[1.5px] rounded-full bg-white shadow-[0_8px_30px_rgba(0,0,0,0.7),0_0_15px_rgba(255,255,255,0.35)]">
                  <img
                    src="/assets/textures/Meround.png"
                    alt="HJ.Wuethrich"
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      if (!target.src.includes('/assets/Meround.png')) {
                        target.src = '/assets/Meround.png';
                      }
                    }}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover object-top shadow-2xl bg-neutral-900"
                  />
                </div>
              </div>

              {/* Name & Subtitle */}
              <div className="text-center px-4 pt-1.5 pb-2.5 space-y-0.5">
                <h1 className="font-mono text-lg sm:text-2xl font-bold tracking-wider text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.6)]">
                  HJ.Wuethrich
                </h1>
                <p className="font-mono text-[10px] sm:text-[11px] text-neutral-300 tracking-wider">
                  {lang === 'en' ? 'Fullstack Web Development // 3D & Motion' : 'Fullstack Webentwicklung // 3D & Motion'}
                </p>
              </div>

              {/* Info / Links Leiste */}
              <div className="grid grid-cols-3 gap-1 py-2 px-3 bg-white/[0.04] border-y border-white/10 text-center font-mono">
                <a 
                  href="https://hj-wuethrich.cv/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center hover:text-cyan-300 transition-colors cursor-pointer group"
                >
                  <span className="text-[10px] text-cyan-400 font-bold tracking-wider group-hover:underline">PORTFOLIO</span>
                  <span className="text-[9px] sm:text-[10px] text-neutral-300 truncate max-w-full">hj-wuethrich.cv</span>
                </a>
                <a 
                  href="mailto:hj.wuethrich@gmail.com" 
                  className="flex flex-col items-center hover:text-cyan-300 transition-colors cursor-pointer border-x border-white/10 px-1 group"
                >
                  <span className="text-[10px] text-cyan-400 font-bold tracking-wider group-hover:underline">EMAIL</span>
                  <span className="text-[9px] sm:text-[10px] text-neutral-300 truncate max-w-full">hj.wuethrich</span>
                </a>
                <a 
                  href="https://syn-labs.app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex flex-col items-center hover:text-cyan-300 transition-colors cursor-pointer group"
                >
                  <span className="text-[10px] text-cyan-400 font-bold tracking-wider group-hover:underline">SYN LABS</span>
                  <span className="text-[9px] sm:text-[10px] text-neutral-300 truncate max-w-full">syn-labs.app</span>
                </a>
              </div>

              {/* Bottom Action Area (Start Button & Hinweise) */}
              <div className="p-3 sm:p-4 pt-2.5 space-y-2">
                <button
                  onClick={handleStartDemo}
                  disabled={!isReady}
                  className={`w-full py-2.5 sm:py-3.5 rounded-xl font-mono text-sm sm:text-base font-bold tracking-widest uppercase transition-all duration-200 border shadow-2xl ${
                    isReady
                      ? 'cursor-pointer bg-white text-black hover:bg-neutral-100 border-white shadow-[0_0_35px_rgba(255,255,255,0.6)] hover:scale-[1.02] active:scale-[0.98]'
                      : 'cursor-not-allowed bg-neutral-900/80 text-neutral-500 border-neutral-700/60'
                  }`}
                >
                  {isReady ? (lang === 'en' ? 'START DEMO' : 'DEMO STARTEN') : (lang === 'en' ? 'LOADING ASSETS...' : 'LÄDT ASSETS...')}
                </button>

                {/* Sound-Hinweis */}
                <div className="flex items-center justify-center gap-1.5 text-neutral-300 font-mono text-[10px] sm:text-[11px] tracking-wider select-none text-center">
                  <span>🔊</span>
                  <span>{lang === 'en' ? 'PLEASE TURN ON SPEAKERS / SOUND' : 'BITTE LAUTSPRECHER / TON EINSCHALTEN'}</span>
                </div>

                {/* Tastatur-Shortcuts mit feinerer Typo */}
                <div className="font-mono text-[9px] sm:text-[10px] tracking-widest text-neutral-400 uppercase flex items-center justify-center gap-2 select-none pt-0.5">
                  <span className="text-neutral-300 font-medium">{lang === 'en' ? 'AUTO FULLSCREEN' : 'AUTO VOLLBILD'}</span>
                  <span className="text-cyan-400/50">•</span>
                  <span>[SPACE] STOP</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PWA Offline Connectivity Indicator */}
      <OfflineIndicator lang={lang} />
    </div>
  );
}
