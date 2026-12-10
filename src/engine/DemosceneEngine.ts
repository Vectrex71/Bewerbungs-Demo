import * as THREE from 'three';
import { AssetManager } from './AssetManager';
import { TimelineManager } from './TimelineManager';
import { MemoryTracker } from './MemoryTracker';
import { EngineStats, DemoScene, AssetDefinition } from './types';

export class DemosceneEngine {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private assetManager: AssetManager;
  private timelineManager: TimelineManager;
  private memoryTracker: MemoryTracker;

  private animationFrameId: number | null = null;
  private lastTimestamp: number = 0;
  private isDestroyed: boolean = false;

  public onStatsUpdate?: (stats: EngineStats) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // WebGLRenderer configured for high performance, sRGB, depth buffer, and atmospheric glow
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
      alpha: false,
      preserveDrawingBuffer: false,
    });

    this.renderer.setClearColor(0x000000, 1.0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Real-time soft shadow mapping for true 3D tunnels and objects
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Pixel ratio clamped to 2 for optimal 60fps performance on Retina displays
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);

    this.assetManager = new AssetManager();
    this.timelineManager = new TimelineManager();
    this.memoryTracker = new MemoryTracker();

    this.handleResize();
    this.startLoop();
  }

  public getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  public getAssetManager(): AssetManager {
    return this.assetManager;
  }

  public getTimeline(): TimelineManager {
    return this.timelineManager;
  }

  private targetAspectRatio: number = 16 / 9;

  public setAspectRatio(aspect: number): void {
    this.targetAspectRatio = aspect;
    this.handleResize();
  }

  public getAspectRatio(): number {
    return this.targetAspectRatio;
  }

  public handleResize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement || document.body;
    let width = parent.clientWidth || window.innerWidth;
    let height = parent.clientHeight || window.innerHeight;

    if (this.targetAspectRatio > 0) {
      const current = width / (height || 1);
      if (current > this.targetAspectRatio) {
        width = Math.round(height * this.targetAspectRatio);
      } else {
        height = Math.round(width / this.targetAspectRatio);
      }
    }

    this.renderer.setSize(width, height, false);

    const activeScene = this.timelineManager.getCurrentScene();
    if (activeScene) {
      activeScene.resize(width, height);
    }
  }

  public registerScene(scene: DemoScene) {
    this.timelineManager.registerScene(scene);
  }

  public async preloadAssets(manifest: AssetDefinition[]): Promise<void> {
    await this.assetManager.preload(manifest);
  }

  private startLoop() {
    this.lastTimestamp = performance.now();

    const loop = (timestamp: number) => {
      if (this.isDestroyed) return;

      const deltaMs = Math.min(timestamp - this.lastTimestamp, 100); // Prevent massive delta jumps on background tabs
      const deltaSec = deltaMs / 1000;
      this.lastTimestamp = timestamp;

      const width = this.canvas.width;
      const height = this.canvas.height;

      // Update and render active scene from timeline
      this.timelineManager.update(deltaSec, this.renderer, width, height);

      // Collect engine profile stats
      const stats = this.memoryTracker.sample(this.renderer);
      this.onStatsUpdate?.(stats);

      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  public destroy() {
    this.isDestroyed = true;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.timelineManager.dispose();
    this.assetManager.disposeAll();
    this.renderer.dispose();
  }
}
