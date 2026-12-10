import { DemoScene, DemoSceneContext } from './types';
import * as THREE from 'three';

export class TimelineManager {
  private scenes: DemoScene[] = [];
  private currentSceneIndex: number = -1;
  private currentTime: number = 0;
  private isPlaying: boolean = false;
  private bpm: number = 130;

  // Audio system
  private audioElement: HTMLAudioElement | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private audioSourceNode: MediaElementAudioSourceNode | null = null;
  private frequencyData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private audioNeedsUserGesture: boolean = false;
  private prevBassLevel: number = 0;
  private bassPeak: number = 0.15;
  private bassEnvelope: number = 0;
  private prevSnareLevel: number = 0;
  private snarePeak: number = 0.20;
  private snareEnvelope: number = 0;

  // Secondary Audio track system (e.g. for Disk 2 / Part 2 / Outro)
  private secondAudioElement: HTMLAudioElement | null = null;
  private secondAudioSourceNode: MediaElementAudioSourceNode | null = null;
  private secondAudioStartTime: number = 176.80;
  private isSecondAudioPlaying: boolean = false;

  public onSceneChange?: (scene: DemoScene | null, index: number) => void;
  public onTimeUpdate?: (time: number, totalDuration: number) => void;
  public onAudioAutoplayBlocked?: () => void;
  public onDemoComplete?: () => void;

  public registerScene(scene: DemoScene) {
    this.scenes.push(scene);
    this.scenes.sort((a, b) => a.startTime - b.startTime);
  }

  public getScenes(): DemoScene[] {
    return this.scenes;
  }

  public getTotalDuration(): number {
    if (this.scenes.length === 0) return 0;
    return Math.max(...this.scenes.map(s => s.startTime + s.duration));
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  public setAudioTrack(url: string) {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
    }

    const audio = new Audio();
    audio.src = url;
    audio.preload = 'auto';
    audio.loop = false;
    this.audioElement = audio;

    // Attempt to set up Web Audio context immediately
    this.initAudioContext();

    // User gesture listener to unlock audio and resume context
    const unlockListener = () => {
      this.initAudioContext();
      this.initSecondAudioContext();
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      if (this.isPlaying) {
        if (this.currentTime >= this.secondAudioStartTime && this.secondAudioElement) {
          this.secondAudioElement.play().catch(() => {});
        } else if (this.audioElement) {
          this.audioElement.play().catch(() => {});
        }
      }
      window.removeEventListener('pointerdown', unlockListener);
      window.removeEventListener('keydown', unlockListener);
    };

    window.addEventListener('pointerdown', unlockListener, { once: true });
    window.addEventListener('keydown', unlockListener, { once: true });
  }

  public setSecondAudioTrack(url: string, startTime: number = 176.80) {
    if (this.secondAudioElement) {
      this.secondAudioElement.pause();
      this.secondAudioElement.src = '';
    }

    const audio = new Audio();
    audio.src = url;
    audio.preload = 'auto';
    audio.loop = false;
    this.secondAudioElement = audio;
    this.secondAudioStartTime = startTime;
    this.isSecondAudioPlaying = false;

    this.initSecondAudioContext();
  }

