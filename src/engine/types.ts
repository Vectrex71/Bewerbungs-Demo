import * as THREE from 'three';

export type DemoState = 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'ended';

export type AssetType = 'texture' | 'audio' | 'model' | 'shader';

export interface AssetDefinition {
  id: string;
  type: AssetType;
  url: string;
  sizeEstimateBytes?: number;
}

export interface EngineStats {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}

export interface DemoSceneContext {
  renderer: THREE.WebGLRenderer;
  width: number;
  height: number;
  aspectRatio: number;
  audioTime: number;
  sceneTime: number;
  globalTime: number;
  delta: number;
  bassIntensity?: number;
  snareIntensity?: number;
  frequencyData?: Uint8Array;
}

export interface DemoScene {
  id: string;
  name: string;
  startTime: number;    // In seconds
  duration: number;     // In seconds
  init: (renderer: THREE.WebGLRenderer, getAsset: <T = unknown>(id: string) => T | null) => Promise<void> | void;
  update: (context: DemoSceneContext) => void;
  render: (renderer: THREE.WebGLRenderer) => void;
  resize: (width: number, height: number) => void;
  reset?: () => void;
  dispose: () => void;
}
