import * as THREE from 'three';
import { EngineStats } from './types';

export class MemoryTracker {
  private lastTime: number = performance.now();
  private frameCount: number = 0;
  private fpsAccumulator: number = 0;
  private currentFps: number = 60;
  private currentFrameTime: number = 16.6;

  public sample(renderer: THREE.WebGLRenderer): EngineStats {
    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;
    this.currentFrameTime = delta;

    this.frameCount++;
    this.fpsAccumulator += delta;

    if (this.fpsAccumulator >= 500) {
      this.currentFps = Math.round((this.frameCount * 1000) / this.fpsAccumulator);
      this.frameCount = 0;
      this.fpsAccumulator = 0;
    }

    return {
      fps: this.currentFps,
      frameTimeMs: parseFloat(this.currentFrameTime.toFixed(2)),
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures
    };
  }

  public resetStats(renderer: THREE.WebGLRenderer) {
    renderer.info.reset();
  }
}