  public initAudioContext(): void {
    try {
      if (!this.audioContext) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioContext = new AudioContextClass();
      }
      if (this.audioContext && !this.analyser) {
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.10; // Blitzschnelle Ansprache ohne matschige Trägheit
        this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.connect(this.audioContext.destination);
      }
      if (this.audioContext && !this.audioSourceNode && this.audioElement && this.analyser) {
        this.audioSourceNode = this.audioContext.createMediaElementSource(this.audioElement);
        this.audioSourceNode.connect(this.analyser);
      }
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
    } catch (e) {
      console.warn('[TimelineManager] Web Audio setup warning:', e);
    }
  }

  public initSecondAudioContext(): void {
    try {
      if (!this.audioContext) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioContext = new AudioContextClass();
      }
      if (this.audioContext && !this.analyser) {
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.10;
        this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.connect(this.audioContext.destination);
      }
      if (this.audioContext && !this.secondAudioSourceNode && this.secondAudioElement && this.analyser) {
        this.secondAudioSourceNode = this.audioContext.createMediaElementSource(this.secondAudioElement);
        this.secondAudioSourceNode.connect(this.analyser);
      }
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
    } catch (e) {
      console.warn('[TimelineManager] Second Web Audio setup warning:', e);
    }
  }

  private isAnyAudioPlaying(): boolean {
    const a1 = !!(this.audioElement && !this.audioElement.paused && !this.audioElement.muted);
    const a2 = !!(this.secondAudioElement && !this.secondAudioElement.paused && !this.secondAudioElement.muted);
    return a1 || a2;
  }

  public getBassIntensity(): number {
    if (!this.analyser) {
      this.initAudioContext();
      this.initSecondAudioContext();
      if (!this.analyser) return 0;
    }

    // Wenn Audio pausiert oder stumm ist: sofort 0 zurückgeben
    if (!this.isAnyAudioPlaying()) {
      this.bassEnvelope *= 0.80;
      if (this.bassEnvelope < 0.005) this.bassEnvelope = 0;
      return this.bassEnvelope;
    }

    this.analyser.getByteFrequencyData(this.frequencyData);

    // Echte Sub-Bass & Kick-Drum Frequenzen (ca. 35Hz bis 160Hz, Bins 0 bis 3 bei fftSize 256)
    let sum = 0;
    const kickBins = Math.min(4, this.frequencyData.length);
    for (let i = 0; i < kickBins; i++) {
      sum += this.frequencyData[i];
    }
    const currentLevel = sum / (kickBins * 255.0); // 0.0 bis 1.0

    // Noise Gate: Wenn die Musik ruhig ist, eine Pause hat oder keine Kicks da sind:
    if (currentLevel < 0.04) {
      this.prevBassLevel = currentLevel;
      this.bassEnvelope *= 0.60;
      if (this.bassEnvelope < 0.005) this.bassEnvelope = 0;
      return 0;
    }

    // Transient Onset Spike: erkennt den plötzlichen Anschlag des Kick-Drums
    const onset = Math.max(0.0, currentLevel - this.prevBassLevel * 0.88);
    this.prevBassLevel = currentLevel;

    // Adaptiver Peak-Tracker für perfekte Skalierung bei jeder Lautstärke
    this.bassPeak = Math.max(this.bassPeak * 0.996, currentLevel, 0.20);
    const normalizedEnergy = Math.min(1.0, currentLevel / this.bassPeak);
    const normalizedOnset = Math.min(1.0, onset / (this.bassPeak * 0.55));

    // Kombinierter musikalischer Kick-Impuls
    const hitValue = Math.min(1.0, normalizedOnset * 0.75 + normalizedEnergy * 0.40);

    // Schneller Attack (sofortige Reaktion auf den Schlag) und musikalischer Release (~120ms)
    if (hitValue > this.bassEnvelope) {
      this.bassEnvelope = hitValue;
    } else {
      this.bassEnvelope = this.bassEnvelope * 0.82;
    }

    return Math.min(1.0, this.bassEnvelope);
  }

  public getSnareIntensity(): number {
    if (!this.analyser) {
      this.initAudioContext();
      this.initSecondAudioContext();
      if (!this.analyser) return 0;
    }
    if (!this.isAnyAudioPlaying()) {
      this.snareEnvelope = 0;
      return 0;
    }

    this.analyser.getByteFrequencyData(this.frequencyData);

    // Snare drum presence & crack (~350Hz bis 2.5kHz, Bins 5 bis 28 bei fftSize 256)
    let sum = 0;
    const startBin = 5;
    const endBin = Math.min(28, this.frequencyData.length);
    const count = endBin - startBin;
    for (let i = startBin; i < endBin; i++) {
      sum += this.frequencyData[i];
    }
    const currentLevel = count > 0 ? sum / (count * 255.0) : 0;

    // Transient Onset Spike
    const onset = Math.max(0.0, currentLevel - this.prevSnareLevel * 0.88);
    this.prevSnareLevel = currentLevel;

    this.snarePeak = Math.max(this.snarePeak * 0.995, currentLevel, 0.22);
    const normalizedOnset = onset / (this.snarePeak * 0.40);

    // Echter, harter Snare-Drum Anschlag erkannt (Schwelle verhindert jedes Rauschen/Zittern!)
    if (normalizedOnset > 0.45) {
      const hitStrength = Math.min(1.0, 0.70 + normalizedOnset * 0.30);
      if (hitStrength > this.snareEnvelope) {
        this.snareEnvelope = hitStrength;
      }
    } else {
      // Geschmeidiger musikalischer Release (~160ms)
      this.snareEnvelope *= 0.82;
      if (this.snareEnvelope < 0.01) this.snareEnvelope = 0;
    }

    return Math.min(1.0, this.snareEnvelope);
  }

  public getAudioFrequencyData(): Uint8Array | null {
    if (!this.analyser) {
      this.initAudioContext();
      this.initSecondAudioContext();
      if (!this.analyser) return null;
    }
    if (!this.isAnyAudioPlaying()) {
      return null;
    }
    this.analyser.getByteFrequencyData(this.frequencyData);
    return this.frequencyData;
  }

  public getFrequencyBands(bandCount: number = 8): number[] {
    const result = new Array(bandCount).fill(0);
    if (!this.analyser) {
      this.initAudioContext();
      this.initSecondAudioContext();
      if (!this.analyser) return result;
    }
    if (!this.isAnyAudioPlaying()) {
      return result;
    }

    this.analyser.getByteFrequencyData(this.frequencyData);
    const totalBins = this.frequencyData.length; // 128 bins with fftSize 256
    
    // Explicit energetic frequency ranges (skipping dead 0Hz DC offset)
    // 0: Kick & Deep Bass (~50Hz - 140Hz)
    // 1: Bassline & Punch (~140Hz - 320Hz)
    // 2: Low Mids & Snares (~320Hz - 680Hz)
    // 3: Mid Range & Synths (~680Hz - 1400Hz)
    // 4: Lead Synths & Presence (~1.4kHz - 2.8kHz)
    // 5: High Mids (~2.8kHz - 5.5kHz)
    // 6: Cymbals & Highs (~5.5kHz - 9.0kHz)
    // 7: Air & Sizzle (~9.0kHz - 14.5kHz)
    for (let i = 0; i < bandCount; i++) {
      const fracStart = Math.pow(i / bandCount, 1.35);
      const fracEnd = Math.pow((i + 1) / bandCount, 1.35);
      
      // Start at bin 1 to skip any 0Hz DC idle component
      const startBin = Math.min(totalBins - 1, 1 + Math.floor(fracStart * (totalBins * 0.85)));
      const endBin = Math.min(totalBins, Math.max(startBin + 1, 1 + Math.floor(fracEnd * (totalBins * 0.85))));
      
      let sum = 0;
      let count = 0;
      for (let b = startBin; b < endBin; b++) {
        sum += this.frequencyData[b];
        count++;
      }
      
      const rawVal = count > 0 ? (sum / count) / 255.0 : 0;
      // High-frequency compensation so upper frequency bands match bass visual energy
      const freqBoost = 1.15 + Math.pow(i / bandCount, 0.8) * 0.95;
      result[i] = Math.min(1.0, Math.max(0.0, rawVal * freqBoost));
    }
    return result;
  }

  public setBPM(bpm: number) {
    this.bpm = bpm;
  }

  public getBPM(): number {
    return this.bpm;
  }

  public startFromBeginning() {
    this.currentTime = 0;
    this.currentSceneIndex = -1;
    this.isPlaying = true;
    this.isSecondAudioPlaying = false;

    for (const scene of this.scenes) {
      scene.reset?.();
    }

    this.initAudioContext();
    this.initSecondAudioContext();
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {});
    }

    if (this.secondAudioElement) {
      this.secondAudioElement.pause();
      try {
        this.secondAudioElement.currentTime = 0;
      } catch (_) {}
    }

    if (this.audioElement) {
      try {
        this.audioElement.currentTime = 0;
      } catch (e) {
        console.warn('[TimelineManager] Reset currentTime error:', e);
      }

      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.audioNeedsUserGesture = false;
            if (this.audioContext && this.audioContext.state === 'suspended') {
              this.audioContext.resume().catch(() => {});
            }
          })
          .catch((err) => {
            console.warn('[TimelineManager] Play prevented by browser:', err.name);
            this.audioNeedsUserGesture = true;
            this.onAudioAutoplayBlocked?.();
          });
      }
    }

    this.updateActiveScene();
  }

  public play() {
    this.isPlaying = true;

    this.initAudioContext();
    this.initSecondAudioContext();
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume().catch(() => {});
    }

    if (this.currentTime >= this.secondAudioStartTime && this.secondAudioElement) {
      if (this.audioElement) {
        this.audioElement.pause();
      }
      const offset = Math.max(0, this.currentTime - this.secondAudioStartTime);
      try {
        this.secondAudioElement.currentTime = offset;
      } catch (_) {}
      this.secondAudioElement.play().then(() => {
        this.isSecondAudioPlaying = true;
        this.audioNeedsUserGesture = false;
      }).catch((err) => {
        console.warn('[TimelineManager] Second audio play prevented:', err);
        this.audioNeedsUserGesture = true;
      });
    } else if (this.audioElement) {
      if (this.secondAudioElement) {
        this.secondAudioElement.pause();
        this.isSecondAudioPlaying = false;
      }
      this.audioElement.currentTime = this.currentTime;
      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.audioNeedsUserGesture = false;
            if (this.audioContext && this.audioContext.state === 'suspended') {
              this.audioContext.resume().catch(() => {});
            }
          })
          .catch((err) => {
            console.warn('[TimelineManager] Play prevented by browser:', err.name);
            this.audioNeedsUserGesture = true;
            this.onAudioAutoplayBlocked?.();
          });
      }
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.secondAudioElement) {
      this.secondAudioElement.pause();
    }
  }

  public stopAndReset() {
    this.isPlaying = false;
    this.currentTime = 0;
    this.isSecondAudioPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
      try {
        this.audioElement.currentTime = 0;
      } catch (_) {}
    }
    if (this.secondAudioElement) {
      this.secondAudioElement.pause();
      try {
        this.secondAudioElement.currentTime = 0;
      } catch (_) {}
    }
    this.currentSceneIndex = -1;

    for (const scene of this.scenes) {
      scene.reset?.();
    }

    this.onTimeUpdate?.(0, this.getTotalDuration());
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public seek(timeSeconds: number) {
    this.currentTime = Math.max(0, timeSeconds);
    if (this.currentTime >= this.secondAudioStartTime && this.secondAudioElement) {
      if (this.audioElement) {
        this.audioElement.pause();
      }
      const offset = Math.max(0, this.currentTime - this.secondAudioStartTime);
      try {
        this.secondAudioElement.currentTime = offset;
      } catch (_) {}
      if (this.isPlaying) {
        this.secondAudioElement.play().then(() => {
          this.isSecondAudioPlaying = true;
        }).catch(() => {});
      }
    } else {
      if (this.secondAudioElement) {
        this.secondAudioElement.pause();
        try {
          this.secondAudioElement.currentTime = 0;
        } catch (_) {}
        this.isSecondAudioPlaying = false;
      }
      if (this.audioElement) {
        try {
          this.audioElement.currentTime = this.currentTime;
        } catch (_) {}
        if (this.isPlaying) {
          this.audioElement.play().catch(() => {});
        }
      }
    }
    this.updateActiveScene();
  }

  public update(deltaSeconds: number, renderer: THREE.WebGLRenderer, width: number, height: number) {
    if (!this.isPlaying) {
      renderer.setClearColor(0x000000, 1.0);
      renderer.clear();
      return;
    }

    const prevTime = this.currentTime;

    // Trigger Second Audio (DopeStep.mp3) while the disk departs
    if (this.isPlaying && this.secondAudioElement && this.currentTime >= this.secondAudioStartTime) {
      if (!this.isSecondAudioPlaying || this.secondAudioElement.paused) {
        this.isSecondAudioPlaying = true;
        const targetOffset = Math.max(0, this.currentTime - this.secondAudioStartTime);
        try {
          if (Math.abs(this.secondAudioElement.currentTime - targetOffset) > 0.25) {
            this.secondAudioElement.currentTime = targetOffset;
          }
        } catch (_) {}
        this.secondAudioElement.play().catch((err) => {
          console.warn('[TimelineManager] Second audio play error:', err);
        });
      }
      // Stop track 1 once track 2 is running
      if (this.currentTime >= this.secondAudioStartTime + 0.6 && this.audioElement && !this.audioElement.paused) {
        this.audioElement.pause();
      }
    }

    if (this.secondAudioElement && !this.secondAudioElement.paused) {
      this.currentTime = this.secondAudioStartTime + this.secondAudioElement.currentTime;
    } else if (this.audioElement && !this.audioElement.paused) {
      this.currentTime = this.audioElement.currentTime;
    } else {
      this.currentTime += deltaSeconds;
    }

    const totalDuration = this.getTotalDuration();
    let hasLooped = false;
    if (totalDuration > 0 && this.currentTime >= totalDuration) {
      this.currentTime = 0;
      if (this.audioElement) {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
      }
      if (this.secondAudioElement) {
        this.secondAudioElement.pause();
        this.secondAudioElement.currentTime = 0;
      }
      this.isPlaying = false;
      this.isSecondAudioPlaying = false;
      hasLooped = true;
      this.onDemoComplete?.();
    } else if (prevTime > 5.0 && this.currentTime < 2.0) {
      // Audio element completed a native loop back to the beginning
      this.currentTime = 0;
      if (this.audioElement) {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
      }
      if (this.secondAudioElement) {
        this.secondAudioElement.pause();
        this.secondAudioElement.currentTime = 0;
      }
      this.isPlaying = false;
      this.isSecondAudioPlaying = false;
      hasLooped = true;
      this.onDemoComplete?.();
    }

    if (hasLooped) {
      for (const scene of this.scenes) {
        scene.reset?.();
      }
    }

    this.onTimeUpdate?.(this.currentTime, totalDuration);
    this.updateActiveScene();

    const activeScene = this.getCurrentScene();
    if (activeScene) {
      const sceneTime = this.currentTime - activeScene.startTime;
      const context: DemoSceneContext = {
        renderer,
        width,
        height,
        aspectRatio: width / (height || 1),
        audioTime: this.currentTime,
        sceneTime,
        globalTime: this.currentTime,
        delta: deltaSeconds,
        bassIntensity: this.getBassIntensity(),
        snareIntensity: this.getSnareIntensity(),
        frequencyData: this.frequencyData
      };

      activeScene.update(context);
      activeScene.render(renderer);
    } else {
      renderer.setClearColor(0x000000, 1.0);
      renderer.clear();
    }
  }

  private updateActiveScene() {
    let nextIndex = -1;
    for (let i = 0; i < this.scenes.length; i++) {
      const s = this.scenes[i];
      if (this.currentTime >= s.startTime && this.currentTime < s.startTime + s.duration) {
        nextIndex = i;
        break;
      }
    }

    if (nextIndex !== this.currentSceneIndex) {
      this.currentSceneIndex = nextIndex;
      const current = this.getCurrentScene();
      this.onSceneChange?.(current, this.currentSceneIndex);
    }
  }

  public getCurrentScene(): DemoScene | null {
    if (this.currentSceneIndex >= 0 && this.currentSceneIndex < this.scenes.length) {
      return this.scenes[this.currentSceneIndex];
    }
    return null;
  }

  public dispose() {
    this.pause();
    if (this.audioElement) {
      this.audioElement.src = '';
      this.audioElement = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.scenes.forEach(s => s.dispose());
    this.scenes = [];
  }
}
