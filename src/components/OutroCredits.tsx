import React, { useEffect, useRef } from 'react';
import { TimelineManager } from '../engine/TimelineManager';

interface OutroCreditsProps {
  timeline: TimelineManager | null;
  isVisible: boolean;
  lang?: 'de' | 'en';
}

const HERO_PHRASE = "CODE • DESIGN • INNOVATION";

export const OutroCredits: React.FC<OutroCreditsProps> = ({ timeline, isVisible, lang = 'de' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const crawlPlaneRef = useRef<HTMLDivElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nameLineRef = useRef<HTMLHeadingElement>(null);
  const subLine1Ref = useRef<HTMLParagraphElement>(null);
  const subLine2Ref = useRef<HTMLParagraphElement>(null);
  const heroBlockRef = useRef<HTMLDivElement>(null);
  const detailLineRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!timeline) return;

    let animId: number;
    let isRunning = true;

    // Zeitfenster der Epilogue-Sequenz (beim Verlassen des 3D Sci-Fi Tunnels):
    // 138.5s: Sanftes, butterweiches Einfaden im Sternenmeer (Hermite C1 Smoothstep)
    // 141.0s: HERO_PHRASE wird Buchstabe für Buchstabe kinetisch hineingeworfen
    // 141.5s: Rein weisse, dezente Equalizer an den Außenrändern blenden sanft ein
    // 141.0s bis 151.0s: Majestätische Hold-Phase mit sanfter Sinus-Vor/Rück-Welle
    // 151.0s bis 155.0s: Buttrig weiches, synchrones Ausfaden aller Elemente ohne jeden Ruckler
    const outroStart = 138.5;
    const fadeInEnd = 141.0;
    const slamStart = 141.0;
    const charDelay = 0.058; // 58ms pro Buchstabe für knackigen kinetischen Einschlag
    const eqStart = 141.5;
    const eqFadeDuration = 1.2;
    const holdEnd = 151.0;
    const fadeOutEnd = 155.0;

    // 8 schlanke, dezente Equalizer-Bänder an den Außenrändern
    const bandCount = 8;
    const smoothedBands = new Array(bandCount).fill(0);
    const peakBands = new Array(bandCount).fill(0);

    let lastPerfTime = performance.now();
    let smoothPhase = 0;
    let smoothedBass = 0;

    const updateFrame = () => {
      if (!isRunning) return;

      const now = performance.now();
      const dt = Math.min(Math.max((now - lastPerfTime) * 0.001, 0.001), 0.05);
      lastPerfTime = now;
      smoothPhase += dt;

      const time = timeline.getCurrentTime();
      const container = containerRef.current;
      const crawlPlane = crawlPlaneRef.current;
      const fxCanvas = fxCanvasRef.current;

      if (!container || !crawlPlane) {
        animId = requestAnimationFrame(updateFrame);
        return;
      }

      // Außerhalb des Zeitfensters vollständig unsichtbar halten & Canvas leeren
      if (time < outroStart - 0.1 || time > fadeOutEnd + 0.2) {
        container.style.opacity = '0';
        container.style.visibility = 'hidden';
        if (fxCanvas) {
          const ctx = fxCanvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        }
        animId = requestAnimationFrame(updateFrame);
        return;
      }

      const vh = container.clientHeight || window.innerHeight || 800;
      const vw = container.clientWidth || window.innerWidth || 1200;

      // =========================================================
      // HERMITE SMOOTHSTEP FADE-IN & FADE-OUT (NULL SPRUNG / NULL RUCK)
      // =========================================================
      let opacity = 0.0;

      if (time < outroStart) {
        opacity = 0.0;
      } else if (time < fadeInEnd) {
        // Sanfter Einblend-Verlauf (0.0 -> 1.0)
        const p = (time - outroStart) / (fadeInEnd - outroStart);
        opacity = p * p * (3.0 - 2.0 * p);
      } else if (time < holdEnd) {
        // Volle Sichtbarkeit
        opacity = 1.0;
      } else if (time <= fadeOutEnd) {
        // Sanfter Ausblend-Verlauf (1.0 -> 0.0)
        const p = (time - holdEnd) / (fadeOutEnd - holdEnd);
        opacity = Math.max(0.0, 1.0 - (p * p * (3.0 - 2.0 * p)));
      } else {
        opacity = 0.0;
      }

      // =========================================================
      // MAJESTÄTISCHER AUFSTIEG VON SCHRÄG UNTEN (MIT 42° NEIGUNG)
      // Gesteuert über Perlin-Smootherstep (Ableitung 1 & 2 sind 0 bei Start & Landung!)
      // Dadurch butterweicher Aufstieg ohne jeden Anfangs- oder Landungs-Ruckler!
      // =========================================================
      const arriveTime = 143.5;
      const startY = Math.min(360, vh * 0.42);
      const startTilt = 42.0; // 42° Neigung wie vom User gewünscht
      const startZ = -120.0;
      const restZ = 45.0;
      const maxForwardZ = 195.0;

      const tGlide = Math.min(1.0, Math.max(0.0, (time - outroStart) / (arriveTime - outroStart)));
      // 6t^5 - 15t^4 + 10t^3: Null Beschleunigung an den Enden -> 100% sprung- und ruckfrei
      const easeGlide = tGlide * tGlide * tGlide * (tGlide * (tGlide * 6.0 - 15.0) + 10.0);

      const curY = startY * (1.0 - easeGlide);
      const tiltDeg = startTilt * (1.0 - easeGlide);

      let curZ = startZ;
      let curScale = 1.05;
      if (time < arriveTime) {
        curZ = startZ + (restZ - startZ) * easeGlide;
        curScale = 1.05 + 0.15 * easeGlide;
      } else {
        const tForward = Math.min(1.0, Math.max(0.0, (time - arriveTime) / (fadeOutEnd - arriveTime)));
        curZ = restZ + tForward * (maxForwardZ - restZ);
        curScale = 1.20 + tForward * 0.12;
      }

      // Wellen-Hüllkurve: Wächst beim Aufrichten harmonisch an und fadet beim Ausfaden sanft auf 0
      const waveEnvelope = opacity * (0.25 + 0.75 * easeGlide);

      // Berechne Einblendung der Equalizer
      let eqAlpha = 0.0;
      if (time >= eqStart && time <= fadeOutEnd) {
        const eqIn = Math.min(1.0, (time - eqStart) / eqFadeDuration);
        const eqInEase = eqIn * eqIn * (3.0 - 2.0 * eqIn);
        eqAlpha = eqInEase * opacity;
      }

      // Weich gedämpfter Beat-Puls, moduliert mit waveEnvelope (kein Rucken bei Opacity 0)
      const targetBass = timeline.getBassIntensity() * 1.5;
      smoothedBass += (targetBass - smoothedBass) * 0.10;
      const finalZ = curZ + smoothedBass * waveEnvelope;

      // Container und Plane Transparenz & Transformation direkt anwenden
      container.style.opacity = `${opacity.toFixed(4)}`;
      container.style.visibility = opacity > 0.0001 ? 'visible' : 'hidden';
      crawlPlane.style.transform = `translate3d(0, ${curY.toFixed(1)}px, ${finalZ.toFixed(1)}px) rotateX(${tiltDeg.toFixed(2)}deg) scale(${curScale.toFixed(4)})`;
      crawlPlane.style.opacity = '1';

      // =========================================================
      // KINETISCHER BUCHSTABEN-EINSCHLAG ("Buchstabe für Buchstabe hingeworfen")
      // =========================================================
      const numChars = HERO_PHRASE.length;
      for (let i = 0; i < numChars; i++) {
        const span = charRefs.current[i];
        if (!span) continue;

        const charTargetTime = slamStart + i * charDelay;
        if (time < charTargetTime) {
          span.style.opacity = '0';
          span.style.transform = 'translate3d(0, -50px, 0) scale(2.8) rotate(14deg)';
          span.style.filter = 'blur(4px)';
        } else {
          const elapsed = time - charTargetTime;
          const slamDuration = 0.15; // 150ms rasanter Sturz

          if (elapsed < slamDuration) {
            const p = elapsed / slamDuration;
            const easeP = p * p;
            const curScaleChar = 2.6 - 1.6 * easeP;
            const curYChar = -45 * (1.0 - easeP);
            const rot = ((i * 7) % 11 - 5) * 2.8 * (1.0 - p);
            const flash = Math.max(0, 1.0 - p * 1.6);

            span.style.opacity = '1';
            span.style.transform = `translate3d(0, ${curYChar.toFixed(1)}px, 0) scale(${curScaleChar.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
            span.style.filter = flash > 0.08 ? `brightness(${1 + flash * 3.0}) drop-shadow(0 0 ${18 * flash}px #ffffff)` : 'none';
          } else {
            // Gelandet: steht felsenfest und absolut ruhig im Block
            span.style.opacity = '1';
            span.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
            span.style.filter = 'drop-shadow(0 0 16px rgba(0, 240, 255, 0.85))';
          }
        }
      }

      // =========================================================
      // 3D-VOR- UND ZURÜCKBEWEGUNG PRO ZEILE (KEIN AUF & AB!)
      // Moduliert durch waveEnvelope: Schwillt beim Einfaden sanft aus der Ruhe an
      // und klingt beim Ausfaden sanft wieder in die Ruhe ab (100% sprungfrei!)
      // =========================================================
      const waveSpeed = 2.1;
      const rowPhaseDelay = 0.58;

      // Zeile 1: Name "HANSJÜRG WÜTHRICH"
      const z1 = Math.sin(smoothPhase * waveSpeed) * (32.0 * waveEnvelope);
      const s1 = 1.0 + Math.sin(smoothPhase * waveSpeed) * (0.045 * waveEnvelope);
      if (nameLineRef.current) {
        nameLineRef.current.style.transform = `translate3d(0, 0, ${z1.toFixed(1)}px) scale(${s1.toFixed(4)})`;
      }

      // Zeile 2: "DIGITALE KUNST - WEB - CODE - MOTION DESIGN - VIDEO"
      const z2 = Math.sin(smoothPhase * waveSpeed - 1 * rowPhaseDelay) * (26.0 * waveEnvelope);
      const s2 = 1.0 + Math.sin(smoothPhase * waveSpeed - 1 * rowPhaseDelay) * (0.038 * waveEnvelope);
      if (subLine1Ref.current) {
        subLine1Ref.current.style.transform = `translate3d(0, 0, ${z2.toFixed(1)}px) scale(${s2.toFixed(4)})`;
      }

      // Zeile 3: "WO KREATIVITÄT AUF TECHNOLOGIE TRIFFT"
      const z3 = Math.sin(smoothPhase * waveSpeed - 2 * rowPhaseDelay) * (22.0 * waveEnvelope);
      const s3 = 1.0 + Math.sin(smoothPhase * waveSpeed - 2 * rowPhaseDelay) * (0.032 * waveEnvelope);
      if (subLine2Ref.current) {
        subLine2Ref.current.style.transform = `translate3d(0, 0, ${z3.toFixed(1)}px) scale(${s3.toFixed(4)})`;
      }

      // Zeile 4: "[ CODE • DESIGN • INNOVATION ]"
      const z4 = Math.sin(smoothPhase * waveSpeed - 3 * rowPhaseDelay) * (35.0 * waveEnvelope);
      const s4 = 1.0 + Math.sin(smoothPhase * waveSpeed - 3 * rowPhaseDelay) * (0.050 * waveEnvelope);
      if (heroBlockRef.current) {
        heroBlockRef.current.style.transform = `translate3d(0, 0, ${z4.toFixed(1)}px) scale(${s4.toFixed(4)})`;
      }

      // Zeile 5: "Höchste Performance mit Leidenschaft fürs Detail"
      const z5 = Math.sin(smoothPhase * waveSpeed - 4 * rowPhaseDelay) * (22.0 * waveEnvelope);
      const s5 = 1.0 + Math.sin(smoothPhase * waveSpeed - 4 * rowPhaseDelay) * (0.032 * waveEnvelope);
      if (detailLineRef.current) {
        detailLineRef.current.style.transform = `translate3d(0, 0, ${z5.toFixed(1)}px) scale(${s5.toFixed(4)})`;
      }

      // =========================================================
      // 2D CANVAS FX: NUR NOCH SCHLANKE, DEZENTE EQUALIZER (KEINE COPPERBARS!)
      // =========================================================
      if (fxCanvas && opacity > 0.005) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (fxCanvas.width !== Math.floor(vw * dpr) || fxCanvas.height !== Math.floor(vh * dpr)) {
          fxCanvas.width = Math.floor(vw * dpr);
          fxCanvas.height = Math.floor(vh * dpr);
        }

        const ctx = fxCanvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, vw, vh);

          // Audio-Frequenzbänder abrufen
          const freqBands = timeline.getFrequencyBands(bandCount);

          // -----------------------------------------------------
          // SCHLANKE, DEZENTE EQUALIZER (REIN WEISS & SEHR TRANSPARENT)
          // -----------------------------------------------------
          if (eqAlpha > 0.005) {
            ctx.save();
            if ('filter' in ctx) {
              ctx.filter = 'none';
            }

            const eqTop = vh * 0.26;
            const eqBottom = vh * 0.74;
            const totalEqH = eqBottom - eqTop;
            const slotH = totalEqH / bandCount;
            const gap = 6.0;
            const barH = Math.max(8.0, slotH - gap);
            const maxEqW = Math.min(vw * 0.10, 116);

            for (let b = 0; b < bandCount; b++) {
              const freqIndex = bandCount - 1 - b;
              const targetVal = freqBands[freqIndex] || 0;

              // Flüssiger Attack & musikalischer Decay
              if (targetVal > smoothedBands[b]) {
                smoothedBands[b] = targetVal;
              } else {
                smoothedBands[b] = smoothedBands[b] * 0.82;
              }

              peakBands[b] = Math.max(smoothedBands[b], peakBands[b] - 0.018);

              const level = smoothedBands[b];
              const peak = peakBands[b];

              // Mindestbreite 18px für klare Sichtbarkeit
              const curBarW = Math.max(18, level * maxEqW);
              const peakPos = Math.max(22, peak * maxEqW);
              const y = eqTop + b * slotH + (gap / 2);

              // A) LINKER EQUALIZER: Vom linken Rand (x=0) nach rechts (REIN WEISS & SEHR TRANSPARENT)
              const leftGrad = ctx.createLinearGradient(0, y, curBarW, y);
              leftGrad.addColorStop(0.0, `rgba(255, 255, 255, ${0.08 * eqAlpha})`);
              leftGrad.addColorStop(0.60, `rgba(255, 255, 255, ${0.18 * eqAlpha})`);
              leftGrad.addColorStop(1.0, `rgba(255, 255, 255, ${0.32 * eqAlpha})`);

              ctx.fillStyle = leftGrad;
              ctx.beginPath();
              if (typeof (ctx as any).roundRect === 'function') {
                (ctx as any).roundRect(0, y, curBarW, barH, [0, 4, 4, 0]);
              } else {
                ctx.rect(0, y, curBarW, barH);
              }
              ctx.fill();

              // Zarter Peak-Marker links (3.5px) - rein weiss und dezent
              ctx.fillStyle = `rgba(255, 255, 255, ${0.48 * eqAlpha})`;
              ctx.fillRect(peakPos - 3.5, y, 3.5, barH);

              // B) RECHTER EQUALIZER: Vom rechten Rand (x=vw) nach links (REIN WEISS & SEHR TRANSPARENT)
              const rightGrad = ctx.createLinearGradient(vw, y, vw - curBarW, y);
              rightGrad.addColorStop(0.0, `rgba(255, 255, 255, ${0.08 * eqAlpha})`);
              rightGrad.addColorStop(0.60, `rgba(255, 255, 255, ${0.18 * eqAlpha})`);
              rightGrad.addColorStop(1.0, `rgba(255, 255, 255, ${0.32 * eqAlpha})`);

              ctx.fillStyle = rightGrad;
              ctx.beginPath();
              if (typeof (ctx as any).roundRect === 'function') {
                (ctx as any).roundRect(vw - curBarW, y, curBarW, barH, [4, 0, 0, 4]);
              } else {
                ctx.rect(vw - curBarW, y, curBarW, barH);
              }
              ctx.fill();

              // Zarter Peak-Marker rechts (3.5px) - rein weiss und dezent
              ctx.fillStyle = `rgba(255, 255, 255, ${0.48 * eqAlpha})`;
              ctx.fillRect(vw - peakPos, y, 3.5, barH);
            }

            ctx.restore();
          }
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(updateFrame);
    };

    animId = requestAnimationFrame(updateFrame);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
    };
  }, [timeline]);

  const heroChars = HERO_PHRASE.split('');

  return (
    <div 
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none select-none z-30 flex items-center justify-center overflow-hidden ${
        isVisible ? 'visible' : 'invisible'
      }`}
      style={{
        isolation: 'isolate',
        clipPath: 'inset(8.25% 0 8.25% 0)',
        WebkitClipPath: 'inset(8.25% 0 8.25% 0)',
        opacity: 0,
      }}
    >
      {/* ========================================================= */}
      {/* LAYER 1 (z-0): SCHLANKE EQUALIZER CANVAS (KEINE COPPERBARS) */}
      {/* ========================================================= */}
      <canvas 
        ref={fxCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* ========================================================= */}
      {/* LAYER 2 (z-20): 3D PERSPEKTIVEN-BÜHNE MIT LOGO & TEXT      */}
      {/* ========================================================= */}
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
        style={{
          perspective: '1000px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        <div 
          ref={crawlPlaneRef}
          className="relative z-20 w-[min(98%,1440px)] max-w-6xl px-3 sm:px-6 flex flex-col items-center will-change-transform font-orbitron"
          style={{
            transformOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Story Text: Exakter Font 'Orbitron' mit edler Typo-Hierarchie ohne künstliche schwarze Outlines */}
          <div 
            className="w-full space-y-3 sm:space-y-4 font-orbitron text-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            
            {/* Block 1: Header mit Name & Disziplinen */}
            <div className="space-y-1.5 sm:space-y-2.5" style={{ transformStyle: 'preserve-3d' }}>
              <h1 
                ref={nameLineRef}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-white font-black tracking-[0.12em] uppercase drop-shadow-[0_0_32px_rgba(0,240,255,0.9)] inline-flex justify-center items-center flex-nowrap whitespace-nowrap will-change-transform"
              >
                HANSJÜRG WÜTHRICH
              </h1>
              <p 
                ref={subLine1Ref}
                className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-cyan-300 font-bold tracking-[0.08em] uppercase drop-shadow-[0_0_14px_rgba(0,240,255,0.5)] will-change-transform"
              >
                {lang === 'en' ? 'DIGITAL ART - WEB - CODE - MOTION DESIGN - VIDEO' : 'DIGITALE KUNST - WEB - CODE - MOTION DESIGN - VIDEO'}
              </p>
              <p 
                ref={subLine2Ref}
                className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl text-neutral-300 font-medium tracking-[0.10em] uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.35)] pt-0.5 will-change-transform"
              >
                {lang === 'en' ? 'WHERE CREATIVITY MEETS TECHNOLOGY' : 'WO KREATIVITÄT AUF TECHNOLOGIE TRIFFT'}
              </p>
            </div>

            {/* Block 2: KINETISCHES HERO-TEXT DESIGN */}
            {/* 100% Einzeilig (whitespace-nowrap & flex-nowrap) – kein Umbruch */}
            <div 
              ref={heroBlockRef}
              className="py-2.5 sm:py-4 flex justify-center items-center w-full overflow-visible will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="inline-flex items-center justify-center flex-nowrap whitespace-nowrap px-1 sm:px-3 py-1">
                <span className="text-cyan-400/80 mr-2 sm:mr-3.5 text-2xl sm:text-4xl md:text-5xl font-light select-none inline-block">
                  [
                </span>
                
                <h3 
                  className="inline-flex items-center justify-center flex-nowrap whitespace-nowrap font-black font-orbitron uppercase text-cyan-200 drop-shadow-[0_0_28px_rgba(0,240,255,0.95)]"
                  style={{
                    fontSize: 'clamp(1.15rem, 2.7vw, 2.6rem)',
                    letterSpacing: '0.08em',
                  }}
                >
                  {heroChars.map((char, index) => {
                    if (char === ' ') {
                      return (
                        <span 
                          key={index} 
                          ref={(el) => { charRefs.current[index] = el; }}
                          className="inline-block w-2 sm:w-2.5 md:w-3.5"
                        >
                          &nbsp;
                        </span>
                      );
                    }
                    return (
                      <span
                        key={index}
                        ref={(el) => { charRefs.current[index] = el; }}
                        className="inline-block will-change-transform text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-100 to-cyan-400 drop-shadow-[0_0_18px_rgba(0,240,255,0.85)]"
                        style={{
                          transformOrigin: '50% 50%',
                        }}
                      >
                        {char}
                      </span>
                    );
                  })}
                </h3>

                <span className="text-cyan-400/80 ml-2 sm:mr-3.5 text-2xl sm:text-4xl md:text-5xl font-light select-none inline-block">
                  ]
                </span>
              </div>
            </div>

            {/* Block 3: Detail & Performance – ohne schwarze Outline */}
            <div className="pt-1" style={{ transformStyle: 'preserve-3d' }}>
              <p 
                ref={detailLineRef}
                className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-semibold text-cyan-200 tracking-wide will-change-transform"
                style={{
                  textShadow: '0 0 18px rgba(0,240,255,0.8)',
                }}
              >
                {lang === 'en' ? 'Maximum performance with passion for detail' : 'Höchste Performance mit Leidenschaft fürs Detail'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
