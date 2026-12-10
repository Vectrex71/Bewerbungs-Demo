import * as THREE from 'three';
import { AssetDefinition } from './types';

export class AssetManager {
  private loadingManager: THREE.LoadingManager;
  private textureLoader: THREE.TextureLoader;
  private audioContext: AudioContext | null = null;
  private assets = new Map<string, unknown>();

  public onProgress?: (progress: number, itemUrl: string, loaded: number, total: number) => void;
  public onError?: (itemUrl: string) => void;
  public onLoad?: () => void;

  constructor() {
    this.loadingManager = new THREE.LoadingManager();
    this.textureLoader = new THREE.TextureLoader(this.loadingManager);

    this.loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      const progress = itemsTotal > 0 ? (itemsLoaded / itemsTotal) * 100 : 100;
      this.onProgress?.(progress, url, itemsLoaded, itemsTotal);
    };

    this.loadingManager.onError = (url) => {
      console.warn(`[AssetManager] Failed to load asset: ${url}`);
      this.onError?.(url);
    };

    this.loadingManager.onLoad = () => {
      this.onLoad?.();
    };
  }

  public setAudioContext(ctx: AudioContext) {
    this.audioContext = ctx;
  }

  public getAsset<T = unknown>(id: string): T | null {
    const item = this.assets.get(id);
    return (item as T) ?? null;
  }

  public hasAsset(id: string): boolean {
    return this.assets.has(id);
  }

  /**
   * Preload a list of assets defined in a manifest
   */
  public async preload(manifest: AssetDefinition[]): Promise<void> {
    if (manifest.length === 0) {
      this.onProgress?.(100, 'ready', 0, 0);
      this.onLoad?.();
      return;
    }

    const promises = manifest.map(async (def) => {
      try {
        switch (def.type) {
          case 'texture': {
            const texture = await this.loadTextureAsync(def.url);
            this.assets.set(def.id, texture);
            break;
          }
          case 'audio': {
            const buffer = await this.loadAudioAsync(def.url);
            this.assets.set(def.id, buffer);
            break;
          }
          case 'shader': {
            const shaderCode = await this.loadTextAsync(def.url);
            this.assets.set(def.id, shaderCode);
            break;
          }
          default: {
            console.warn(`[AssetManager] Unknown asset type: ${def.type}`);
          }
        }
      } catch (err) {
        console.warn(`[AssetManager] Asset ${def.id} at ${def.url} could not be loaded:`, err);
      }
    });

    await Promise.allSettled(promises);
  }

  private loadTextureAsync(url: string): Promise<THREE.Texture> {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          resolve(tex);
        },
        undefined,
        (err) => reject(err)
      );
    });
  }

  private async loadAudioAsync(url: string): Promise<AudioBuffer | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      
      const audioCtx = this.audioContext || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(arrayBuffer);
      return decoded;
    } catch (err) {
      console.warn(`[AssetManager] Audio load error for ${url}:`, err);
      return null;
    }
  }

  private async loadTextAsync(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  }

  /**
   * Safe disposal of all loaded textures and materials
   */
  public disposeAll() {
    this.assets.forEach((val) => {
      if (val && typeof val === 'object') {
        if ('dispose' in val && typeof (val as { dispose: () => void }).dispose === 'function') {
          (val as { dispose: () => void }).dispose();
        }
      }
    });
    this.assets.clear();
  }
}
