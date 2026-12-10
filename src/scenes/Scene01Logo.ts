import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DemoScene, DemoSceneContext } from '../engine/types';
import { SciFiTunnel } from './SciFiTunnel';
import { GlassCubeShowcase } from './GlassCubeShowcase';
import { OutroSynthekLogo } from './OutroSynthekLogo';

interface LoaderItem {
  char: string;
  isSpace: boolean;
  itemX: number;
  squareMesh: THREE.Mesh;
  letterMesh: THREE.Mesh | null;
  startTime: number;
  revealStartTime: number;
  zoomStartTime: number;
}

export class Scene01Logo implements DemoScene {
  public id = 'scene_01_logo';
  public name = 'Scene 01 - Synthek Logo & Watermark Transition';
  public startTime = 0;
  public duration = 178.5;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  // Dynamic Background Quad for Frosted Glass Shimmer
  private bgMesh: THREE.Mesh | null = null;
  private bgMaterial: THREE.ShaderMaterial | null = null;

  // Cinemascope Smoked Frosted Glass Bars & Volumetric Depth Shadows (für alle Szenen!)
  private topBarMesh: THREE.Mesh | null = null;
  private bottomBarMesh: THREE.Mesh | null = null;
  private glassMaterialTop: THREE.ShaderMaterial | null = null;
  private glassMaterialBottom: THREE.ShaderMaterial | null = null;
  private topShadowMesh: THREE.Mesh | null = null;
  private bottomShadowMesh: THREE.Mesh | null = null;
  private topShadowMat: THREE.ShaderMaterial | null = null;
  private bottomShadowMat: THREE.ShaderMaterial | null = null;

  // Logo Meshes and Materials
  private logoMesh: THREE.Mesh | null = null;
  private logoMaterial: THREE.ShaderMaterial | null = null;
  private logoTexture1: THREE.Texture | null = null;
  private logoTexture2: THREE.Texture | null = null;

  // Atmosphere & Cosmic Stars System
  private particlesMesh: THREE.Points | null = null;
  private particlesMaterial: THREE.ShaderMaterial | null = null;
  private particleCount: number = 800;
  private starInitPos: Float32Array = new Float32Array(0);
  private starCurPos: Float32Array = new Float32Array(0);
  private starDirs: Float32Array = new Float32Array(0);
  private starSpeeds: Float32Array = new Float32Array(0);
  private starScales: Float32Array = new Float32Array(0);

  // Squares and Letters Group
  private loaderGroup: THREE.Group | null = null;
  private items: LoaderItem[] = [];

  // Shared Geometries & Materials
  private squareGeo: THREE.PlaneGeometry | null = null;
  private squareMat: THREE.ShaderMaterial | null = null;
  private letterGeo: THREE.PlaneGeometry | null = null;
  private letterTextures: THREE.CanvasTexture[] = [];
  private letterMats: THREE.ShaderMaterial[] = [];

  // 7. Cyber Warp Rings Tunnel (ECKIGER Hexagon-Tunnel im satten GLOW-Design!)
  private warpRingsGroup: THREE.Group | null = null;
  private warpRings: THREE.Group[] = [];

  // 8. Synthek Cyber-Cube Artifact (LEUCHTENDER Neon-Kanten-Würfel mit Milchglas & Neon-Kristall)
  private coreGroup: THREE.Group | null = null;
  private cubeFacesMesh: THREE.Mesh | null = null;
  private cubeFacesMat: THREE.ShaderMaterial | null = null;
  private cubeEdgesGroup: THREE.Group | null = null;
  private cubeCoreMat: THREE.MeshBasicMaterial | null = null;
  private cubeGlowMat: THREE.MeshBasicMaterial | null = null;
  private coreSatellites: THREE.Mesh[] = [];
  private coreGeometries: THREE.BufferGeometry[] = [];
  private coreMaterials: THREE.Material[] = [];

  // 8b. Lotto-Trommel Silberne 3D-Kugeln im ersten Würfel:
  private lottoBallGroup: THREE.Group | null = null;
  private lottoBalls: {
    mesh: THREE.Mesh;
    radius: number;
    pos: THREE.Vector3;
    vel: THREE.Vector3;
  }[] = [];
  private lottoBallMat: THREE.ShaderMaterial | null = null;
  private lottoLastTime: number = 0;

  // 13b. Running Gag: Würfel-Sturz ins steigende Wasser (54.8s - 60.2s)
  private cubeWaterSplashMesh: THREE.Mesh | null = null;
  private cubeWaterSplashMat: THREE.ShaderMaterial | null = null;
  private cubeWaterSprayMesh: THREE.Points | null = null;
  private cubeWaterSprayMat: THREE.ShaderMaterial | null = null;
  private cubeWaterSprayVelocities: Float32Array | null = null;
  private cubeWaterSprayPositions: Float32Array | null = null;

  // 9. Cinematic Demoscene Typography Sequences
  private textMeshes: THREE.Mesh[] = [];
  private textMaterials: THREE.ShaderMaterial[] = [];
  private textTextures: THREE.CanvasTexture[] = [];
  private textTexturesDE: THREE.CanvasTexture[] = [];
  private textTexturesEN: THREE.CanvasTexture[] = [];
  private heroTitleMesh: THREE.Mesh | null = null;
  private heroTitleMat: THREE.ShaderMaterial | null = null;
  private heroTitleTex: THREE.Texture | null = null;
  private heroTitleTexDE: THREE.Texture | null = null;
  private heroTitleTexEN: THREE.Texture | null = null;
  private lang: 'de' | 'en' = 'de';

  // 11b. SYN-2027 Surrounding Cybernetic HUD, Equalizer & Energy Vortex (Fills empty surrounding space!)
  private synSurroundGroup: THREE.Group | null = null;
  private synHudMesh: THREE.Mesh | null = null;
  private synHudMat: THREE.ShaderMaterial | null = null;
  private synEqBars: THREE.Mesh[] = [];
  private synEqMats: THREE.ShaderMaterial[] = [];
  private synVortexMesh: THREE.Points | null = null;
  private synVortexMat: THREE.ShaderMaterial | null = null;
  private synVortexPositions: Float32Array = new Float32Array(0);
  private synVortexRadii: Float32Array = new Float32Array(0);
  private synVortexAngles: Float32Array = new Float32Array(0);
  private synVortexSpeeds: Float32Array = new Float32Array(0);

  // 15b. Cybercity Water Bottom-Right Equalizer ("NUR bei der Cybercity im Wasser unten rechts, OHNE Zahlen")
  private cyberWaterEqGroup: THREE.Group | null = null;
  private cyberWaterEqBars: THREE.Mesh[] = [];
  private cyberWaterEqMats: THREE.ShaderMaterial[] = [];
  private cyberWaterEqReflBars: THREE.Mesh[] = [];
  private cyberWaterEqReflMats: THREE.ShaderMaterial[] = [];
  private cyberWaterEqLevels: Float32Array = new Float32Array(20);

  // 12. Supernova Explosion at 53.0s (16 Grosse 3D Trümmer-Panels des Logos)
  private explosionFlashMesh: THREE.Mesh | null = null;
  private explosionFlashMat: THREE.ShaderMaterial | null = null;
  private shardGroup: THREE.Group | null = null;
  private shardMeshes: THREE.Mesh[] = [];
  private shardMaterials: THREE.ShaderMaterial[] = [];
  private shardInitPositions: THREE.Vector3[] = [];
  private shardVelocities: THREE.Vector3[] = [];
  private shardRotSpeeds: THREE.Vector3[] = [];

  // 13. Liquid Cyber-Mercury / Neon Water Flood & 3D Cybercity Reveal
  private liquidMesh: THREE.Mesh | null = null;
  private liquidMaterial: THREE.ShaderMaterial | null = null;
  private cyberCityTexture: THREE.Texture | null = null;

  // 14. Real 3D GLTF Text Scroller (German Scroller_D.gltf vs English Scroller_E.gltf)
  private gltfPivot: THREE.Group | null = null;
  private gltfTextGroup: THREE.Group | null = null;
  private gltfLetterMeshes: (THREE.Mesh | THREE.Group)[] = [];
  private gltfLetterInitY: number[] = [];
  private gltfReflectionPivot: THREE.Group | null = null;
  private gltfReflectionLetterMeshes: (THREE.Mesh | THREE.Group)[] = [];

  private gltfPivotDE: THREE.Group | null = null;
  private gltfTextGroupDE: THREE.Group | null = null;
  private gltfLetterMeshesDE: (THREE.Mesh | THREE.Group)[] = [];
  private gltfLetterInitYDE: number[] = [];
  private gltfReflectionPivotDE: THREE.Group | null = null;
  private gltfReflectionLetterMeshesDE: (THREE.Mesh | THREE.Group)[] = [];

  private gltfPivotEN: THREE.Group | null = null;
  private gltfTextGroupEN: THREE.Group | null = null;
  private gltfLetterMeshesEN: (THREE.Mesh | THREE.Group)[] = [];
  private gltfLetterInitYEN: number[] = [];
  private gltfReflectionPivotEN: THREE.Group | null = null;
  private gltfReflectionLetterMeshesEN: (THREE.Mesh | THREE.Group)[] = [];

  private gltfMaterial: THREE.MeshStandardMaterial | null = null;
  private gltfReflectionMaterial: THREE.MeshStandardMaterial | null = null;
  private twisterMesh: THREE.Mesh | null = null;
  private twisterMaterial: THREE.ShaderMaterial | null = null;

  // 16. AMIGA BOING BALL & WASSER-SPIEGELUNG
  private boingBallGroup: THREE.Group | null = null;
  private boingBallMesh: THREE.Mesh | null = null;
  private boingBallMat: THREE.ShaderMaterial | null = null;
  private boingBallReflectionGroup: THREE.Group | null = null;
  private boingBallReflectionMesh: THREE.Mesh | null = null;
  private boingBallReflectionMat: THREE.ShaderMaterial | null = null;
  private boingSplashMesh: THREE.Mesh | null = null;
  private boingSplashMat: THREE.ShaderMaterial | null = null;
  private boingSprayMesh: THREE.Points | null = null;
  private boingSprayMat: THREE.ShaderMaterial | null = null;
  private boingSprayVelocities: Float32Array | null = null;
  private boingSprayPositions: Float32Array | null = null;
  private gltfShader: THREE.WebGLProgramParametersWithUniforms | null = null;
  private gltfReflectionShader: THREE.WebGLProgramParametersWithUniforms | null = null;

  // 20. End Sky Demoscene Tributes (ab 88.8s)
  private tributeHeaderTex: THREE.CanvasTexture | null = null;
  private tributeHeaderTexDE: THREE.CanvasTexture | null = null;
  private tributeHeaderTexEN: THREE.CanvasTexture | null = null;
  private tributeHeaderMat: THREE.ShaderMaterial | null = null;
  private tributeHeaderMesh: THREE.Mesh | null = null;
  private tributeGroupTextures: THREE.CanvasTexture[] = [];
  private tributeGroupTexturesDE: THREE.CanvasTexture[] = [];
  private tributeGroupTexturesEN: THREE.CanvasTexture[] = [];
  private tributeFinalTexture: THREE.CanvasTexture | null = null;
  private tributeFinalTextureDE: THREE.CanvasTexture | null = null;
  private tributeFinalTextureEN: THREE.CanvasTexture | null = null;
  private tributeGroupMat: THREE.ShaderMaterial | null = null;
  private tributeGroupMesh: THREE.Mesh | null = null;
  private tributeBeamMat: THREE.ShaderMaterial | null = null;
  private tributeBeamMesh: THREE.Mesh | null = null;
  private lastSceneTime = 0;
  private warpDist = 0;

  // 21. Real 3D Parallax Sky Starfield (86.2s - 117.0s) - Twinkling multi-size point stars matching the demo style!
  private skyStarsMesh: THREE.Points | null = null;
  private skyStarsMat: THREE.ShaderMaterial | null = null;
  private skyStarLinesMesh: THREE.LineSegments | null = null;
  private skyStarLinesGeo: THREE.BufferGeometry | null = null;
  private skyStarLinesMat: THREE.LineBasicMaterial | null = null;
  private skyStarLinePosArr: Float32Array = new Float32Array(0);
  private skyStarLineColArr: Float32Array = new Float32Array(0);
  private skyStarCount: number = 550;
  private skyStarInitPos: Float32Array = new Float32Array(0);
  private skyStarScales: Float32Array = new Float32Array(0);
  private skyStarSpeeds: Float32Array = new Float32Array(0);
  private skyStarForwardDist: number = 0;
  private lastStarSceneTime: number = 0;

  // 22. Authentic 3D Sci-Fi Corridor & Shadow Casting (ab 117.0s nach dem Blitz)
  private sciFiTunnel: SciFiTunnel | null = null;
  // 23. Authentic 3D Glass Cube with 6 PNG faces & Snare camera rotation (ab 154.5s)
  private glassCubeShowcase: GlassCubeShowcase | null = null;
  // 24. Authentic Rubber-Bounce SynthekLogo Finale (ab 169.65s zu Ton 1 & Ton 2)
  private outroSynthekLogo: OutroSynthekLogo | null = null;
  private currentSceneTime: number = 0;

  constructor() {
    this.scene = new THREE.Scene();
    const initialAspect = typeof window !== 'undefined' ? (window.innerWidth / Math.max(1, window.innerHeight)) : (16 / 9);
    this.camera = new THREE.PerspectiveCamera(45, initialAspect, 0.1, 400);
    this.camera.position.set(0, 0, 5.2);
    this.scene.add(this.camera);
  }

  public async init(_renderer: THREE.WebGLRenderer, getAsset: <T = unknown>(id: string) => T | null): Promise<void> {
    // 1. Dynamic Generative Volumetric Background (depth = -3.5, panoramic width for 21:9 & ultrawide)
    const bgGeo = new THREE.PlaneGeometry(55, 25);
    this.bgMaterial = new THREE.ShaderMaterial({
      transparent: false,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        u_time: { value: 0 },
        u_fadeIn: { value: 0 },
        u_audioPulse: { value: 0 },
        u_flash: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_fadeIn;
        uniform float u_audioPulse;
        uniform float u_flash;
        varying vec2 vUv;

        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          p.x *= 16.0 / 9.0;

          float t = u_time * 0.28;

          // Undulating light waves
          float w1 = sin(p.x * 1.6 + t + sin(p.y * 2.2 + t * 0.6));
          float w2 = cos(p.y * 1.5 - t * 0.8 + cos(p.x * 1.8 + t * 0.4));
          float w3 = sin((p.x + p.y) * 1.1 + t * 0.5);
          float waves = (w1 + w2 + w3) / 3.0;
          float waveNorm = waves * 0.5 + 0.5;

          // Volumetric diagonal beam
          float beam = smoothstep(0.45, 0.0, abs(p.x * 0.45 - p.y * 0.75 + sin(t * 0.4) * 0.8));

          // Soft vignette
          float dist = length(p * vec2(0.7, 0.95));
          float vignette = smoothstep(1.7, 0.35, dist);

          vec3 colBase = vec3(0.045, 0.055, 0.08);
          vec3 colMid = vec3(0.09, 0.14, 0.22);
          vec3 colCrest = vec3(0.18, 0.28, 0.42);
          vec3 colEnergy = vec3(0.25, 0.45, 0.65) * (0.8 + u_audioPulse * 0.6);

          vec3 col = mix(colBase, colMid, waveNorm);
          col += colCrest * pow(waveNorm, 2.5) * 0.7;
          col += colEnergy * beam * 0.55;
          col *= vignette;

          float scan = sin(vUv.y * 420.0) * 0.035;
          col += scan * col;

          // Impact Flash right as the last letter vanishes (bright cyan-white supernova burst)
          vec3 flashColor = vec3(0.85, 0.95, 1.0);
          col = mix(col, flashColor, clamp(u_flash * 0.88, 0.0, 1.0));
          col += flashColor * u_flash * 0.6;

          gl_FragColor = vec4(col * u_fadeIn, 1.0);
        }
      `
    });
    this.bgMesh = new THREE.Mesh(bgGeo, this.bgMaterial);
    this.bgMesh.position.set(0, 0, -3.5);
    this.scene.add(this.bgMesh);

    // 2. Cinemascope Matte Black Bars (Absoluter Barriere-Rahmen zur Bühne, renderOrder: 9999)
    // Riesige Geometrie (50.0 x 10.0), damit beim Kippen nach links absolut KEIN Hintergrund freigegeben wird!
    const barHeight = 10.0;
    const barWidth = 50.0;
    const barGeo = new THREE.PlaneGeometry(barWidth, barHeight);

    // Top Bar Material (Charcoal/Schwarz mit 1px feiner weißer Trennlinie an der Unterkante)
    this.glassMaterialTop = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_fadeIn: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_fadeIn;

        void main() {
          vec3 col = vec3(0.08, 0.09, 0.11);
          float alpha = u_fadeIn;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    this.topBarMesh = new THREE.Mesh(barGeo, this.glassMaterialTop);
    this.topBarMesh.renderOrder = 9999; // Immer ganz oben!
    this.topBarMesh.position.set(0, 9.274, -5.15);
    this.camera.add(this.topBarMesh);

    // Bottom Bar Material (Reines, edles Charcoal/Schwarz ohne Trennlinie)
    this.glassMaterialBottom = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_fadeIn: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_fadeIn;

        void main() {
          vec3 col = vec3(0.08, 0.09, 0.11);
          float alpha = u_fadeIn;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    this.bottomBarMesh = new THREE.Mesh(barGeo, this.glassMaterialBottom);
    this.bottomBarMesh.renderOrder = 9999; // Immer ganz oben!
    this.bottomBarMesh.position.set(0, -9.274, -5.15);
    this.camera.add(this.bottomBarMesh);

    // 2b. Weicher Cinemascope-Schattenwurf oben & unten ins Bild (für epische Raumtiefe in allen Szenen!)
    const shadowHeight = 0.55; // Reicht weich ins Bild hinein
    const shadowGeo = new THREE.PlaneGeometry(barWidth, shadowHeight);

    this.topShadowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_fadeIn: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_fadeIn;
        void main() {
          // vUv.y = 1.0 ist an der Bar-Kante, 0.0 läuft weich in die Szene aus
          float shadow = pow(vUv.y, 2.0) * 0.76 * u_fadeIn;
          gl_FragColor = vec4(0.0, 0.0, 0.0, shadow);
        }
      `
    });
    this.topShadowMesh = new THREE.Mesh(shadowGeo, this.topShadowMat);
    this.topShadowMesh.renderOrder = 9998; // Direkt unter den Cinemascope-Balken, über allen Szenen!
    this.topShadowMesh.position.set(0, 9.274, -5.145);
    this.camera.add(this.topShadowMesh);

    this.bottomShadowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_fadeIn: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_fadeIn;
        void main() {
          // vUv.y = 0.0 ist an der Bar-Kante, 1.0 läuft weich in die Szene aus
          float shadow = pow(1.0 - vUv.y, 2.0) * 0.76 * u_fadeIn;
          gl_FragColor = vec4(0.0, 0.0, 0.0, shadow);
        }
      `
    });
    this.bottomShadowMesh = new THREE.Mesh(shadowGeo, this.bottomShadowMat);
    this.bottomShadowMesh.renderOrder = 9998;
    this.bottomShadowMesh.position.set(0, -9.274, -5.145);
    this.camera.add(this.bottomShadowMesh);

    // 3. Load Logo Texture 1 (Hero 3D) & Logo Texture 2 (Watermark 2D)
    // HJ-WuethrichLogo.png (gross) & HJ-WuethrichLogo2.png / HJ-Wuethrich2.png (klein)
    let texture1 = getAsset<THREE.Texture>('tex_hj_logo');
    if (!texture1) {
      const loader = new THREE.TextureLoader();
      texture1 = await new Promise<THREE.Texture>((resolve) => {
        loader.load(
          '/assets/textures/HJ-WuethrichLogo.png',
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
          },
          undefined,
          () => {
            loader.load('/assets/HJ-WuethrichLogo.png', (fallbackTex) => {
              fallbackTex.colorSpace = THREE.SRGBColorSpace;
              resolve(fallbackTex);
            });
          }
        );
      });
    }
    this.logoTexture1 = texture1;

    let texture2 = getAsset<THREE.Texture>('tex_hj_logo2');
    if (!texture2) {
      const loader = new THREE.TextureLoader();
      texture2 = await new Promise<THREE.Texture>((resolve) => {
        loader.load(
          '/assets/textures/HJ-WuethrichLogo2.png',
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
          },
          undefined,
          () => {
            loader.load(
              '/assets/textures/HJ-Wuethrich2.png',
              (fallbackTex) => {
                fallbackTex.colorSpace = THREE.SRGBColorSpace;
                resolve(fallbackTex);
              },
              undefined,
              () => {
                loader.load('/assets/HJ-WuethrichLogo2.png', (fallbackTex2) => {
                  fallbackTex2.colorSpace = THREE.SRGBColorSpace;
                  resolve(fallbackTex2);
                });
              }
            );
          }
        );
      });
    }
    this.logoTexture2 = texture2;

    // Load Cybercity Horizon Texture (Cybercity.jpg)
    let cityTex = getAsset<THREE.Texture>('tex_cybercity');
    if (!cityTex) {
      const loader = new THREE.TextureLoader();
      try {
        cityTex = await new Promise<THREE.Texture>((resolve) => {
          loader.load(
            '/assets/textures/Cybercity.jpg',
            (tex) => {
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.wrapS = THREE.MirroredRepeatWrapping;
              tex.wrapT = THREE.ClampToEdgeWrapping;
              resolve(tex);
            },
            undefined,
            () => {
              resolve(null as unknown as THREE.Texture);
            }
          );
        });
      } catch {
        cityTex = null;
      }
    }
    this.cyberCityTexture = cityTex;

    // 4. Logo Quad with Morphing Texture & Glanzeffekt (depth = 0.25, in front of glass bar!)
    // 1024 x 295 -> Aspect Ratio ~3.471
    const logoAspect = 1024 / 295;
    const quadWidth = 3.9;
    const quadHeight = quadWidth / logoAspect;
    const geometry = new THREE.PlaneGeometry(quadWidth, quadHeight, 32, 32);

    this.logoMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false, // Immer VOR den Cinemascope-Balken!
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture1: { value: this.logoTexture1 },
        u_texture2: { value: this.logoTexture2 },
        u_blendLogo: { value: 0.0 },
        u_tilt: { value: 1.0 },
        u_time: { value: 0 },
        u_fadeIn: { value: 0 },
        u_aspect: { value: 640 / 480 },
        u_audioPulse: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        uniform float u_time;
        uniform float u_audioPulse;
        uniform float u_tilt;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          
          vec3 pos = position;
          // 3D breathing wave flattens to completely flat 0.0 when u_tilt goes to 0
          pos.z += sin(pos.x * 2.0 + u_time * 1.5) * 0.025 * (1.0 + u_audioPulse * 0.5) * u_tilt;
          
          vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
          vWorldPos = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D u_texture1;
        uniform sampler2D u_texture2;
        uniform float u_blendLogo;
        uniform float u_tilt;
        uniform float u_time;
        uniform float u_fadeIn;
        uniform float u_audioPulse;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;

        void main() {
          vec4 col1 = texture2D(u_texture1, vUv);
          vec4 col2 = texture2D(u_texture2, vUv);
          vec4 texColor = mix(col1, col2, u_blendLogo);

          // Clean border clipping: guarantees zero edge bleeding or stray border lines
          if (vUv.y > 0.985 || vUv.y < 0.015 || texColor.a < 0.05) {
            discard;
          }

          float alpha = texColor.a * u_fadeIn;
          if (alpha < 0.001) {
            discard;
          }

          vec3 baseColor = texColor.rgb;

          // Specular Gloss / Glanzeffekt sweep
          float sweepPeriod = 4.2;
          float sweepPos = mod(u_time * 0.6, sweepPeriod) - 1.0;
          float sweepCoord = (vUv.x + vUv.y * 0.5) * 0.7;
          float sheenDist = abs(sweepCoord - sweepPos);
          float sheen = smoothstep(0.18, 0.0, sheenDist) * 0.55;

          float sheen2 = smoothstep(0.04, 0.0, abs(sweepCoord - sweepPos - 0.08)) * 0.4;
          float totalSheen = sheen + sheen2;

          vec3 sheenColor = vec3(0.85, 0.95, 1.0) * totalSheen;

          // Rim lighting
          float rim = 1.0 - max(dot(vec3(0.0, 0.0, 1.0), vNormal), 0.0);
          vec3 rimColor = vec3(0.15, 0.35, 0.6) * pow(rim, 2.0);

          vec3 finalColor = baseColor + sheenColor + rimColor;
          // Audio pulse only during hero intro; once landed (u_tilt=0), strictly Glanzeffekt only
          finalColor += baseColor * (u_audioPulse * 0.2 * u_tilt);

          gl_FragColor = vec4(finalColor, alpha);
        }
      `
    });

    this.logoMesh = new THREE.Mesh(geometry, this.logoMaterial);
    // Well-balanced hero size (centered, natural breathing room, comfortable distance above subtitle)
    this.logoMesh.position.set(0.0, 0.35, 0.35);
    this.logoMesh.scale.set(1.08, 1.08, 1.0);
    this.logoMesh.renderOrder = 10000; // Höher als Cinemascope-Balken (9999), damit Logo IMMER davor liegt!
    this.scene.add(this.logoMesh);

    // 5. Complete continuous loader bar ("WO KREATIVITÄT AUF TECHNOLOGIE TRIFFT" / "WHERE CREATIVITY MEETS TECHNOLOGY")
    const itemWidth = 0.122;
    const itemHeight = 0.155;

    this.loaderGroup = new THREE.Group();
    this.loaderGroup.position.set(0.0, -0.48, 0.20);
    this.loaderGroup.renderOrder = 10020; // IM LAYER ÜBER DEN CINEMASCOPE-BALKEN (9999)!
    this.scene.add(this.loaderGroup);

    this.squareGeo = new THREE.PlaneGeometry(itemWidth, itemHeight);
    this.letterGeo = new THREE.PlaneGeometry(itemWidth, itemHeight);

    // Pure solid white squares (NO GLOW)
    this.squareMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {},
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);
        }
      `
    });

    this.buildLoaderPhrase(this.lang === 'en' ? "WHERE CREATIVITY MEETS TECHNOLOGY" : "WO KREATIVITÄT AUF TECHNOLOGIE TRIFFT");

    // 6. Glowing Cosmic Stars & Warp System (850 Sterne, 100% gleichmäßig verteilt)
    this.particleCount = 850;
    const count = this.particleCount;
    this.starInitPos = new Float32Array(count * 3);
    this.starCurPos = new Float32Array(count * 3);
    this.starDirs = new Float32Array(count * 3);
    this.starSpeeds = new Float32Array(count);
    this.starScales = new Float32Array(count);

    const initBx = 26.0;
    const initBy = 15.0;
    const zMin = -22.0;
    const zSpan = 26.0;

    const nx = 17;
    const ny = 10;
    const nz = 5;

    let idx = 0;
    for (let iz = 0; iz < nz; iz++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let ix = 0; ix < nx; ix++) {
          if (idx >= count) break;

          // Stratified Blue-Noise Jitter: Garantiert perfekte, lückenlose Abdeckung aller Quadranten (kein Loch unten rechts!)
          const rx = (ix + 0.12 + Math.random() * 0.76) / nx;
          const ry = (iy + 0.12 + Math.random() * 0.76) / ny;
          const rz = (iz + 0.12 + Math.random() * 0.76) / nz;

          const x = (rx - 0.5) * initBx;
          const y = (ry - 0.5) * initBy;
          const z = zMin + rz * zSpan;

          this.starInitPos[idx * 3 + 0] = x;
          this.starInitPos[idx * 3 + 1] = y;
          this.starInitPos[idx * 3 + 2] = z;

          this.starCurPos[idx * 3 + 0] = x;
          this.starCurPos[idx * 3 + 1] = y;
          this.starCurPos[idx * 3 + 2] = z;

          this.starSpeeds[idx] = 0.75 + Math.random() * 0.5;
          this.starScales[idx] = 0.8 + Math.random() * 1.2;
          idx++;
        }
      }
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(this.starCurPos, 3));
    particleGeo.setAttribute('a_scale', new THREE.BufferAttribute(this.starScales, 1));

    this.particlesMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_time: { value: 0 },
        u_alpha: { value: 0 },
        u_glowIntensity: { value: 1.0 },
        u_pointSize: { value: 1.1 } // 50% of previous size for fine, brilliant starry look
      },
      vertexShader: `
        attribute float a_scale;
        varying float vScale;
        varying vec3 vWorldPos;
        uniform float u_pointSize;

        void main() {
          vScale = a_scale;
          vWorldPos = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = u_pointSize * a_scale * (240.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        uniform float u_glowIntensity;
        uniform float u_time;
        varying float vScale;
        varying vec3 vWorldPos;

        void main() {
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;

          // Radiant white star core
          float core = smoothstep(0.25, 0.0, r);
          // Ethereal neon cyan halo / bloom
          float halo = pow(max(0.0, 1.0 - r), 1.9);

          // Dynamic cosmic twinkling and pulsar flares
          float seed = sin(vWorldPos.x * 11.3 + vWorldPos.y * 7.7 + vWorldPos.z * 13.9);
          float twinkle = sin(u_time * 3.5 + seed * 6.28) * 0.35 + 0.65;
          float flare = pow(max(0.0, sin(u_time * 2.2 + seed * 9.0)), 6.0) * 0.7;

          vec3 coreCol = vec3(1.0, 1.0, 1.0);
          vec3 neonCyan = vec3(0.20, 0.80, 1.0);
          vec3 col = coreCol * core * (1.8 + flare) + neonCyan * halo * u_glowIntensity * twinkle;

          float a = (core + halo * 0.9) * u_alpha * (0.85 + twinkle * 0.15 + flare * 0.35);
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }
      `
    });

    this.particlesMesh = new THREE.Points(particleGeo, this.particlesMaterial);
    this.scene.add(this.particlesMesh);

    // 7. Cyber Warp Rings Tunnel (ECKIGER Hexagon-Tunnel im satten GLOW-Design!)
    this.warpRingsGroup = new THREE.Group();
    this.warpRingsGroup.visible = false;
    this.scene.add(this.warpRingsGroup);

    const ringCount = 16;
    const ringSegments = 6; // EXAKT 6 GERADE SEITEN (Hexagon) - Absolut ECKIG, keine Blume!
    const ringRadius = 4.8;
    const ringPts: THREE.Vector3[] = [];
    for (let j = 0; j <= ringSegments; j++) {
      const angle = (j / ringSegments) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius, 0));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);

    // Äußere und innere Geometrien für den volumetrischen Hexagon-Glow
    const ringPtsOuter: THREE.Vector3[] = [];
    const rOuter = ringRadius * 1.022;
    for (let j = 0; j <= ringSegments; j++) {
      const angle = (j / ringSegments) * Math.PI * 2;
      ringPtsOuter.push(new THREE.Vector3(Math.cos(angle) * rOuter, Math.sin(angle) * rOuter, 0));
    }
    const ringGeoOuter = new THREE.BufferGeometry().setFromPoints(ringPtsOuter);

    const ringPtsInner: THREE.Vector3[] = [];
    const rInner = ringRadius * 0.978;
    for (let j = 0; j <= ringSegments; j++) {
      const angle = (j / ringSegments) * Math.PI * 2;
      ringPtsInner.push(new THREE.Vector3(Math.cos(angle) * rInner, Math.sin(angle) * rInner, 0));
    }
    const ringGeoInner = new THREE.BufferGeometry().setFromPoints(ringPtsInner);

    const ringCornerGeo = new THREE.SphereGeometry(0.065, 8, 8);
    this.coreGeometries.push(ringGeo, ringGeoOuter, ringGeoInner, ringCornerGeo);

    for (let r = 0; r < ringCount; r++) {
      const ringGrp = new THREE.Group();

      // 1. Scharfer, intensiver Laser-Hexagon-Kern
      const coreMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(0xdfffff),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const coreLine = new THREE.LineLoop(ringGeo, coreMat);

      // 2. Weite, leuchtende Neon-Cyan-Aura (Mitte)
      const midMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(0x00e5ff),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const midLine = new THREE.LineLoop(ringGeo, midMat);

      // 3. Äußere und innere Halo-Bänder (Tiefen-Glow)
      const haloMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(0x0077ff),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const outLine = new THREE.LineLoop(ringGeoOuter, haloMat);
      const inLine = new THREE.LineLoop(ringGeoInner, haloMat);

      // 4. Leuchtende Eck-Junction-Nodes an den 6 Ecken des Hexagons
      const cornerMat = new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      for (let j = 0; j < ringSegments; j++) {
        const cMesh = new THREE.Mesh(ringCornerGeo, cornerMat);
        cMesh.position.copy(ringPts[j]);
        ringGrp.add(cMesh);
      }

      this.coreMaterials.push(coreMat, midMat, haloMat, cornerMat);
      ringGrp.add(coreLine, midLine, outLine, inLine);

      ringGrp.userData = { mats: [coreMat, midMat, haloMat, cornerMat] };
      ringGrp.position.z = -28.0 + r * (34.0 / ringCount);
      this.warpRings.push(ringGrp);
      this.warpRingsGroup.add(ringGrp);
    }

    // 8. Synthek Cyber-Cube 3D Artifact (Perspektivischer Milchglas- & Neon-Kanten-Würfel)
    this.coreGroup = new THREE.Group();
    this.coreGroup.position.set(0, 0, -6.5);
    this.coreGroup.renderOrder = 500; // Immer strikt HINTER den Cinemascope-Balken (9999)!
    this.coreGroup.visible = false;
    this.scene.add(this.coreGroup);

    // WÜRFEL: 12 echte, leuchtende Neon-Zylinder-Röhren mit sattem Glow
    const S = 2.15;
    const h = S / 2; // 1.075
    this.cubeEdgesGroup = new THREE.Group();
    this.cubeEdgesGroup.renderOrder = 505;
    this.coreGroup.add(this.cubeEdgesGroup);

    // Röhren-Geometrien:
    const coreCylGeo = new THREE.CylinderGeometry(0.024, 0.024, S, 8);
    const glowCylGeo = new THREE.CylinderGeometry(0.082, 0.082, S, 12);
    const cornerCoreGeo = new THREE.SphereGeometry(0.038, 8, 8);
    const cornerGlowGeo = new THREE.SphereGeometry(0.092, 8, 8);
    this.coreGeometries.push(coreCylGeo, glowCylGeo, cornerCoreGeo, cornerGlowGeo);

    // 1. Milchglas-Flächen des Würfels mit echter 3D-Perspektive & Glanz-Highlights (kein Necker-Cube / Ortho-Flip!)
    const glassBoxGeo = new THREE.BoxGeometry(S * 0.985, S * 0.985, S * 0.985);
    this.coreGeometries.push(glassBoxGeo);

    this.cubeFacesMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        u_opacity: { value: 0 },
        u_audioKick: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec2 vUv;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_opacity;
        uniform float u_audioKick;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec2 vUv;

        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPos);

          // Echter perspektivischer Fresnel-Lichtschimmer von vorn
          float NdotV = max(0.0, dot(n, v));
          float fresnel = pow(1.0 - NdotV, 2.2);

          // Plastisches diffuses Licht (milchige Tiefenstreuung)
          vec3 lightDir = normalize(vec3(0.5, 0.8, 1.2));
          float diffuse = max(0.25, dot(n, lightDir)) * 0.5 + 0.5;

          // Echter Glanzpunkt (Specular Highlight) auf den Vorderflächen zur Kamera:
          // Sorgt dafür, dass die Vorderseite unmissverständlich als VORNE wahrgenommen wird
          vec3 halfVec = normalize(lightDir + v);
          float spec = pow(max(0.0, dot(n, halfVec)), 24.0) * 0.70;

          // Helles, edles, transparentes Milchglas mit echter Raumtiefe
          vec3 milkBase = vec3(0.08, 0.28, 0.55) * diffuse;
          vec3 frostSheen = vec3(0.50, 0.92, 1.0);

          // Mattierter Glanzrand auf jeder Scheibe
          vec2 edgeDist = abs(vUv - 0.5) * 2.0;
          float borderSheen = smoothstep(0.70, 0.98, max(edgeDist.x, edgeDist.y)) * 0.35;

          vec3 glassCol = (mix(milkBase, frostSheen, fresnel * 0.70 + borderSheen) + spec) * (1.0 + u_audioKick * 0.35);

          // ECHTE ELEGANTE TRANSPARENZ: Glasklare Durchsicht im Zentrum (~0.15-0.25), schimmernde Ränder & Glanzkanten
          float alpha = clamp((0.15 + fresnel * 0.35 + borderSheen * 0.20 + spec * 0.35) * u_opacity, 0.0, 1.0);

          gl_FragColor = vec4(glassCol, alpha);
        }
      `
    });
    this.coreMaterials.push(this.cubeFacesMat);
    this.cubeFacesMesh = new THREE.Mesh(glassBoxGeo, this.cubeFacesMat);
    this.cubeFacesMesh.renderOrder = 515;
    this.coreGroup.add(this.cubeFacesMesh);

    // Materialien für die Würfelkanten mit echter 3D-Tiefenordnung (Perspective Depth Test):
    this.cubeCoreMat = new THREE.MeshBasicMaterial({
      color: 0xafffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: true,
      depthTest: true
    });
    this.cubeGlowMat = new THREE.MeshBasicMaterial({
      color: 0x00d8ff,
      transparent: true,
      opacity: 0.40,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true
    });
    this.coreMaterials.push(this.cubeCoreMat, this.cubeGlowMat);

    // 4 Kanten parallel zu X (Rotation um Z um 90 Grad):
    const xOffsets = [
      [0, -h, -h],
      [0, -h,  h],
      [0,  h, -h],
      [0,  h,  h],
    ];
    for (const [cx, cy, cz] of xOffsets) {
      const cMesh = new THREE.Mesh(coreCylGeo, this.cubeCoreMat);
      cMesh.position.set(cx, cy, cz);
      cMesh.rotation.z = Math.PI / 2;
      const gMesh = new THREE.Mesh(glowCylGeo, this.cubeGlowMat);
      gMesh.position.set(cx, cy, cz);
      gMesh.rotation.z = Math.PI / 2;
      this.cubeEdgesGroup.add(cMesh, gMesh);
    }

    // 4 Kanten parallel zu Y:
    const yOffsets = [
      [-h, 0, -h],
      [-h, 0,  h],
      [ h, 0, -h],
      [ h, 0,  h],
    ];
    for (const [cx, cy, cz] of yOffsets) {
      const cMesh = new THREE.Mesh(coreCylGeo, this.cubeCoreMat);
      cMesh.position.set(cx, cy, cz);
      const gMesh = new THREE.Mesh(glowCylGeo, this.cubeGlowMat);
      gMesh.position.set(cx, cy, cz);
      this.cubeEdgesGroup.add(cMesh, gMesh);
    }

    // 4 Kanten parallel zu Z (Rotation um X um 90 Grad):
    const zOffsets = [
      [-h, -h, 0],
      [-h,  h, 0],
      [ h, -h, 0],
      [ h,  h, 0],
    ];
    for (const [cx, cy, cz] of zOffsets) {
      const cMesh = new THREE.Mesh(coreCylGeo, this.cubeCoreMat);
      cMesh.position.set(cx, cy, cz);
      cMesh.rotation.x = Math.PI / 2;
      const gMesh = new THREE.Mesh(glowCylGeo, this.cubeGlowMat);
      gMesh.position.set(cx, cy, cz);
      gMesh.rotation.x = Math.PI / 2;
      this.cubeEdgesGroup.add(cMesh, gMesh);
    }

    // 8 leuchtende Eckknoten (Corners)
    for (let ix = -1; ix <= 1; ix += 2) {
      for (let iy = -1; iy <= 1; iy += 2) {
        for (let iz = -1; iz <= 1; iz += 2) {
          const cMesh = new THREE.Mesh(cornerCoreGeo, this.cubeCoreMat);
          cMesh.position.set(ix * h, iy * h, iz * h);
          const gMesh = new THREE.Mesh(cornerGlowGeo, this.cubeGlowMat);
          gMesh.position.set(ix * h, iy * h, iz * h);
          this.cubeEdgesGroup.add(cMesh, gMesh);
        }
      }
    }

    // Satellite nodes orbiting
    const satGeo = new THREE.SphereGeometry(0.08, 8, 8);
    this.coreGeometries.push(satGeo);
    const satMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false
    });
    this.coreMaterials.push(satMat);

    // 8b. Lotto-Trommel: 4 Glänzende Silberne 3D-Kugeln im Inneren des ersten Würfels
    this.lottoBallGroup = new THREE.Group();
    this.lottoBallGroup.renderOrder = 10025;
    this.coreGroup.add(this.lottoBallGroup);

    this.lottoBallMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        u_opacity: { value: 0 },
        u_audioKick: { value: 0 },
        u_time: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_opacity;
        uniform float u_audioKick;
        uniform float u_time;
        varying vec3 vNormal;
        varying vec3 vViewPos;

        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPos);
          vec3 r = reflect(-v, n);

          // Hochglanz poliertes Chrom / Silber:
          vec3 silverBase = vec3(0.78, 0.82, 0.88);

          // Scharfe metallische Horizont- & Studio-Reflexionen:
          float stripe1 = smoothstep(0.4, 0.9, sin(r.y * 5.0 + r.x * 3.0 + u_time * 0.5));
          float stripe2 = smoothstep(0.7, 0.98, cos(r.z * 4.0 - r.y * 2.0));
          vec3 studioRefl = mix(silverBase * 0.72, vec3(0.97, 0.98, 1.0), stripe1 * 0.45 + stripe2 * 0.35);

          // Fresnel-Chrom-Glanz an der Silhouette:
          float fresnel = pow(1.0 - max(0.0, dot(n, v)), 3.2);
          vec3 silverCol = mix(studioRefl, vec3(1.0, 1.0, 1.0), fresnel * 0.85);

          // Zwei intensive Specular-Lichtpunkte (Key-Light & Rim-Fill):
          vec3 l1 = normalize(vec3(0.65, 0.95, 0.85));
          vec3 h1 = normalize(l1 + v);
          float spec1 = pow(max(0.0, dot(n, h1)), 64.0);

          vec3 l2 = normalize(vec3(-0.85, -0.4, 0.6));
          vec3 h2 = normalize(l2 + v);
          float spec2 = pow(max(0.0, dot(n, h2)), 28.0);

          // Neon-Cyan Widerschein von den leuchtenden Würfelkanten:
          vec3 neonCyanTint = vec3(0.2, 0.85, 1.0) * pow(fresnel, 2.0) * 0.45;
          silverCol += neonCyanTint;

          silverCol += vec3(1.0, 1.0, 1.0) * spec1 * 1.8;
          silverCol += vec3(0.65, 0.9, 1.0) * spec2 * 0.7;
          silverCol *= (1.0 + u_audioKick * 0.35);

          gl_FragColor = vec4(silverCol, u_opacity);
        }
      `
    });
    this.coreMaterials.push(this.lottoBallMat);

    // 4 silberne Kugeln mit leicht variierendem Radius für organische Lotto-Trommel-Optik
    const ballRadii = [0.21, 0.19, 0.22, 0.195];
    const ballInitPos = [
      new THREE.Vector3(-0.24, -0.82, -0.12),
      new THREE.Vector3(0.18, -0.82, -0.18),
      new THREE.Vector3(-0.06, -0.82, 0.22),
      new THREE.Vector3(0.22, -0.82, 0.14),
    ];
    this.lottoBalls = [];
    for (let i = 0; i < 4; i++) {
      const r = ballRadii[i];
      const geo = new THREE.SphereGeometry(r, 28, 28);
      this.coreGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, this.lottoBallMat);
      mesh.renderOrder = 10025;
      this.lottoBallGroup.add(mesh);
      this.lottoBalls.push({
        mesh,
        radius: r,
        pos: ballInitPos[i].clone(),
        vel: new THREE.Vector3(0, 0, 0)
      });
    }

    // 9. Setup Sci-Fi Storyline Typography Sequences (In-Flight Texts)
    const textLinesDE = [
      { main: 'HALLO, ICH BIN HANSJÜRG WÜTHRICH', sub: 'TECH ENTHUSIAST & DIGITAL CREATOR' },
      { main: 'LEIDENSCHAFT FÜR INNOVATION', sub: 'MODERNER CODE // KREATIVE VISUALS' },
      { main: 'VOM KONZEPT ZUM ERGEBNIS', sub: 'WEB-APPS // 3D DESIGNS // SOCIAL CONTENT' },
      { main: 'WILLKOMMEN IN MEINER WELT', sub: 'BEREIT FÜR MEHR // SYSTEM BEREIT' },
    ];

    const textLinesEN = [
      { main: 'HELLO, I AM HANSJÜRG WÜTHRICH', sub: 'TECH ENTHUSIAST & DIGITAL CREATOR' },
      { main: 'PASSION FOR INNOVATION', sub: 'MODERN CODE // CREATIVE VISUALS' },
      { main: 'FROM CONCEPT TO REALITY', sub: 'WEB APPS // 3D DESIGNS // SOCIAL CONTENT' },
      { main: 'WELCOME TO MY WORLD', sub: 'READY FOR MORE // SYSTEM READY' },
    ];

    const planeGeo = new THREE.PlaneGeometry(3.6, 0.9);
    this.coreGeometries.push(planeGeo);

    this.textTexturesDE = [];
    this.textTexturesEN = [];
    this.textTextures = [];

    for (let i = 0; i < textLinesDE.length; i++) {
      const texDE = this.createSciFiTextTexture(textLinesDE[i].main, textLinesDE[i].sub, false);
      const texEN = this.createSciFiTextTexture(textLinesEN[i].main, textLinesEN[i].sub, false);
      this.textTexturesDE.push(texDE);
      this.textTexturesEN.push(texEN);
      const activeTex = this.lang === 'en' ? texEN : texDE;
      this.textTextures.push(activeTex);

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          u_texture: { value: activeTex },
          u_alpha: { value: 0 },
          u_glint: { value: 0 },
          u_audioPulse: { value: 0 },
          u_color: { value: new THREE.Color(0.2, 0.85, 1.0) }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform sampler2D u_texture;
          uniform float u_alpha;
          uniform float u_glint;
          uniform float u_audioPulse;
          uniform vec3 u_color;

          void main() {
            vec4 tex = texture2D(u_texture, vUv);
            if (tex.a < 0.01 || u_alpha <= 0.001) discard;

            // Glint light sweep across text
            float glintDist = abs((vUv.x * 0.85 + vUv.y * 0.15) - u_glint);
            float glint = exp(-glintDist * glintDist * 160.0) * 1.8;

            vec3 col = tex.rgb * (1.0 + glint) + u_color * u_audioPulse * 0.4;
            float alpha = tex.a * u_alpha * (1.0 + glint * 0.3);
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `
      });
      this.textMaterials.push(mat);

      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.set(-1.45, -1.25, 0.52);
      mesh.renderOrder = 600;
      mesh.visible = false;
      this.textMeshes.push(mesh);
      this.scene.add(mesh);
    }

    // Hero Title (ab 44.8s auf der leeren, gereinigten Bühne)
    // Lade sowohl DemoLogoIch.png (DE) als auch DemoLogoIch_E.png (EN)
    const loader = new THREE.TextureLoader();
    this.heroTitleTexDE = await new Promise<THREE.Texture>((resolve) => {
      loader.load(
        '/assets/textures/DemoLogoIch.png',
        (tex) => {
          tex.colorSpace = THREE.NoColorSpace;
          resolve(tex);
        },
        undefined,
        () => {
          loader.load(
            '/assets/DemoLogoIch.png',
            (fallbackTex) => {
              fallbackTex.colorSpace = THREE.NoColorSpace;
              resolve(fallbackTex);
            },
            undefined,
            () => {
              const blank = document.createElement('canvas');
              blank.width = 16;
              blank.height = 16;
              resolve(new THREE.CanvasTexture(blank));
            }
          );
        }
      );
    });

    this.heroTitleTexEN = await new Promise<THREE.Texture>((resolve) => {
      loader.load(
        '/assets/textures/DemoLogoIch_E.png',
        (tex) => {
          tex.colorSpace = THREE.NoColorSpace;
          resolve(tex);
        },
        undefined,
        () => {
          resolve(this.heroTitleTexDE!);
        }
      );
    });

    this.heroTitleTex = this.lang === 'en' ? this.heroTitleTexEN : this.heroTitleTexDE;

    // Dynamisches Seitenverhältnis von DemoLogoIch (1024 x 1024 bzw 2048 x 2048 quadratisch)
    const imgWidth = Number((this.heroTitleTex.image as { width?: number } | undefined)?.width) || 1024;
    const imgHeight = Number((this.heroTitleTex.image as { height?: number } | undefined)?.height) || 1024;
    const heroAspect = imgWidth / imgHeight;
    // Auf Wunsch ca. die Hälfte so gross: 2.4 statt vorher 4.8
    const heroWidth = 2.4;
    const heroHeight = heroWidth / heroAspect;
    const heroGeo = new THREE.PlaneGeometry(heroWidth, heroHeight, 32, 32);
    this.coreGeometries.push(heroGeo);

    this.heroTitleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture: { value: this.heroTitleTex },
        u_time: { value: 0 },
        u_alpha: { value: 0 },
        u_glint: { value: 0 },
        u_audioPulse: { value: 0 },
        u_color: { value: new THREE.Color(0.25, 0.9, 1.0) },
        u_whiteHot: { value: 0 },
        u_overchargeJitter: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D u_texture;
        uniform float u_time;
        uniform float u_alpha;
        uniform float u_glint;
        uniform float u_audioPulse;
        uniform vec3 u_color;
        uniform float u_whiteHot;
        uniform float u_overchargeJitter;

        void main() {
          vec4 tex = texture2D(u_texture, vUv);
          if (tex.a < 0.01 || u_alpha <= 0.001) discard;

          // Echte, strahlend-klare Farben direkt aus dem Originalbild ohne Abdunkelung:
          vec3 col = tex.rgb;

          // 25% Leuchtkraft-Boost, damit die Originalfarben brillant im Weltall strahlen:
          col *= 1.25;

          // Sanfter weißer Lichtglanz über das saubere Logo:
          float glintDist = abs((vUv.x * 0.85 + vUv.y * 0.15) - u_glint);
          float glint = exp(-glintDist * glintDist * 160.0) * 0.45;
          col += vec3(1.0, 1.0, 1.0) * glint * tex.a;

          // Weißglühen unmittelbar vor der Supernova-Explosion bei 53.0s:
          if (u_whiteHot > 0.001) {
            col = mix(col, vec3(1.0, 1.0, 1.0), u_whiteHot);
          }

          float alpha = tex.a * u_alpha;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        }
      `
    });

    this.heroTitleMesh = new THREE.Mesh(heroGeo, this.heroTitleMat);
    this.heroTitleMesh.position.set(0, 0.0, 0.52);
    this.heroTitleMesh.renderOrder = 2000;
    this.heroTitleMesh.visible = false;
    this.scene.add(this.heroTitleMesh);

    // 11b. Build Cybernetic HUD, Equalizer & Energy Vortex surrounding the SYN-2027 Logo
    this.buildSynSurroundSystems();

    // 12. Supernova Explosion Visual Systems (Explosion bei Sekunde 53.0 & 117.0)
    // A. Blinding Supernova Flash Screen Quad (100% bildfüllend in NDC)
    const flashGeo = new THREE.PlaneGeometry(2, 2);
    this.coreGeometries.push(flashGeo);
    this.explosionFlashMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_alpha: { value: 0 }
      },
      vertexShader: `
        void main() {
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        void main() {
          if (u_alpha <= 0.001) discard;
          vec3 col = mix(vec3(0.55, 0.90, 1.0), vec3(1.0, 1.0, 1.0), 0.92);
          gl_FragColor = vec4(col, clamp(u_alpha, 0.0, 1.0));
        }
      `
    });
    this.explosionFlashMesh = new THREE.Mesh(flashGeo, this.explosionFlashMat);
    this.explosionFlashMesh.frustumCulled = false;
    this.explosionFlashMesh.renderOrder = 30000;
    this.explosionFlashMesh.visible = true; // Permanently in render tree, zero alpha when inactive
    this.scene.add(this.explosionFlashMesh);

    // 12. Supernova Explosion: Völlig unförmige, eckige 3D-Bruchstücke (Voronoi Polygonal Fracture)
    // Keine gleichförmigen Rechtecke mehr! Unterschiedlichste Grössen (riesige Platten,
    // spitze Zacken, kantige Keile) – 100% eckig, scharfkantig und unregelmässig!
    this.shardGroup = new THREE.Group();
    this.shardGroup.position.set(0, 0, 0.52);
    this.scene.add(this.shardGroup);

    this.shardMeshes = [];
    this.shardMaterials = [];
    this.shardInitPositions = [];
    this.shardVelocities = [];
    this.shardRotSpeeds = [];

    interface Point2D { x: number; y: number; }

    const clipPolygon = (poly: Point2D[], a: number, b: number, c: number): Point2D[] => {
      const out: Point2D[] = [];
      const n = poly.length;
      if (n === 0) return out;
      for (let i = 0; i < n; i++) {
        const cur = poly[i];
        const prev = poly[(i + n - 1) % n];
        const dCur = a * cur.x + b * cur.y + c;
        const dPrev = a * prev.x + b * prev.y + c;
        if (dCur <= 0.000001) {
          if (dPrev > 0.000001) {
            const t = dPrev / (dPrev - dCur);
            out.push({ x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) });
          }
          out.push(cur);
        } else if (dPrev <= 0.000001) {
          const t = dPrev / (dPrev - dCur);
          out.push({ x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) });
        }
      }
      return out;
    };

    const hw = heroWidth * 0.5;
    const hh = heroHeight * 0.5;

    // 16 grosse, wuchtige 3D-Trümmer-Platten (4 Spalten x 4 Zeilen) mit echter Dicke
    const seeds: Point2D[] = [];
    const cols = 4;
    const rows = 4;
    const cellW = (hw * 2.0) / cols;
    const cellH = (hh * 2.0) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const n1 = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
        const randX = (n1 - Math.floor(n1)) - 0.5;
        const n2 = Math.cos(r * 63.7264 + c * 10.873) * 23421.6312;
        const randY = (n2 - Math.floor(n2)) - 0.5;

        const sx = -hw + (c + 0.5 + randX * 0.68) * cellW;
        const sy = -hh + (r + 0.5 + randY * 0.68) * cellH;
        seeds.push({
          x: Math.max(-hw + 0.08, Math.min(hw - 0.08, sx)),
          y: Math.max(-hh + 0.08, Math.min(hh - 0.08, sy))
        });
      }
    }

    for (let i = 0; i < seeds.length; i++) {
      let poly: Point2D[] = [
        { x: -hw, y: -hh },
        { x: hw, y: -hh },
        { x: hw, y: hh },
        { x: -hw, y: hh }
      ];

      for (let j = 0; j < seeds.length; j++) {
        if (i === j) continue;
        const dx = seeds[j].x - seeds[i].x;
        const dy = seeds[j].y - seeds[i].y;
        const mx = (seeds[i].x + seeds[j].x) * 0.5;
        const my = (seeds[i].y + seeds[j].y) * 0.5;
        const a = dx;
        const b = dy;
        const c = -(dx * mx + dy * my);
        poly = clipPolygon(poly, a, b, c);
        if (poly.length < 3) break;
      }

      if (poly.length < 3) continue;

      // Schwerpunkt des Polygons berechnen
      let cx = 0;
      let cy = 0;
      for (const p of poly) {
        cx += p.x;
        cy += p.y;
      }
      cx /= poly.length;
      cy /= poly.length;

      // 3D-Polygon-Shape (eckig, scharfkantig)
      const shape = new THREE.Shape();
      shape.moveTo(poly[0].x - cx, poly[0].y - cy);
      for (let k = 1; k < poly.length; k++) {
        shape.lineTo(poly[k].x - cx, poly[k].y - cy);
      }
      shape.closePath();

      // ECHTE 3D-GEOMETRIE MIT DICKE (ExtrudeGeometry)!
      // Gibt jedem Bruchstück eine spürbare Tiefe und 3D-Präsenz
      const extrudeSettings: THREE.ExtrudeGeometryOptions = {
        depth: 0.08,
        bevelEnabled: true,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.015,
        bevelThickness: 0.015
      };

      const shardGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      shardGeo.computeVertexNormals();
      this.coreGeometries.push(shardGeo);

      // Exakte UV-Berechnung auf die Textur des Logos
      const posAttr = shardGeo.attributes.position as THREE.BufferAttribute;
      const uvAttr = shardGeo.attributes.uv as THREE.BufferAttribute;
      for (let v = 0; v < posAttr.count; v++) {
        const vx = posAttr.getX(v) + cx;
        const vy = posAttr.getY(v) + cy;
        const u = Math.min(Math.max((vx + hw) / heroWidth, 0.0), 1.0);
        const vCoord = Math.min(Math.max((vy + hh) / heroHeight, 0.0), 1.0);
        uvAttr.setXY(v, u, vCoord);
      }
      uvAttr.needsUpdate = true;

      const shardMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          u_texture: { value: this.heroTitleTex },
          u_alpha: { value: 0 },
          u_glow: { value: 1.0 },
          u_audioPulse: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform sampler2D u_texture;
          uniform float u_alpha;
          uniform float u_glow;
          uniform float u_audioPulse;

          void main() {
            if (u_alpha <= 0.001) discard;
            vec4 tex = texture2D(u_texture, vUv);

            vec3 col = tex.rgb * (1.0 + u_glow * 0.8) + vec3(0.25, 0.85, 1.0) * (u_glow * 0.6 + u_audioPulse * 0.2);
            float alpha = max(tex.a, 0.6) * u_alpha;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `
      });
      this.shardMaterials.push(shardMat);

      const shardMesh = new THREE.Mesh(shardGeo, shardMat);
      const z0 = 0.0;
      shardMesh.position.set(cx, cy, z0);
      // RENDER ORDER 10005: RENDERT ÜBER DEN CINEMASCOPE-BALKEN (9999) -> BRICHT DIE 4. WAND!
      shardMesh.renderOrder = 10005;
      shardMesh.visible = true; // Permanently in render tree, zero alpha when inactive

      // 3D-Glühende Bruchkanten um das eckige Polygon (Vorder- und Rückseite)
      const linePts: THREE.Vector3[] = [];
      const zFront = 0.095;
      const zBack = -0.015;
      for (const p of poly) {
        linePts.push(new THREE.Vector3(p.x - cx, p.y - cy, zFront));
      }
      linePts.push(new THREE.Vector3(poly[0].x - cx, poly[0].y - cy, zFront));

      for (const p of poly) {
        linePts.push(new THREE.Vector3(p.x - cx, p.y - cy, zBack));
      }
      linePts.push(new THREE.Vector3(poly[0].x - cx, poly[0].y - cy, zBack));

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      this.coreGeometries.push(lineGeo);

      const lineMat = new THREE.LineBasicMaterial({
        color: 0x4df2ff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending
      });
      this.coreMaterials.push(lineMat);
      const edgeLine = new THREE.Line(lineGeo, lineMat);
      edgeLine.renderOrder = 10006;
      shardMesh.add(edgeLine);

      this.shardMeshes.push(shardMesh);
      this.shardGroup.add(shardMesh);

      this.shardInitPositions.push(new THREE.Vector3(cx, cy, z0));

      // KONTROLLIERTE MULTI-ZONE 3D-EXPANSION (AUCH MITTEN IM BILDSCHIRM!):
      // Verhindert ein leeres Loch im Zentrum! Ein Teil der Trümmer bleibt
      // bewusst mitten im Zentrum des Screens und schwebt direkt vor der Kamera!
      const dist = Math.hypot(cx, cy);
      const isCenterShard = (dist < 1.1) || (i % 3 === 0);

      let vx = 0;
      let vy = 0;
      let vz = 0;

      if (isCenterShard) {
        // ZENTRUMS-TRÜMMER: Schweben und taumeln genau in der Bildschirm-Mitte!
        // Nur minimaler seitlicher Drift, dafür kraftvoll nach vorne auf die Linse zu
        vx = (Math.random() - 0.5) * 0.35 + (cx * 0.2);
        vy = (Math.random() - 0.5) * 0.30 + (cy * 0.2);
        vz = 1.35 + Math.random() * 1.1; // Kommt direkt auf den Betrachter zu!
      } else {
        // AUSSEN-TRÜMMER: Schweben zu den Rändern, Seiten und Ecken
        const normX = dist > 0.001 ? cx / dist : (Math.random() - 0.5);
        const normY = dist > 0.001 ? cy / dist : (Math.random() - 0.5);
        const speedOutward = 1.15 + Math.random() * 0.65;
        vx = normX * speedOutward * 1.25 + (Math.random() - 0.5) * 0.3;
        vy = normY * speedOutward * 1.05 + (Math.random() - 0.5) * 0.25;
        vz = 0.85 + Math.random() * 0.85;
      }

      this.shardVelocities.push(new THREE.Vector3(vx, vy, vz));

      // 3D-Taumeln und Rotieren um alle 3 Achsen
      const rotX = (Math.random() - 0.5) * 3.2;
      const rotY = (Math.random() - 0.5) * 3.2;
      const rotZ = (Math.random() - 0.5) * 2.2;
      this.shardRotSpeeds.push(new THREE.Vector3(rotX, rotY, rotZ));
    }

    // 13. Liquid Cyber-Mercury / Neon Water Flood (panoramic width for 21:9 & ultrawide)
    const liquidGeo = new THREE.PlaneGeometry(55, 25, 64, 64);
    this.coreGeometries.push(liquidGeo);
    this.liquidMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_time: { value: 0 },
        u_waterLevel: { value: -3.0 },
        u_tilt3D: { value: 0 },
        u_twisterGrowth: { value: 0 },
        u_twisterXOffset: { value: -6.5 },
        u_scrollerGrowth: { value: 0 },
        u_audioPulse: { value: 0 },
        u_alpha: { value: 0 },
        u_cityTex: { value: this.cyberCityTexture || new THREE.Texture() },
        u_hasCityTex: { value: this.cyberCityTexture ? 1.0 : 0.0 },
        u_scrollerTex: { value: new THREE.Texture() },
        u_hasScrollerTex: { value: 0.0 },
        u_camHeight: { value: 1.0 },
        u_camLift: { value: 0.0 },
        u_skyPitch: { value: 0.0 },
        u_auroraIntensity: { value: 0.0 },
        u_forwardZ: { value: 0.0 },
        u_warpDist: { value: 0.0 },
        u_warpSpeed: { value: 0.0 },
        u_hyperspace: { value: 0.0 },
        u_jitter: { value: 0.0 },
        u_blackout: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_waterLevel;
        uniform float u_tilt3D;
        uniform float u_twisterGrowth;
        uniform float u_twisterXOffset;
        uniform float u_scrollerGrowth;
        uniform float u_audioPulse;
        uniform float u_alpha;
        uniform sampler2D u_cityTex;
        uniform float u_hasCityTex;
        uniform sampler2D u_scrollerTex;
        uniform float u_hasScrollerTex;
        uniform float u_camHeight;
        uniform float u_camLift;
        uniform float u_skyPitch;
        uniform float u_auroraIntensity;
        uniform float u_forwardZ;
        uniform float u_warpDist;
        uniform float u_warpSpeed;
        uniform float u_hyperspace;
        uniform float u_jitter;
        uniform float u_blackout;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        // Hash-Funktion für deterministische Stadt-Generierung
        float hash(float n) {
          return fract(sin(n) * 43758.5453123);
        }

        // Dynamische Licht-Kaustiken (Interferenz-Netzwerk unter Wasser)
        float getCaustics(vec2 uv, float t) {
          vec2 p = uv * 14.0;
          float c1 = sin(p.x * 1.5 + t * 2.4 + sin(p.y * 2.2 + t * 1.6));
          float c2 = cos(p.y * 1.9 - t * 2.2 + cos(p.x * 2.3 - t * 1.7));
          float c3 = sin((p.x + p.y) * 1.7 + t * 2.8);
          float caust = pow(abs(c1 * c2 + c3 * 0.5), 2.4);
          return clamp(caust, 0.0, 1.0);
        }

        // Magnificient Nordic Arctic Aurora Borealis (Inspiriert vom nordischen See-Foto)
        // Seidige, fließende Vorhänge: Smaragdgrün, Cyan-Türkis, strahlend weißer Kern & Magenta-Schwinge
        vec3 renderAurora(vec3 dir, float t, float pulse, vec2 sc) {
          if (u_blackout >= 0.999) {
            return vec3(0.0);
          }

          float skyElev = clamp(max(0.0, dir.y), 0.0, 1.0);

          // 1. Tiefer königlicher Nachthimmel (Purpur-Violett, samtiges Indigo & leuchtender Sapphire-Horizont)
          vec3 zenithCol = vec3(0.18, 0.04, 0.32);   // Sattes Purpur im Zenit
          vec3 midSkyCol = vec3(0.06, 0.035, 0.18);  // Dunkles samtiges Indigo
          vec3 botSkyCol = vec3(0.02, 0.07, 0.16);   // Tiefer kosmischer Sapphire-Dunst am Horizont
          vec3 sky = mix(botSkyCol, midSkyCol, smoothstep(-0.10, 0.38, dir.y));
          sky = mix(sky, zenithCol, smoothstep(0.35, 0.95, dir.y));

          // Atmosphärischer Cyan/Indigo-Horizontdunst (eliminiert jede schwarze Fläche!)
          float horizHaze = exp(-max(0.0, abs(dir.y)) * 4.8);
          vec3 neonHaze = mix(vec3(0.03, 0.28, 0.45), vec3(0.15, 0.06, 0.32), clamp(dir.x * 0.4 + 0.5, 0.0, 1.0));
          sky += neonHaze * horizHaze * 0.75;

          if (u_auroraIntensity < 0.001) {
            return sky; // Zeigt immer den edlen leuchtenden Nachthimmel, absolut keine schwarze Fläche!
          }

          // 2. ECHTE 3D-KIPPENDES HIMMELSGEWÖLBE & AURORA BOREALIS:
          float tiltAngle = 0.45;
          float cosT = cos(tiltAngle);
          float sinT = sin(tiltAngle);
          vec3 rDir = vec3(
            dir.x,
            dir.y * cosT - dir.z * sinT,
            dir.y * sinT + dir.z * cosT
          );

          float layerH = 3.6;
          float tRay = layerH / max(rDir.y, 0.08);
          vec2 p3D = (rDir.xz * tRay) + vec2(0.0, u_forwardZ * 0.38);

          // 4. HAUPTVORHANG: Smaragdgrün & Cyan-Türkis Bänder (wie im ersten Originalfoto)
          float wave1 = sin(p3D.x * 0.40 + t * 0.25) * 1.4 + cos(p3D.y * 0.30 - t * 0.2) * 1.0;
          float dist1 = abs(p3D.y - wave1 - 3.2);
          float curtain1 = exp(-dist1 * dist1 * 0.55);
          // Vertikale Vorhang-Falten (Curtain Striations)
          float folds1 = pow(0.5 + 0.5 * sin(p3D.x * 5.2 + sin(p3D.y * 2.0 - t * 0.5) * 1.6), 2.5);
          curtain1 *= (0.65 + 0.45 * folds1);
          curtain1 *= smoothstep(0.01, 0.22, skyElev) * smoothstep(0.98, 0.55, skyElev);

          vec3 cyanCol = vec3(0.04, 0.94, 0.98);
          vec3 limeCol = vec3(0.15, 1.0, 0.42);
          vec3 col1 = mix(limeCol, cyanCol, clamp(folds1 * 0.6 + 0.2, 0.0, 1.0));

          // 5. ZENTRALER WEISS-HEISSER LICHTPFEILER (Strahlende Lichtsäule im Zentrum)
          vec2 pillarCenter = vec2(-0.2, 3.0);
          float pillarDistX = abs(p3D.x - pillarCenter.x + sin(p3D.y * 0.6 + t * 0.3) * 0.2);
          float pillar = exp(-pillarDistX * pillarDistX * 4.5) * exp(-abs(p3D.y - pillarCenter.y) * 0.35);
          pillar *= smoothstep(0.05, 0.30, skyElev) * smoothstep(0.96, 0.65, skyElev);
          vec3 whitePillarCol = mix(vec3(0.2, 0.98, 0.85), vec3(1.0, 1.0, 0.98), 0.80);

          // 6. STRAHLENDE MAGENTA / FUCHSIA-NEBULA (Rechts unten im Himmel - bleibt während der Gruppennamen prachtvoll und stabil sichtbar!)
          vec2 magDirCenter = vec2(0.38, -0.08);
          float magDirDist = length((dir.xy - magDirCenter) * vec2(1.15, 1.45));
          float magGlow = exp(-magDirDist * magDirDist * 3.2);
          float magWave = sin(dir.x * 2.8 + dir.z * 1.8 + t * 0.35) * cos(dir.y * 2.2 - t * 0.25);
          float magFolds = clamp(magWave * 0.4 + 0.6, 0.0, 1.0);
          float magIntensity = (magGlow * 1.45 + magFolds * 0.50 * smoothstep(0.9, 0.0, magDirDist));
          magIntensity *= smoothstep(-0.20, 0.25, dir.x); // Sanft und großflächig unten rechts
          vec3 magentaCol = vec3(0.98, 0.15, 0.68);      // Strahlendes, sattes Pink/Magenta

          // 7. WEICHER EMERALD / CHARTREUSE HORIZONT-GLOW
          float baseGlow = smoothstep(0.0, 0.20, skyElev) * smoothstep(0.50, 0.12, skyElev);
          vec3 baseCol = mix(vec3(0.18, 0.95, 0.35), vec3(0.04, 0.85, 0.92), clamp(dir.x * 0.5 + 0.5, 0.0, 1.0));

          // Harmonische Polarlicht-Komposition zusammenfügen:
          vec3 aurora = vec3(0.0);
          aurora += col1 * curtain1 * 1.7;
          aurora += whitePillarCol * pillar * 2.5; // Weiß-heißer Kern!
          aurora += magentaCol * magIntensity * 1.5;
          aurora += baseCol * baseGlow * 0.70;

          // Musik-Reaktivität
          aurora *= (1.0 + pulse * 0.30);

          // Strikte Intensitäts-Steuerung über u_auroraIntensity
          aurora *= u_auroraIntensity;

          // Weiche atmosphärische Lichtstreuung
          sky += (aurora * 0.22);
          vec3 finalSky = sky + aurora;

          // WÄHREND DES HYPERSPACEFLUGS (108.0s bis 117.0s):
          // Absolut KEIN Absaufen ins Schwarze! Wir faden direkt in das strahlende, kosmische Cyan & Smaragd!
          if (u_hyperspace > 0.001) {
            float fadeCosmic = clamp(u_hyperspace, 0.0, 1.0);

            // Strahlendes galaktisches Cyan & Türkis (exakt abgestimmt auf die Tunnel-Panoramafenster):
            vec3 cyanZenith = vec3(0.02, 0.18, 0.36); // Leuchtendes Cyan-Blau
            vec3 cyanMid    = vec3(0.04, 0.48, 0.70); // Strahlendes Türkis
            vec3 cyanBot    = vec3(0.06, 0.80, 0.95); // Helles energetisches Cyan
            vec3 targetSky = mix(cyanMid, cyanZenith, smoothstep(0.15, 0.85, skyElev));
            targetSky = mix(cyanBot, targetSky, smoothstep(0.0, 0.30, skyElev));

            // Sanft schwingende kosmische Aurora-Bänder:
            float n1 = sin(dir.x * 2.2 + dir.z * 1.4 + t * 0.20) * cos(dir.y * 2.0 - t * 0.15);
            float n2 = sin(dir.z * 2.5 - dir.x * 1.8 - t * 0.22) * cos(dir.y * 1.8 + t * 0.18);
            float nebula1 = pow(clamp(n1 * 0.5 + 0.5, 0.0, 1.0), 2.0);
            float nebula2 = pow(clamp(n2 * 0.5 + 0.5, 0.0, 1.0), 2.2);

            vec3 cyanCol = vec3(0.04, 0.75, 0.95);
            vec3 emeraldCol = vec3(0.10, 0.88, 0.48);
            vec3 colA = mix(emeraldCol, cyanCol, 0.5 + 0.5 * sin(dir.x * 2.0 + t * 0.2));
            vec3 colB = mix(cyanCol, emeraldCol, 0.5 + 0.5 * cos(dir.z * 1.8 - t * 0.2));

            targetSky += colA * nebula1 * 0.38 + colB * nebula2 * 0.32;

            // Strahlendes Vorwärts-Hyperspace-Leuchten in Flugrichtung:
            float fwdGlow = pow(clamp(-dir.z * 0.7 + 0.3, 0.0, 1.0), 2.5) * 0.45;
            targetSky += cyanCol * fwdGlow;

            finalSky = mix(finalSky, targetSky, fadeCosmic);
          }

          return finalSky;
        }

        // Cyber-City Skyline Rendering am Horizont (nutzt Cybercity.jpg oder prozeduralen Fallback)
        vec3 renderCyberCity(vec3 dir, float yFacade, float t, float pulse, vec2 sc) {
          if (u_hasCityTex > 0.5) {
            // Normales Cyber-City Rendering:
            float u = fract(dir.x / max(0.2, -dir.z) * 0.35 + 0.5);
            // yFacade geht von 0.0 (Wasserkante) bis 16.0 (Wolkenkratzer-Dächer):
            float v = clamp(yFacade / 16.0, 0.0, 1.0);
            vec4 tex = texture2D(u_cityTex, vec2(u, v));
            vec3 col = tex.rgb;

            // Zartes, natürliches Pulsieren der Wolkenkratzer-Beleuchtung im Takt:
            col += vec3(0.02, 0.12, 0.20) * pulse;

            // Atmosphärischer Horizont-Dunst an der Wasserkante & weicher Tiefennebel:
            float haze = exp(-max(0.0, yFacade) * 0.45);
            col += vec3(0.01, 0.18, 0.35) * haze * 0.45;

            vec3 skyWithAurora = renderAurora(dir, t, pulse, sc);

            // Skyline-Übergang: Weicher Übergang ohne 2D-Kanten-Effekt!
            // Wenn die Kamera hoch steigt (u_camHeight steigt), blendet die Stadt weich nach unten weg
            float heightFade = smoothstep(36.0, 22.0, u_camHeight);
            float tiltFade = clamp(1.0 - u_skyPitch * 1.5, 0.0, 1.0);
            float rooftopMask = smoothstep(12.0, 8.0, yFacade);
            float cityMask = rooftopMask * tiltFade * heightFade;
            return mix(skyWithAurora, col, cityMask);
          }

          if (u_auroraIntensity > 0.001) {
            return renderAurora(dir, t, pulse, sc);
          }

          // A. Nacht-Cyber-Himmel Gradient (Fallback)
          vec3 skyZenith = vec3(0.18, 0.04, 0.32);
          vec3 skyHorizon = vec3(0.02, 0.08, 0.18);
          float skyElev = clamp(dir.y * 3.5, 0.0, 1.0);
          vec3 sky = mix(skyHorizon, skyZenith, skyElev);

          // B. Atmosphärischer Neon-Dunst an der Horizontlinie
          float haze = exp(-max(0.0, dir.y) * 16.0);
          vec3 neonHaze = mix(vec3(0.0, 0.70, 0.98), vec3(0.85, 0.15, 0.75), sin(dir.x * 3.0 + t * 0.5) * 0.5 + 0.5);
          sky += neonHaze * haze * 0.85;

          // C. Die Skyline der Wolkenkratzer (3 gestaffelte Ebenen)
          float u = (dir.x / max(0.12, -dir.z)) * 14.0;
          float cityMask = 0.0;
          vec3 cityCol = vec3(0.0);

          // Ebene 1: Gigantische Mega-Monolithen im Hintergrund
          float id1 = floor(u * 0.6);
          float rnd1 = hash(id1 * 7.13);
          float h1 = 0.07 + rnd1 * 0.28;
          if (dir.y < h1 && dir.y >= 0.0) {
            cityMask = 1.0;
            vec3 towerBase = vec3(0.02, 0.03, 0.06);
            float winX = fract(u * 6.0);
            float winY = fract(dir.y * 90.0);
            float win = step(0.35, winX) * step(0.35, winY);
            float winLit = step(0.65, hash(id1 + floor(dir.y * 90.0) * 13.0));
            vec3 winCol = mix(vec3(0.2, 0.8, 1.0), vec3(1.0, 0.8, 0.3), hash(id1 * 2.3));
            cityCol = mix(towerBase, winCol * 1.5, win * winLit * 0.85);

            // Antennenspitze mit rotem Warnlicht
            if (abs(fract(u * 0.6) - 0.5) < 0.04 && dir.y < h1 + 0.08) {
              cityMask = 1.0;
              cityCol = vec3(1.0, 0.15, 0.2) * (sin(t * 8.0) * 0.5 + 0.5) * 2.0;
            }
          }

          // Ebene 2: Mittlere Cyber-Tower & Firmenzentralen
          float id2 = floor(u * 1.25 + 43.1);
          float rnd2 = hash(id2 * 11.37);
          float h2 = 0.05 + rnd2 * 0.22;
          if (dir.y < h2 && dir.y >= 0.0) {
            cityMask = 1.0;
            vec3 towerBase = vec3(0.015, 0.025, 0.05);
            float winX = fract(u * 11.0);
            float winY = fract(dir.y * 120.0);
            float win = step(0.4, winX) * step(0.4, winY);
            float winLit = step(0.55, hash(id2 + floor(dir.y * 120.0) * 17.0));
            vec3 winCol = mix(vec3(0.1, 0.9, 0.95), vec3(0.95, 0.4, 0.95), hash(id2));
            cityCol = mix(towerBase, winCol * 1.8, win * winLit * 0.9);

            // Leuchtende Neon-Dachkante
            if (abs(dir.y - h2) < 0.006) {
              cityCol += vec3(0.2, 0.9, 1.0) * 2.2;
            }
          }

          // Ebene 3: Vordergrund-Hafengebäude & Pylone am Ufer
          float id3 = floor(u * 2.4 + 91.7);
          float rnd3 = hash(id3 * 19.81);
          float h3 = 0.03 + rnd3 * 0.12;
          if (dir.y < h3 && dir.y >= 0.0) {
            cityMask = 1.0;
            vec3 towerBase = vec3(0.01, 0.015, 0.03);
            float win = step(0.45, fract(u * 20.0)) * step(0.45, fract(dir.y * 160.0));
            cityCol = mix(towerBase, vec3(0.2, 0.95, 1.0) * 1.3, win * 0.6);
            if (dir.y > h3 - 0.008 && sin(t * 5.0 + id3) > 0.4) {
              cityCol += vec3(1.0, 0.2, 0.1) * 2.0;
            }
          }

          cityCol += vec3(0.05, 0.2, 0.3) * pulse;
          return mix(sky, cityCol, cityMask);
        }

        // ========================================================
        // ECHTE MONUMENTALE 3D-BUCHSTABEN MIT VOLLER TIEFE (EXTRUDIERT)
        // 3.5x grösser (Höhe 1.35), massive metallische 3D-Seitenwände, Chrom-Front & Bevel
        // Schlängelt sich knapp über den Wellen von rechts nach links
        // und taucht hinter dem Twister ganz links aus dem Bild ab!
        // ========================================================
        struct ScrollerHit {
          bool hit;
          vec3 col;
          float dist;
          float alpha;
        };

        ScrollerHit trace3DScroller(vec3 rayOrig, vec3 rayDir, float time, float growth) {
          ScrollerHit res;
          res.hit = false;
          res.col = vec3(0.0);
          res.dist = 999.0;
          res.alpha = 0.0;

          if (growth <= 0.001 || u_hasScrollerTex <= 0.5) return res;
          if (rayDir.z >= -0.01) return res;

          // Grundtiefe Z = -5.4 (garantiert: beim Twister bei x=-2.95 ist die Schrift IMMER dahinter bei Z <= -5.4!)
          float Z_base = -5.4;

          // Präziser Schnitt mit der Schlangenbahn:
          // Rechts & in der Mitte schwingt die Schrift weit nach vorne zur Kamera (bis Z = -3.2)
          // Links beim Twister (x <= -1.8) taucht sie physikalisch garantiert HINTER den Twister (Z <= -5.4)!
          float t = (Z_base - rayOrig.z) / rayDir.z;
          for (int iter = 0; iter < 4; iter++) {
            vec3 pt = rayOrig + t * rayDir;
            float fwd = smoothstep(-1.8, 0.4, pt.x);
            float wZ = sin(pt.x * 0.40 + time * 1.5) * 1.85 * fwd - abs(sin(pt.x * 0.35 + time * 1.2)) * 0.35 * (1.0 - fwd);
            float targetZ = Z_base + wZ;
            float f = pt.z - targetZ;
            t -= f / rayDir.z;
          }
          if (t <= 0.1 || t > 35.0) return res;

          vec3 pMid = rayOrig + t * rayDir;

          // Monumentale Höhe (1.60 Einheiten) mit großzügigem vertikalen Spielraum (absolut kein Abschneiden!)
          float scrollerH = 1.60 * growth;
          // Vertikale Schlangenbewegung (Basis schwebt knapp über dem Wasser):
          float snakeY = 0.84 + cos(pMid.x * 0.55 + time * 1.8) * 0.12;

          float relY = pMid.y - snakeY;
          if (abs(relY) > scrollerH * 0.80) return res;

          // Dicke / 3D-Tiefe der massiven Buchstaben (TIEF & DICK: 0.95 Einheiten!):
          float depthThickness = 0.95 * growth;

          // Ray-Marching durch die 3D-Buchstabentiefe (Front bis Back):
          float tStart = t - (depthThickness * 0.5) / abs(rayDir.z);
          float tEnd   = t + (depthThickness * 0.5) / abs(rayDir.z);

          // Test auf Vorderseite (komprimiertes Font-Mapping für mehr Textinhalt):
          vec3 pFront = rayOrig + tStart * rayDir;
          float vFront = clamp((pFront.y - (snakeY - scrollerH * 0.5)) / scrollerH, 0.0, 1.0);
          float uFront = (pFront.x * 0.052 + time * 0.038);
          vec4 texFront = texture2D(u_scrollerTex, vec2(uFront, vFront));

          bool hitFront = (texFront.a > 0.45);
          bool hitSide = false;
          vec3 hitP = pFront;
          float hitT = tStart;
          float sideDepthFrac = 0.0;
          vec2 hitUV = vec2(uFront, vFront);

          if (!hitFront) {
            // Strahl hat die Front verfehlt – tritt er in eine 3D-Seitenwand der dicken Buchstaben ein?
            const int STEPS = 16;
            for (int s = 1; s <= STEPS; s++) {
              float frac = float(s) / float(STEPS);
              float tCur = mix(tStart, tEnd, frac);
              vec3 pCur = rayOrig + tCur * rayDir;
              float vCur = (pCur.y - (snakeY - scrollerH * 0.5)) / scrollerH;
              if (vCur >= 0.0 && vCur <= 1.0) {
                float uCur = (pCur.x * 0.052 + time * 0.038);
                vec4 texCur = texture2D(u_scrollerTex, vec2(uCur, vCur));
                if (texCur.a > 0.45) {
                  hitSide = true;
                  hitP = pCur;
                  hitT = tCur;
                  sideDepthFrac = frac;
                  hitUV = vec2(uCur, vCur);
                  break;
                }
              }
            }
          }

          if (!hitFront && !hitSide) return res;

          res.hit = true;
          res.dist = hitT;

          // 2. NORMALE & 3D-LICHT-BERECHNUNG FÜR REALE PLASTIZITÄT
          vec3 N = vec3(0.0, 0.0, 1.0);
          vec3 letterCol = vec3(0.0);
          vec3 lightDir = normalize(vec3(0.55, 0.75, 0.35));

          if (hitFront) {
            // === VORDERSEITE DES 3D-BUCHSTABENS ===
            float eps = 0.003;
            float aL = texture2D(u_scrollerTex, hitUV - vec2(eps, 0.0)).a;
            float aR = texture2D(u_scrollerTex, hitUV + vec2(eps, 0.0)).a;
            float aD = texture2D(u_scrollerTex, hitUV - vec2(0.0, eps)).a;
            float aU = texture2D(u_scrollerTex, hitUV + vec2(0.0, eps)).a;
            vec2 grad = vec2(aR - aL, aU - aD);

            N = normalize(vec3(-grad.x * 1.5, -grad.y * 1.5, 1.0));

            // Poliertes weiß-cyan Diamant-Chrom
            float diff = max(0.2, dot(N, lightDir));
            vec3 refl = reflect(rayDir, N);
            float spec = pow(max(0.0, dot(refl, lightDir)), 32.0) * 2.2;

            vec3 coreCol = mix(vec3(0.08, 0.88, 1.0), vec3(1.0, 1.0, 1.0), texFront.r);
            letterCol = coreCol * (0.85 + 0.5 * diff) + vec3(1.0, 1.0, 1.0) * spec;
            // Glänzende Bevel-Kante an der Konturgrenze:
            float edgeBevel = smoothstep(0.45, 0.85, texFront.a) * (1.0 - smoothstep(0.85, 0.98, texFront.a));
            letterCol += vec3(0.3, 0.95, 1.0) * edgeBevel * 3.2;
          } else {
            // === MASSIVE, TIEFE 3D-SEITENWAND (DICKER EXTRUSIONS-KÖRPER) ===
            float eps = 0.003;
            float aL = texture2D(u_scrollerTex, hitUV - vec2(eps, 0.0)).a;
            float aR = texture2D(u_scrollerTex, hitUV + vec2(eps, 0.0)).a;
            float aD = texture2D(u_scrollerTex, hitUV - vec2(0.0, eps)).a;
            float aU = texture2D(u_scrollerTex, hitUV + vec2(0.0, eps)).a;
            vec2 grad = normalize(vec2(aR - aL, aU - aD) + vec2(0.0001));

            // Echte 3D-Wandnormale senkrecht zur Buchstaben-Kontur nach außen:
            N = normalize(vec3(-grad.x, -grad.y, 0.08));

            // Hauptlicht von oben rechts + Magenta Cyber-Rimlight von schräg unten:
            float sideDiff1 = max(0.05, dot(N, lightDir));
            vec3 fillLight = normalize(vec3(-0.7, -0.4, 0.5));
            float sideDiff2 = max(0.0, dot(N, fillLight));

            // Tiefe Ambient Occlusion: Dunkelt nach hinten ab, um die Dicke dramatisch hervorzuheben!
            float depthAO = pow(1.0 - sideDepthFrac, 1.2) * 0.75 + 0.25;

            // Farbabstufung der dicken Seitenwand (gebürstetes Cyan-Titan mit Magenta-Kante):
            vec3 sideBase = mix(vec3(0.01, 0.12, 0.28), vec3(0.08, 0.55, 0.78), sideDiff1);
            sideBase += vec3(0.35, 0.05, 0.45) * sideDiff2 * 0.85;

            // Demoscene-typische glänzende Chrom-Horizontlinie auf der dicken Flanke:
            vec3 refl = reflect(rayDir, N);
            float chromeBand = pow(max(0.0, 1.0 - abs(refl.y)), 10.0) * 1.4;
            float sideSpec = pow(max(0.0, dot(refl, lightDir)), 22.0) * 1.5;

            letterCol = sideBase * depthAO + vec3(0.4, 0.9, 1.0) * (chromeBand * depthAO + sideSpec);
          }

          // Audio-Reaktivität: Kick-Puls
          letterCol += vec3(0.05, 0.22, 0.35) * u_audioPulse * 0.5;

          // Ausblendung an den Bildrändern:
          // Taucht ganz links (hinter dem Twister bei x < -3.0) weich aus dem Bild
          float fadeLeft = smoothstep(-5.2, -3.4, hitP.x);
          float fadeRight = smoothstep(6.5, 4.8, hitP.x);
          float horizFade = fadeLeft * fadeRight;

          res.col = letterCol;
          res.alpha = horizFade * growth * 0.50; // Genau 50% Transparenz!
          return res;
        }

        void main() {
          if (u_alpha <= 0.001) discard;

          vec2 uv = vUv;
          float x = vWorldPos.x;
          float y = vWorldPos.y;

          // Geschmeidige, physikalische Ozeanwellen (2D Ansicht)
          float wave = sin(x * 1.8 + u_time * 3.2) * 0.065
                     + cos(x * 3.6 - u_time * 3.8) * 0.035
                     + sin(x * 7.5 + u_time * 5.5) * 0.018;
          wave *= (1.0 + u_audioPulse * 0.5);

          float currentSurfaceY = u_waterLevel + wave;

          // Über der 2D-Wasseroberfläche (während des Füllens): discard, solange kein 3D-Tilt aktiv ist
          if (u_tilt3D <= 0.001 && y > currentSurfaceY) {
            discard;
          }

          // A. 2D TOP-DOWN FARB-BERECHNUNG (wie am Anfang beim Auffüllen):
          float edgeDist = abs(y - currentSurfaceY);
          float crest = smoothstep(0.045, 0.0, edgeDist);
          float depth = clamp((currentSurfaceY - y) / 3.4, 0.0, 1.0);

          vec3 shallowCol = vec3(0.18, 0.92, 1.0);
          vec3 midCol     = vec3(0.05, 0.65, 0.85);
          vec3 deepCol    = vec3(0.012, 0.09, 0.28);
          vec3 waterCol2D = mix(shallowCol, midCol, smoothstep(0.0, 0.45, depth));
          waterCol2D = mix(waterCol2D, deepCol, smoothstep(0.45, 1.0, depth));

          // 1. DYNAMISCHE KAUSTIKEN & INTERFERENZ-NETZWERK:
          float caustics2D = getCaustics(uv, u_time);
          waterCol2D += vec3(0.45, 0.95, 1.0) * caustics2D * (1.0 - depth * 0.55) * 0.7;
          waterCol2D += vec3(0.9, 1.0, 1.0) * pow(caustics2D, 3.0) * 0.5;
          waterCol2D += vec3(0.1, 0.4, 0.8) * u_audioPulse * 0.35;

          // 2. VOLUMETRISCHE LICHTSTRAHLEN (GOD-RAYS):
          float godRay = pow(max(0.0, sin(uv.x * 16.0 + u_time * 1.8 + cos(uv.y * 8.0))), 3.5);
          waterCol2D += vec3(0.15, 0.88, 1.0) * godRay * (1.0 - depth * 0.65) * 0.50;

          // 5. ENERGETISCHER SCHAUM- & CHROM-GLANZ AN DER WASSERKANTE:
          vec3 crestGlow = mix(vec3(0.35, 0.95, 1.0), vec3(1.0, 0.35, 0.9), sin(x * 5.0 + u_time * 3.5) * 0.5 + 0.5);
          waterCol2D = mix(waterCol2D, crestGlow, crest * 0.85);
          float specularGlint = pow(crest, 2.5) * (0.35 + u_audioPulse * 0.35);
          waterCol2D += vec3(0.92, 0.98, 1.0) * specularGlint * 1.3;

          float alpha2D = mix(0.72, 0.95, depth);
          alpha2D = mix(alpha2D, 1.0, crest);
          alpha2D *= u_alpha;

          if (u_tilt3D <= 0.001) {
            gl_FragColor = vec4(waterCol2D, clamp(alpha2D, 0.0, 1.0));
            return;
          }

          // ========================================================
          // B. 3D PERSPEKTIVEN-KIPPEN (Mind-Bending Reveal ab 60.5s!)
          // Die Kamera kippt nach oben: Wir schauen von oben auf den Ozean,
          // der sich bis zum Horizont erstreckt, wo eine Cyberstadt funkelt!
          // ========================================================
          // Saubere, unverzerrte 3D-Kamera-Perspektive:
          vec2 sc = vec2(vWorldPos.x / 2.7, vWorldPos.y / 1.5);

          // Pitch-Winkel: Original 60.5s Übergang (-90° bis -5°) + Phase 2 Himmel (+u_skyPitch):
          float pitch = mix(-1.5707963, -0.09, u_tilt3D) + u_skyPitch;

          vec3 fwd = vec3(0.0, sin(pitch), -cos(pitch));
          vec3 camUp = vec3(0.0, cos(pitch), sin(pitch));
          vec3 camRight = vec3(1.0, 0.0, 0.0);
          vec3 rd = normalize(sc.x * camRight + sc.y * camUp + 1.85 * fwd);
          vec3 ro = vec3(0.0, u_camHeight, 0.0);

          vec3 final3D = vec3(0.0);
          bool hitWater = false;
          vec3 hitPos = vec3(0.0);
          float cityDist = 24.0;

          if (rd.y < -0.001) {
            // Blick auf die 3D-Wasseroberfläche (erstreckt sich bis zur Stadt)
            float tPlane = -ro.y / rd.y;
            vec3 hit = ro + tPlane * rd;

            // Trifft die ebene Wasseroberfläche VOR der Stadt-Uferlinie:
            if (-hit.z < cityDist) {
              hitWater = true;
              hitPos = hit;

              // 3D-Ozeanwellen mit Tiefenperspektive
              float w1 = sin(hit.x * 1.8 + hit.z * 1.4 - u_time * 3.2);
              float w2 = cos(hit.x * 3.8 - hit.z * 2.2 + u_time * 2.6);
              vec3 n = normalize(vec3(
                -cos(hit.x * 1.8 - u_time * 3.2) * 0.06 - sin(hit.x * 3.8) * 0.03,
                1.0,
                sin(hit.z * 1.4 - u_time * 3.2) * 0.05
              ));

              // Reflektierter Strahl spiegelt die Cyberstadt und die 3D-Laufschrift im Wasser!
              vec3 rReflect = reflect(rd, n);
              vec3 reflDir = vec3(rReflect.x, abs(rReflect.y) + 0.015, rReflect.z);
              vec3 reflCity = renderCyberCity(reflDir, 0.0, u_time, u_audioPulse, sc);

              // DIE 3D-LAUFSCHRIFT SPIEGELT SICH LEUCHTEND IM WASSER:
              if (u_scrollerGrowth > 0.001) {
                ScrollerHit scrollerRefl = trace3DScroller(hit, reflDir, u_time, u_scrollerGrowth);
                if (scrollerRefl.hit && scrollerRefl.alpha > 0.01) {
                  reflCity = mix(reflCity, scrollerRefl.col * 1.35, scrollerRefl.alpha * 0.85);
                }
              }

              // Fresnel-Effekt: Am Horizont (flacher Winkel) spiegelt das Wasser intensiv
              float fresnel = 0.06 + 0.94 * pow(clamp(1.0 - max(0.0, -dot(rd, n)), 0.0, 1.0), 4.2);

              // Tiefenwasser unter der Oberfläche
              float caust3D = getCaustics(vec2(hit.x * 0.25, hit.z * 0.25), u_time);
              vec3 waterDeep = mix(vec3(0.02, 0.32, 0.55), vec3(0.01, 0.06, 0.18), clamp(tPlane / 20.0, 0.0, 1.0));
              waterDeep += vec3(0.2, 0.85, 1.0) * caust3D * 0.45 * clamp(1.0 - tPlane / 10.0, 0.0, 1.0);

              vec3 water3D = mix(waterDeep, reflCity, fresnel);

              // Horizontdunst
              water3D = mix(water3D, vec3(0.05, 0.15, 0.3), clamp(tPlane / 45.0, 0.0, 0.85));

              // Kontaktschatten des Twisters auf der Wasseroberfläche (verankert die Säule physisch im Ozean!)
              if (u_twisterGrowth > 0.001) {
                float twisterBaseDist = length(vec2(hit.x - (-2.95 + u_twisterXOffset), hit.z - (-4.5)));
                float waterContactShadow = smoothstep(2.2, 0.25, twisterBaseDist) * 0.68;
                water3D *= (1.0 - waterContactShadow * u_twisterGrowth);
              }

              // Weicher Kontaktschatten der monumentalen 3D-Laufschrift direkt auf der Wasseroberfläche:
              if (u_scrollerGrowth > 0.001 && hit.z > -7.8 && hit.z < -2.2) {
                float fwd = smoothstep(-1.8, 0.4, hit.x);
                float wZ = sin(hit.x * 0.40 + u_time * 1.5) * 1.85 * fwd - abs(sin(hit.x * 0.35 + u_time * 1.2)) * 0.35 * (1.0 - fwd);
                float snakeZ = -5.4 + wZ;
                float shadowDistZ = abs(hit.z - snakeZ);
                float letterShadow = smoothstep(1.35, 0.06, shadowDistZ) * 0.45 * u_scrollerGrowth;
                water3D *= (1.0 - letterShadow);
              }

              // Weicher Wasserschatten der beiden verschlungenen Twister auf der Oberfläche
              if (u_twisterGrowth > 0.001) {
                float shadowSpineX = -5.6 + u_twisterXOffset;
                float twisterDist = length(vec2(hit.x - shadowSpineX, hit.z - (-4.5)));
                float waterContactShadow = smoothstep(3.2, 0.35, twisterDist) * 0.55 * u_twisterGrowth;
                water3D *= (1.0 - waterContactShadow);
              }

              final3D = water3D;
            }
          }

          if (!hitWater) {
            // Strahl trifft entweder die Stadt-Fassade (Z = -cityDist) oder den Himmel darüber:
            float tCity = -cityDist / min(-0.01, rd.z);
            float yFacade = ro.y + tCity * rd.y;
            final3D = renderCyberCity(rd, yFacade, u_time, u_audioPulse, sc);
          }

          // Sanfter, makelloser Übergang von 2D-Wasser zur gekippten 3D-Szene
          vec3 outCol = mix(waterCol2D, final3D, smoothstep(0.0, 0.25, u_tilt3D));
          outCol *= (1.0 - u_blackout);
          gl_FragColor = vec4(outCol, u_alpha * (1.0 - u_blackout));
        }
      `
    });

    this.liquidMesh = new THREE.Mesh(liquidGeo, this.liquidMaterial);
    this.liquidMesh.position.set(0, 0, 0.38);
    this.liquidMesh.renderOrder = 800;
    this.liquidMesh.visible = false;
    this.scene.add(this.liquidMesh);

    // 13b. Running Gag: Würfel-Sturz ins Wasser Splash & Spray System
    const cubeSplashGeo = new THREE.RingGeometry(0.12, 0.32, 48);
    cubeSplashGeo.rotateX(-Math.PI / 2);
    this.coreGeometries.push(cubeSplashGeo);

    this.cubeWaterSplashMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      uniforms: {
        u_alpha: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_alpha;
        void main() {
          if (u_alpha <= 0.001) discard;
          float dist = length(vUv - 0.5) * 2.0;
          float ring = smoothstep(0.98, 0.65, dist) * smoothstep(0.35, 0.68, dist);
          gl_FragColor = vec4(vec3(0.70, 0.95, 1.0), ring * u_alpha);
        }
      `
    });
    this.coreMaterials.push(this.cubeWaterSplashMat);

    this.cubeWaterSplashMesh = new THREE.Mesh(cubeSplashGeo, this.cubeWaterSplashMat);
    this.cubeWaterSplashMesh.renderOrder = 898;
    this.cubeWaterSplashMesh.visible = false;
    this.scene.add(this.cubeWaterSplashMesh);

    // Dynamic Spray Droplets Fountain beim Würfel-Aufprall
    const numCubeDroplets = 64;
    const cubeSprayGeo = new THREE.BufferGeometry();
    const cubeSprayPos = new Float32Array(numCubeDroplets * 3);
    const cubeSprayVel = new Float32Array(numCubeDroplets * 3);

    for (let d = 0; d < numCubeDroplets; d++) {
      const angle = (d / numCubeDroplets) * Math.PI * 2.0 + (Math.sin(d * 9.7) * 0.4);
      const speed = 1.8 + Math.abs(Math.sin(d * 5.3)) * 3.2;
      cubeSprayVel[d * 3 + 0] = Math.cos(angle) * speed;
      cubeSprayVel[d * 3 + 1] = 3.2 + Math.abs(Math.cos(d * 4.1)) * 4.2;
      cubeSprayVel[d * 3 + 2] = Math.sin(angle) * speed * 0.75;
    }
    this.cubeWaterSprayVelocities = cubeSprayVel;
    this.cubeWaterSprayPositions = cubeSprayPos;

    cubeSprayGeo.setAttribute('position', new THREE.BufferAttribute(cubeSprayPos, 3));
    this.coreGeometries.push(cubeSprayGeo);

    this.cubeWaterSprayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        u_alpha: { value: 0.0 }
      },
      vertexShader: `
        uniform float u_alpha;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(64.0 / -mvPos.z, 12.0, 48.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        void main() {
          if (u_alpha <= 0.001) discard;
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float spark = exp(-d * d * 3.0);
          vec3 col = mix(vec3(0.40, 0.95, 1.0), vec3(1.0, 1.0, 1.0), spark);
          gl_FragColor = vec4(col, spark * u_alpha * 1.35);
        }
      `
    });
    this.coreMaterials.push(this.cubeWaterSprayMat);

    this.cubeWaterSprayMesh = new THREE.Points(cubeSprayGeo, this.cubeWaterSprayMat);
    this.cubeWaterSprayMesh.renderOrder = 899;
    this.cubeWaterSprayMesh.visible = false;
    this.scene.add(this.cubeWaterSprayMesh);

    // 15b. Cybercity Water Bottom-Right Equalizer (NUR im Wasser unten rechts, OHNE Zahlen/Rahmen)
    this.buildCyberWaterEqualizerSystem();

    // ==========================================
    // 14. ECHTES 3D GLTF OBJEKT "I HOPE YOU LIKE IT SO FAR?!"
    // Aus /public/assets/LikeItSoFar.gltf
    // RENDER ORDER 850: Schwebt über dem Wasser (800) und gleitet DAHINTER am Twister vorbei!
    // ==========================================
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    this.scene.add(ambientLight);
    const dirLightGold = new THREE.DirectionalLight(0xffeedd, 3.2);
    dirLightGold.position.set(5, 8, 4);
    this.scene.add(dirLightGold);
    const dirLightMagenta = new THREE.DirectionalLight(0xff00bb, 1.8);
    dirLightMagenta.position.set(-6, -3, 3);
    this.scene.add(dirLightMagenta);

    // FARBENFROHER DEMOSCENE PRISM-CHROME SCROLLER:
    // Fließende Regenbogen-Farben (Cyan, Magenta, Gold, Smaragd, Violett),
    // flüssige Chrom-Glanzstreifen & intensives neonfarbenes Fresnel-Kantenleuchten!
    // Reichhaltige 8-Phasen Amiga Copper-Palette (Cyan, Smaragd, Gold, Orange, Rubin, Magenta, Violett, Azur),
    // wellenförmige Copper-Raster-Balken, spektrale RGB-Chrom-Dispersion & neon-pulsierendes Fresnel-Kantenleuchten!
    this.gltfMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      metalness: 0.95,
      roughness: 0.05,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });

    this.gltfMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.u_time = { value: 0 };
      shader.uniforms.u_pulse = { value: 0 };
      this.gltfShader = shader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vWorldP;
         uniform float u_time;
        `
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vWorldP;
         uniform float u_time;
         uniform float u_pulse;

         vec3 getCopperRainbow(float t) {
           float f = fract(t);
           vec3 c0 = vec3(0.00, 0.95, 1.00); // 0: Cyan
           vec3 c1 = vec3(0.05, 1.00, 0.55); // 1: Smaragd
           vec3 c2 = vec3(1.00, 0.86, 0.12); // 2: Gold
           vec3 c3 = vec3(1.00, 0.48, 0.08); // 3: Orange Copper
           vec3 c4 = vec3(1.00, 0.14, 0.38); // 4: Rubin
           vec3 c5 = vec3(1.00, 0.12, 0.82); // 5: Magenta
           vec3 c6 = vec3(0.62, 0.18, 1.00); // 6: Violett
           vec3 c7 = vec3(0.05, 0.55, 1.00); // 7: Azur

           float seg = f * 8.0;
           int idx = int(floor(seg));
           float blend = smoothstep(0.0, 1.0, fract(seg));

           if (idx == 0) return mix(c0, c1, blend);
           if (idx == 1) return mix(c1, c2, blend);
           if (idx == 2) return mix(c2, c3, blend);
           if (idx == 3) return mix(c3, c4, blend);
           if (idx == 4) return mix(c4, c5, blend);
           if (idx == 5) return mix(c5, c6, blend);
           if (idx == 6) return mix(c6, c7, blend);
           return mix(c7, c0, blend);
         }
        `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
         // 1. Authentische leuchtend bunte 8-Phasen Amiga Copper / Prism-Regenbogenpalette:
         float wave = vWorldP.x * 0.12 - u_time * 0.35 + sin(vWorldP.y * 1.6 + u_time * 0.8) * 0.14;
         vec3 baseRainbow = getCopperRainbow(wave);

         // 2. Flüssiger Chrom-Glanzstreifen (Specular Sheen)
         float sheen = pow(max(0.0, sin(vWorldP.x * 0.40 - u_time * 1.2 + normal.y * 1.3)), 10.0) * 0.50;

         // 3. Intensives neonfarbenes Fresnel-Kantenleuchten für plastische 3D-Kanten:
         vec3 viewD = normalize(vViewPosition);
         float edgeVal = 1.0 - abs(dot(viewD, normal));
         float edgeGlow = pow(clamp(edgeVal, 0.0, 1.0), 2.2);

         // 4. Strahlende Gesamthelligkeit:
         vec3 letterCol = baseRainbow * 1.38 + vec3(sheen);
         letterCol += (baseRainbow * 0.9 + vec3(0.45)) * edgeGlow * 0.85;
         letterCol += baseRainbow * (u_pulse * 0.15);

         gl_FragColor.rgb = letterCol;
         gl_FragColor.a = 0.98;
        `
      );
    };

    // Spiegelung: BUNTES PRISMA, 90% TRANSPARENT AUF DEM WASSER:
    this.gltfReflectionMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xffffff),
      metalness: 0.90,
      roughness: 0.15,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    });

    this.gltfReflectionMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.u_time = { value: 0 };
      shader.uniforms.u_pulse = { value: 0 };
      this.gltfReflectionShader = shader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vWorldP;
         uniform float u_time;
        `
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>
         varying vec3 vWorldP;
         uniform float u_time;
         uniform float u_pulse;

         vec3 getCopperRainbow(float t) {
           float f = fract(t);
           vec3 c0 = vec3(0.00, 0.95, 1.00);
           vec3 c1 = vec3(0.05, 1.00, 0.55);
           vec3 c2 = vec3(1.00, 0.86, 0.12);
           vec3 c3 = vec3(1.00, 0.48, 0.08);
           vec3 c4 = vec3(1.00, 0.14, 0.38);
           vec3 c5 = vec3(1.00, 0.12, 0.82);
           vec3 c6 = vec3(0.62, 0.18, 1.00);
           vec3 c7 = vec3(0.05, 0.55, 1.00);

           float seg = f * 8.0;
           int idx = int(floor(seg));
           float blend = smoothstep(0.0, 1.0, fract(seg));

           if (idx == 0) return mix(c0, c1, blend);
           if (idx == 1) return mix(c1, c2, blend);
           if (idx == 2) return mix(c2, c3, blend);
           if (idx == 3) return mix(c3, c4, blend);
           if (idx == 4) return mix(c4, c5, blend);
           if (idx == 5) return mix(c5, c6, blend);
           if (idx == 6) return mix(c6, c7, blend);
           return mix(c7, c0, blend);
         }
        `
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
         float wave = vWorldP.x * 0.10 - u_time * 0.30;
         vec3 reflCol = getCopperRainbow(wave);

         vec3 viewD = normalize(vViewPosition);
         float edgeVal = 1.0 - abs(dot(viewD, normal));
         float edgeGlow = pow(clamp(edgeVal, 0.0, 1.0), 2.2);

         vec3 col = reflCol * 1.25 + vec3(1.0) * edgeGlow * 0.5;

         gl_FragColor.rgb = col;
         gl_FragColor.a = 0.14; // Dezent und transparent auf den Wellen!
        `
      );
    };

    // Lade Scroller_D.gltf (Deutsch) und Scroller_E.gltf (Englisch)
    const gltfLoader = new GLTFLoader();

    try {
      const gltfD = await gltfLoader.loadAsync('/assets/Scroller_D.gltf');
      const scrollerD = this.buildGltfScroller(gltfD.scene);
      this.gltfPivotDE = scrollerD.pivot;
      this.gltfTextGroupDE = scrollerD.textGroup;
      this.gltfLetterMeshesDE = scrollerD.letterMeshes;
      this.gltfLetterInitYDE = scrollerD.letterInitY;
      this.gltfReflectionPivotDE = scrollerD.reflectionPivot;
      this.gltfReflectionLetterMeshesDE = scrollerD.reflectionLetterMeshes;
    } catch (errD) {
      console.warn('Could not load /assets/Scroller_D.gltf:', errD);
    }

    try {
      const gltfE = await gltfLoader.loadAsync('/assets/Scroller_E.gltf');
      const scrollerE = this.buildGltfScroller(gltfE.scene);
      this.gltfPivotEN = scrollerE.pivot;
      this.gltfTextGroupEN = scrollerE.textGroup;
      this.gltfLetterMeshesEN = scrollerE.letterMeshes;
      this.gltfLetterInitYEN = scrollerE.letterInitY;
      this.gltfReflectionPivotEN = scrollerE.reflectionPivot;
      this.gltfReflectionLetterMeshesEN = scrollerE.reflectionLetterMeshes;
    } catch (errE) {
      console.warn('Could not load /assets/Scroller_E.gltf:', errE);
    }

    // Aktiven Scroller entsprechend this.lang initialisieren
    if (this.lang === 'en' && this.gltfPivotEN) {
      this.gltfPivot = this.gltfPivotEN;
      this.gltfTextGroup = this.gltfTextGroupEN;
      this.gltfLetterMeshes = this.gltfLetterMeshesEN;
      this.gltfLetterInitY = this.gltfLetterInitYEN;
      this.gltfReflectionPivot = this.gltfReflectionPivotEN;
      this.gltfReflectionLetterMeshes = this.gltfReflectionLetterMeshesEN;
    } else {
      this.gltfPivot = this.gltfPivotDE || this.gltfPivotEN;
      this.gltfTextGroup = this.gltfTextGroupDE || this.gltfTextGroupEN;
      this.gltfLetterMeshes = this.gltfLetterMeshesDE.length > 0 ? this.gltfLetterMeshesDE : this.gltfLetterMeshesEN;
      this.gltfLetterInitY = this.gltfLetterInitYDE.length > 0 ? this.gltfLetterInitYDE : this.gltfLetterInitYEN;
      this.gltfReflectionPivot = this.gltfReflectionPivotDE || this.gltfReflectionPivotEN;
      this.gltfReflectionLetterMeshes = this.gltfReflectionLetterMeshesDE.length > 0 ? this.gltfReflectionLetterMeshesDE : this.gltfReflectionLetterMeshesEN;
    }

    // ==========================================
    // 15. EIGENSTÄNDIGER TWIN-GLAS-TWISTER (RENDER ORDER 2000)
    // 2 Twister, die sich ineinander verdrehen (Double Helix)!
    // Sitzt STRENG VOR dem 3D-Text (RenderOrder 900)!
    // ==========================================
    const twisterGeo = new THREE.PlaneGeometry(16, 10);
    this.coreGeometries.push(twisterGeo);

    this.twisterMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_time: { value: 0 },
        u_twisterGrowth: { value: 0 },
        u_twisterXOffset: { value: -6.5 },
        u_audioPulse: { value: 0 },
        u_cityTex: { value: this.cyberCityTexture || new THREE.Texture() },
        u_hasCityTex: { value: this.cyberCityTexture ? 1.0 : 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_twisterGrowth;
        uniform float u_twisterXOffset;
        uniform float u_audioPulse;
        uniform sampler2D u_cityTex;
        uniform float u_hasCityTex;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        vec3 renderCyberCity(vec3 dir, float t, float pulse) {
          if (u_hasCityTex > 0.5) {
            float u = fract(dir.x / max(0.2, -dir.z) * 0.35 + 0.5);
            float v = clamp(dir.y / 0.55, 0.0, 1.0);
            vec4 tex = texture2D(u_cityTex, vec2(u, v));
            vec3 col = tex.rgb;
            col += vec3(0.04, 0.16, 0.25) * pulse;
            float haze = exp(-max(0.0, dir.y) * 14.0);
            col += vec3(0.0, 0.25, 0.45) * haze * 0.4;
            return col;
          }
          return vec3(0.02, 0.05, 0.12);
        }

        void main() {
          if (u_twisterGrowth <= 0.001) discard;

          vec2 p = vWorldPos.xy;
          vec3 ro = vec3(0.0, 1.85, 0.0);
          vec3 rd = normalize(vec3(p.x, p.y - 0.45, -1.85));

          if (abs(rd.z) <= 0.01) discard;

          float twisterZ = -4.5;
          float tTwist = (twisterZ - ro.z) / rd.z;
          if (tTwist <= 0.1) discard;

          vec3 pt = ro + tTwist * rd;
          float yTwist = pt.y;

          if (abs(yTwist) >= 12.0) discard;

          // Mittelachse optimal am linken Rand platziert (-5.6 für volle Sichtbarkeit am Rand):
          float spineX = -5.6 + u_twisterXOffset + sin(yTwist * 0.30 + u_time * 0.8) * 0.15;

          // 2 Twister, die sich ineinander verdrehen (Double Helix):
          float helixFreq = 0.58;
          float helixSpeed = 2.2;
          float helixAngle = yTwist * helixFreq + u_time * helixSpeed;
          float orbitR = 1.15 * u_twisterGrowth; // Breiterer Doppelhelix-Radius!

          float W = 2.60 * u_twisterGrowth; // DOPPELT SO BREIT (vorher 1.30)!
          float H = 0.30 * u_twisterGrowth;

          float closestZ = 999.0;
          vec3 bestTwisterCol = vec3(0.0);
          float hitAlpha = 0.0;
          int hitCount = 0;

          // 2 ineinander verdrehte Twister:
          for (int strand = 0; strand < 2; strand++) {
            float strandAngle = helixAngle + float(strand) * 3.14159265;
            float strandCenterX = spineX + orbitR * cos(strandAngle);
            float dzOffset = orbitR * sin(strandAngle);
            float dx = pt.x - strandCenterX;

            // GEGENLÄUFIGE Eigenrotation:
            // Strang 0 dreht rechtsherum, Strang 1 dreht linksherum!
            float strandDir = (strand == 0) ? 1.0 : -1.0;
            float ribbonAngle = (strandAngle * 1.45 + u_time * 1.8) * strandDir;
            float cosT = cos(ribbonAngle);
            float sinT = sin(ribbonAngle);

            float invSin = 1.0 / (abs(sinT) > 0.0001 ? sinT : 0.0001);
            float z1a = (-W * 0.5 - dx * cosT) * invSin + dzOffset;
            float z1b = ( W * 0.5 - dx * cosT) * invSin + dzOffset;
            float zMin1 = min(z1a, z1b);
            float zMax1 = max(z1a, z1b);

            float invCos = 1.0 / (abs(cosT) > 0.0001 ? cosT : 0.0001);
            float z2a = (-H * 0.5 + dx * sinT) * invCos + dzOffset;
            float z2b = ( H * 0.5 + dx * sinT) * invCos + dzOffset;
            float zMin2 = min(z2a, z2b);
            float zMax2 = max(z2a, z2b);

            float zEnter = max(zMin1, zMin2);
            float zExit  = min(zMax1, zMax2);

            if (zEnter < zExit) {
              hitCount++;
              if (zEnter < closestZ) {
                closestZ = zEnter;
                vec2 normXZ;
                if (zMin2 > zMin1) {
                  normXZ = (z2a > z2b) ? vec2(sinT, -cosT) : vec2(-sinT, cosT);
                } else {
                  normXZ = (z1a > z1b) ? vec2(cosT, sinT) : vec2(-cosT, -sinT);
                }

                float ny = -dx * helixFreq * 0.22;
                vec3 N = normalize(vec3(normXZ.x, ny, normXZ.y));
                if (N.z > 0.0) N = -N;

                // Optische Brechung & Dispersion
                float refrStrength = 0.038;
                vec3 refrOffset = vec3(N.x, N.y * 0.35, 0.0);
                vec3 refrG = normalize(rd + refrOffset * refrStrength);
                vec3 refrR = normalize(rd + refrOffset * (refrStrength + 0.005));
                vec3 refrB = normalize(rd + refrOffset * (refrStrength - 0.005));

                float colR = renderCyberCity(refrR, u_time, u_audioPulse).r;
                float colG = renderCyberCity(refrG, u_time, u_audioPulse).g;
                float colB = renderCyberCity(refrB, u_time, u_audioPulse).b;
                vec3 glassThru = vec3(colR, colG, colB);

                // Cyan-Eisblau Kristallglas-Tönung
                vec3 strandTint = (strand == 0) ? vec3(0.02, 0.24, 0.36) : vec3(0.04, 0.18, 0.32);
                glassThru += strandTint * 0.35;

                float rimAO = smoothstep(0.004, 0.038, min(zExit - zEnter, min(abs(z1a - z1b), abs(z2a - z2b))));
                glassThru *= mix(0.48, 1.0, rimAO);
                glassThru += vec3(0.03, 0.08, 0.12) * u_audioPulse * 0.25;

                float fres = 0.03 + 0.97 * pow(clamp(1.0 - abs(dot(rd, N)), 0.0, 1.0), 4.2);
                vec3 rRefl = reflect(rd, N);
                vec3 glassRefl = renderCyberCity(rRefl, u_time, u_audioPulse);

                vec3 lightDir = normalize(vec3(0.4, 0.7, -0.6));
                float spec = pow(max(0.0, dot(rRefl, lightDir)), 36.0) * 3.0;
                glassRefl += vec3(1.0, 1.0, 1.0) * spec;

                float bevel = smoothstep(0.035, 0.0, abs(zMin1 - zMin2));
                glassRefl += vec3(0.4, 0.9, 1.0) * bevel * 2.8;

                bestTwisterCol = mix(glassThru, glassRefl, fres);
                hitAlpha = 0.95;
              }
            }
          }

          if (hitCount > 1) {
            bestTwisterCol *= 0.88;
          }

          if (hitAlpha <= 0.01) discard;

          gl_FragColor = vec4(bestTwisterCol, hitAlpha * u_twisterGrowth);
        }
      `
    });

    this.twisterMesh = new THREE.Mesh(twisterGeo, this.twisterMaterial);
    this.twisterMesh.position.set(0, 0, 1.25);
    // RENDER ORDER 2000: Sitzt STRENG VOR dem 3D-Text (900)!
    this.twisterMesh.renderOrder = 2000;
    this.twisterMesh.visible = false;
    this.scene.add(this.twisterMesh);

    // ==========================================
    // 16. ORIGINAL 1984 AMIGA BOING BALL
    // Rot-weiß karierte Kugel (16 Längengrade x 8 Breitengrade)
    // Tilted Amiga Spin, Gummiball-Squash beim Wasseraufprall & Wasserspiegelung!
    // ==========================================
    const boingBallGeo = new THREE.SphereGeometry(0.65, 48, 32);
    this.coreGeometries.push(boingBallGeo);

    const boingBallVert = `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `;

    const boingBallFrag = `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float u_alpha;
      uniform vec3 u_lightDir;

      void main() {
        if (u_alpha <= 0.001) discard;

        // 16 Längengrade (8 rote, 8 weiße Streifen im Umlauf)
        // 8 Breitengrade (abgeflachte Kappen an den Polen wie beim 1984 CES Amiga Boing Demo)
        float uTiles = 16.0;
        float vTiles = 8.0;

        float uIdx = floor(fract(vUv.x) * uTiles);
        float vIdx = floor(clamp(vUv.y, 0.0, 0.9999) * vTiles);
        float isRed = mod(uIdx + vIdx, 2.0);

        // Original Amiga 1984 CES Farbpalette - 100% sauber ohne schwarze Fugen oder Artefakt-Linien:
        vec3 redCol = vec3(0.92, 0.05, 0.08); // Satte Amiga-Rot
        vec3 whiteCol = vec3(0.98, 0.98, 1.0); // Strahlendes Amiga-Weiß
        vec3 baseCol = (isRed > 0.5) ? redCol : whiteCol;

        // 3D-Shading (Lambert Diffuse + Phong Specular Glanzlicht):
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPosition);
        vec3 L = normalize(u_lightDir);

        float diff = max(dot(N, L), 0.0);
        float ambient = 0.35;

        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.45;

        // Glänzende Gummiball-Oberfläche
        vec3 finalCol = baseCol * (ambient + diff * 0.75) + vec3(1.0) * spec;

        // Sanfter Randglanz:
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.22;
        finalCol += vec3(0.9, 0.95, 1.0) * fresnel;

        gl_FragColor = vec4(finalCol, u_alpha);
      }
    `;

    this.boingBallMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        u_alpha: { value: 0 },
        u_lightDir: { value: new THREE.Vector3(-0.4, 0.9, 0.7).normalize() }
      },
      vertexShader: boingBallVert,
      fragmentShader: boingBallFrag
    });

    this.boingBallGroup = new THREE.Group();
    const ballTiltPivot = new THREE.Group();
    // Klassische Amiga-Achsenneigung:
    ballTiltPivot.rotation.z = -0.32;
    ballTiltPivot.rotation.x = 0.15;

    this.boingBallMesh = new THREE.Mesh(boingBallGeo, this.boingBallMat);
    this.boingBallMesh.renderOrder = 1800; // Im Vordergrund über Wasser & Text
    ballTiltPivot.add(this.boingBallMesh);
    this.boingBallGroup.add(ballTiltPivot);
    this.boingBallGroup.visible = false;
    this.scene.add(this.boingBallGroup);

    // Wasserspiegelung des Amiga Boing Balls
    this.boingBallReflectionMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        u_alpha: { value: 0 },
        u_lightDir: { value: new THREE.Vector3(-0.4, 0.9, 0.7).normalize() }
      },
      vertexShader: boingBallVert,
      fragmentShader: boingBallFrag
    });

    this.boingBallReflectionGroup = new THREE.Group();
    const reflTiltPivot = new THREE.Group();
    reflTiltPivot.rotation.z = 0.32;
    reflTiltPivot.rotation.x = -0.15;

    this.boingBallReflectionMesh = new THREE.Mesh(boingBallGeo, this.boingBallReflectionMat);
    this.boingBallReflectionMesh.renderOrder = 892;
    reflTiltPivot.add(this.boingBallReflectionMesh);
    this.boingBallReflectionGroup.add(reflTiltPivot);
    this.boingBallReflectionGroup.visible = false;
    this.scene.add(this.boingBallReflectionGroup);

    // Wasser-Aufprall Welle (Splash Ring auf dem Ozean)
    const splashGeo = new THREE.RingGeometry(0.15, 0.35, 48);
    splashGeo.rotateX(-Math.PI / 2);
    this.coreGeometries.push(splashGeo);

    this.boingSplashMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      uniforms: {
        u_alpha: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_alpha;
        void main() {
          if (u_alpha <= 0.001) discard;
          float dist = length(vUv - 0.5) * 2.0;
          float ring = smoothstep(0.98, 0.65, dist) * smoothstep(0.35, 0.68, dist);
          gl_FragColor = vec4(vec3(0.75, 0.95, 1.0), ring * u_alpha);
        }
      `
    });

    this.boingSplashMesh = new THREE.Mesh(splashGeo, this.boingSplashMat);
    this.boingSplashMesh.position.set(1.4, -0.02, 0.40);
    this.boingSplashMesh.renderOrder = 898;
    this.boingSplashMesh.visible = false;
    this.scene.add(this.boingSplashMesh);

    // Echte Wasser-Spritzer-Partikel (Dynamic Droplets Fountain beim Aufprall) - DEUTLICH GRÖSSER & SICHTBARER:
    const numDroplets = 72;
    const sprayGeo = new THREE.BufferGeometry();
    const sprayPos = new Float32Array(numDroplets * 3);
    const sprayVel = new Float32Array(numDroplets * 3);

    for (let d = 0; d < numDroplets; d++) {
      const angle = (d / numDroplets) * Math.PI * 2.0 + (Math.sin(d * 12.3) * 0.4);
      const speed = 2.2 + Math.abs(Math.sin(d * 7.7)) * 3.8;
      sprayVel[d * 3 + 0] = Math.cos(angle) * speed;
      sprayVel[d * 3 + 1] = 3.6 + Math.abs(Math.cos(d * 5.1)) * 4.8; // Schießt steil und kräftig nach oben!
      sprayVel[d * 3 + 2] = Math.sin(angle) * speed * 0.75;
    }
    this.boingSprayVelocities = sprayVel;
    this.boingSprayPositions = sprayPos;

    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
    this.coreGeometries.push(sprayGeo);

    this.boingSprayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        u_alpha: { value: 0.0 }
      },
      vertexShader: `
        uniform float u_alpha;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          // Deutlich vergrößerte Wassertropfen (14 bis 56 Pixel)
          gl_PointSize = clamp(72.0 / -mvPos.z, 14.0, 56.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        void main() {
          if (u_alpha <= 0.001) discard;
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float spark = exp(-d * d * 3.0);
          vec3 col = mix(vec3(0.40, 0.95, 1.0), vec3(1.0, 1.0, 1.0), spark);
          gl_FragColor = vec4(col, spark * u_alpha * 1.35);
        }
      `
    });
    this.coreMaterials.push(this.boingSprayMat);

    this.boingSprayMesh = new THREE.Points(sprayGeo, this.boingSprayMat);
    this.boingSprayMesh.renderOrder = 899;
    this.boingSprayMesh.visible = false;
    this.scene.add(this.boingSprayMesh);

    // ==========================================
    // 21. REAL 3D PARALLAX SKY STARFIELD (88.0s - 117.0s)
    // 100% IDENTICAL to the iconic particlesMaterial: radiant white core, lush neon cyan halo,
    // dynamic cosmic twinkling, pulsar flares, and epic Star Wars warp acceleration!
    // ==========================================
    const skyStarGeo = new THREE.BufferGeometry();
    const skyCount = this.skyStarCount;
    this.skyStarInitPos = new Float32Array(skyCount * 3);
    this.skyStarScales = new Float32Array(skyCount);
    this.skyStarSpeeds = new Float32Array(skyCount);
    const skyPosArr = new Float32Array(skyCount * 3);

    // Stratified 3D-Volume-Verteilung (11x5x10 Gitter = 550 Zellen):
    // Garantiert perfekte, gleichmäßige, lückenlose Abdeckung des gesamten 3D-Raumes
    // von Anfang an (nah, mittel, fern, links, rechts, oben, unten) - absolut KEINE Cluster!
    const sNx = 11;
    const sNy = 5;
    const sNz = 10;
    let sIdx = 0;

    for (let iz = 0; iz < sNz; iz++) {
      for (let iy = 0; iy < sNy; iy++) {
        for (let ix = 0; ix < sNx; ix++) {
          if (sIdx >= skyCount) break;

          const rx = (ix + 0.12 + Math.random() * 0.76) / sNx;
          const ry = (iy + 0.12 + Math.random() * 0.76) / sNy;
          const rz = (iz + 0.12 + Math.random() * 0.76) / sNz;

          const x = (rx - 0.5) * 36.0;       // Gleichmäßig von -18.0 bis +18.0 (für 21:9 & ultrawide)
          const y = (ry - 0.5) * 20.0;       // Zentriert um 0: von -10.0 bis +10.0
          const z = -32.0 + rz * 36.5;       // Gleichmäßig von -32.0 bis +4.5

          this.skyStarInitPos[sIdx * 3 + 0] = x;
          this.skyStarInitPos[sIdx * 3 + 1] = y;
          this.skyStarInitPos[sIdx * 3 + 2] = z;

          skyPosArr[sIdx * 3 + 0] = x;
          skyPosArr[sIdx * 3 + 1] = y;
          skyPosArr[sIdx * 3 + 2] = z;

          this.skyStarSpeeds[sIdx] = 0.75 + Math.random() * 0.50;
          this.skyStarScales[sIdx] = 0.80 + Math.random() * 1.30;
          sIdx++;
        }
      }
    }

    skyStarGeo.setAttribute('position', new THREE.BufferAttribute(skyPosArr, 3));
    skyStarGeo.setAttribute('a_scale', new THREE.BufferAttribute(this.skyStarScales, 1));
    this.coreGeometries.push(skyStarGeo);

    this.skyStarsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_time: { value: 0 },
        u_alpha: { value: 0.0 },
        u_glowIntensity: { value: 1.35 },
        u_pointSize: { value: 1.6 },
        u_streakLen: { value: 0.0 }
      },
      vertexShader: `
        attribute float a_scale;
        varying float vScale;
        varying float vNearFade;
        varying vec3 vWorldPos;
        uniform float u_pointSize;
        uniform float u_streakLen;

        void main() {
          vScale = a_scale;
          vWorldPos = position;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float camDist = max(0.8, -mvPos.z);
          // Schöne, runde, funkelnde Sterne ohne 2D-Verzerrung nach oben/unten:
          gl_PointSize = clamp(u_pointSize * a_scale * (240.0 / camDist), 2.5, 36.0);
          vNearFade = smoothstep(0.8, 2.5, camDist);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        uniform float u_glowIntensity;
        uniform float u_time;
        varying float vScale;
        varying float vNearFade;
        varying vec3 vWorldPos;

        void main() {
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;

          // Radiant white star core (exact match to particlesMaterial)
          float core = smoothstep(0.25, 0.0, r);
          // Ethereal neon cyan halo / bloom (rich, lush, visible glow)
          float halo = pow(max(0.0, 1.0 - r), 1.9);

          // Dynamic cosmic twinkling and pulsar flares
          float seed = sin(vWorldPos.x * 11.3 + vWorldPos.y * 7.7 + vWorldPos.z * 13.9);
          float twinkle = sin(u_time * 3.5 + seed * 6.28) * 0.35 + 0.65;
          float flare = pow(max(0.0, sin(u_time * 2.2 + seed * 9.0)), 6.0) * 0.7;

          vec3 coreCol = vec3(1.0, 1.0, 1.0);
          vec3 neonCyan = vec3(0.20, 0.80, 1.0);
          vec3 col = coreCol * core * (1.8 + flare) + neonCyan * halo * u_glowIntensity * twinkle;

          float a = (core + halo * 0.9) * u_alpha * vNearFade * (0.85 + twinkle * 0.15 + flare * 0.35);
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }
      `
    });
    this.coreMaterials.push(this.skyStarsMat);

    this.skyStarsMesh = new THREE.Points(skyStarGeo, this.skyStarsMat);
    this.skyStarsMesh.renderOrder = 810;
    this.skyStarsMesh.visible = false;
    this.scene.add(this.skyStarsMesh);

    // Echte 3D-Warp-Streifen der Sterne (ziehen sich NACH HINTEN in die Tiefe Z!):
    const numSkyLines = this.skyStarCount;
    this.skyStarLinePosArr = new Float32Array(numSkyLines * 6);
    this.skyStarLineColArr = new Float32Array(numSkyLines * 6);
    for (let i = 0; i < numSkyLines; i++) {
      // Head color: Pure White (1.0, 1.0, 1.0)
      this.skyStarLineColArr[i * 6 + 0] = 1.0;
      this.skyStarLineColArr[i * 6 + 1] = 1.0;
      this.skyStarLineColArr[i * 6 + 2] = 1.0;
      // Tail color: Electric Cyan (0.15, 0.85, 1.0)
      this.skyStarLineColArr[i * 6 + 3] = 0.15;
      this.skyStarLineColArr[i * 6 + 4] = 0.85;
      this.skyStarLineColArr[i * 6 + 5] = 1.0;
    }
    this.skyStarLinesGeo = new THREE.BufferGeometry();
    this.skyStarLinesGeo.setAttribute('position', new THREE.BufferAttribute(this.skyStarLinePosArr, 3));
    this.skyStarLinesGeo.setAttribute('color', new THREE.BufferAttribute(this.skyStarLineColArr, 3));
    this.coreGeometries.push(this.skyStarLinesGeo);

    this.skyStarLinesMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.coreMaterials.push(this.skyStarLinesMat);

    this.skyStarLinesMesh = new THREE.LineSegments(this.skyStarLinesGeo, this.skyStarLinesMat);
    this.skyStarLinesMesh.renderOrder = 808;
    this.skyStarLinesMesh.visible = false;
    this.scene.add(this.skyStarLinesMesh);

    // ==========================================
    // 20. END SKY DEMOSCENE TRIBUTE SYSTEM (ab 88.8s)
    // 1. Oberer Satz: "INSPIRED SINCE THE MID 80S BY:" (prägnant & edel gekürzt)
    // 2. Gruppennamen: DOPPELT SO GROSS (bis zu 250px!), alle 2-Wort-Namen auf 2 Zeilen aufgeteilt,
    //    100% mathematisch optisch eingemittet, und mit explosivem Center-Glow-Aufleuchten!
    // ==========================================
    const tributeGroupsDE: { lines: string[] }[] = [
      { lines: ['VIDEOS', 'EDITIEREN'] },
      { lines: ['SOCIAL', 'MEDIA'] },
      { lines: ['MOTION', 'DESIGN'] },
      { lines: ['PROGRESSIVE', 'WEB APPS'] },
      { lines: ['TYPESCRIPT'] },
      { lines: ['REACT &', 'NEXT.JS'] },
      { lines: ['TAILWIND', 'CSS'] },
      { lines: ['3D WEB &', 'THREE.JS'] },
      { lines: ['WEBGL', 'SHADER'] },
      { lines: ['UI & UX', 'DESIGN'] },
      { lines: ['DIGITALE', 'KUNST'] },
      { lines: ['CONTENT', 'CREATION'] },
      { lines: ['MODERNES', 'WEBDESIGN'] },
      { lines: ['CLEAN', 'CODE'] },
      { lines: ['PERFORMANCE', 'OPTIMIERUNG'] },
      { lines: ['INTERAKTIVE', 'ERLEBNISSE'] },
      { lines: ['BRANDING', '& STYLE'] },
      { lines: ['RESPONSIVE', 'LAYOUTS'] },
      { lines: ['AUDIO &', 'SOUND'] },
      { lines: ['DIGITAL', 'NATIVE'] }
    ];

    const tributeGroupsEN: { lines: string[] }[] = [
      { lines: ['VIDEO', 'EDITING'] },
      { lines: ['SOCIAL', 'MEDIA'] },
      { lines: ['MOTION', 'DESIGN'] },
      { lines: ['PROGRESSIVE', 'WEB APPS'] },
      { lines: ['TYPESCRIPT'] },
      { lines: ['REACT &', 'NEXT.JS'] },
      { lines: ['TAILWIND', 'CSS'] },
      { lines: ['3D WEB &', 'THREE.JS'] },
      { lines: ['WEBGL', 'SHADERS'] },
      { lines: ['UI & UX', 'DESIGN'] },
      { lines: ['DIGITAL', 'ART'] },
      { lines: ['CONTENT', 'CREATION'] },
      { lines: ['MODERN', 'WEB DESIGN'] },
      { lines: ['CLEAN', 'CODE'] },
      { lines: ['PERFORMANCE', 'OPTIMIZATION'] },
      { lines: ['INTERACTIVE', 'EXPERIENCES'] },
      { lines: ['BRANDING', '& STYLE'] },
      { lines: ['RESPONSIVE', 'LAYOUTS'] },
      { lines: ['AUDIO &', 'SOUND'] },
      { lines: ['DIGITAL', 'NATIVE'] }
    ];

    this.tributeHeaderTexDE = this.createTributeHeaderTexture("WAS ICH FÜR DICH TUN KANN:");
    this.tributeHeaderTexEN = this.createTributeHeaderTexture("WHAT I CAN DO FOR YOU:");
    this.tributeHeaderTex = this.lang === 'en' ? this.tributeHeaderTexEN : this.tributeHeaderTexDE;

    this.tributeGroupTexturesDE = [];
    this.tributeGroupTexturesEN = [];
    for (let i = 0; i < tributeGroupsDE.length; i++) {
      this.tributeGroupTexturesDE.push(this.createTributeGroupTexture(tributeGroupsDE[i]));
    }
    for (let i = 0; i < tributeGroupsEN.length; i++) {
      this.tributeGroupTexturesEN.push(this.createTributeGroupTexture(tributeGroupsEN[i]));
    }
    this.tributeGroupTextures = this.lang === 'en' ? this.tributeGroupTexturesEN : this.tributeGroupTexturesDE;

    this.tributeFinalTextureDE = this.createTributeFinalTexture(['BEREIT FÜR DEIN', 'NÄCHSTES PROJEKT']);
    this.tributeFinalTextureEN = this.createTributeFinalTexture(['READY FOR YOUR', 'NEXT PROJECT']);
    this.tributeFinalTexture = this.lang === 'en' ? this.tributeFinalTextureEN : this.tributeFinalTextureDE;

    const tributeVertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    // 1. Header Mesh Material mit dynamischer Shimmer-Lichtwelle & Glow
    this.tributeHeaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture: { value: this.tributeHeaderTex },
        u_alpha: { value: 0 },
        u_shimmer: { value: 0 },
        u_glow: { value: 1.0 },
        u_audioPulse: { value: 0 }
      },
      vertexShader: tributeVertexShader,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D u_texture;
        uniform float u_alpha;
        uniform float u_shimmer;
        uniform float u_glow;
        uniform float u_audioPulse;

        void main() {
          if (u_alpha <= 0.001) discard;
          vec4 tex = texture2D(u_texture, vUv);
          if (tex.a < 0.01) discard;

          // Durchlaufende himmlische Shimmer-Lichtwelle von links nach rechts
          float dShimmer = abs(vUv.x - u_shimmer);
          float shimmer = exp(-dShimmer * dShimmer * 160.0) * 0.90;

          vec3 col = tex.rgb * (u_glow + shimmer);
          col += vec3(0.15, 0.85, 1.0) * shimmer * 0.65;
          col += vec3(0.05, 0.45, 0.75) * u_audioPulse * 0.20;

          gl_FragColor = vec4(col, tex.a * u_alpha);
        }
      `
    });
    this.coreMaterials.push(this.tributeHeaderMat);

    const headerGeo = new THREE.PlaneGeometry(4.8, 0.60);
    this.coreGeometries.push(headerGeo);
    this.tributeHeaderMesh = new THREE.Mesh(headerGeo, this.tributeHeaderMat);
    this.tributeHeaderMesh.position.set(0, 0.82, 0.50);
    this.tributeHeaderMesh.renderOrder = 10020;
    this.tributeHeaderMesh.visible = false;
    this.scene.add(this.tributeHeaderMesh);

    // 2. Group Spotlight Mesh mit explosiver Center-Glow-Bloom & DOPPELT SO GROSSEM Scaling
    this.tributeGroupMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture: { value: this.tributeGroupTextures[0] },
        u_alpha: { value: 0 },
        u_glow: { value: 1.0 },
        u_flare: { value: 0 },
        u_audioPulse: { value: 0 }
      },
      vertexShader: tributeVertexShader,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D u_texture;
        uniform float u_alpha;
        uniform float u_glow;
        uniform float u_flare;
        uniform float u_audioPulse;

        void main() {
          if (u_alpha <= 0.001) discard;
          vec4 tex = texture2D(u_texture, vUv);
          if (tex.a < 0.01) discard;

          // Explosives Aufleuchten (Optical Bloom Flare) im Bildzentrum
          float centerDist = length(vUv - vec2(0.5, 0.5));
          float centerBloom = exp(-centerDist * centerDist * 14.0) * u_flare;

          vec3 col = tex.rgb * u_glow;
          col += vec3(0.3, 0.95, 1.0) * centerBloom;
          col += vec3(0.1, 0.55, 0.85) * u_audioPulse * 0.22;

          float a = tex.a * u_alpha * (1.0 + centerBloom * 0.25);
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }
      `
    });
    this.coreMaterials.push(this.tributeGroupMat);

    const groupGeo = new THREE.PlaneGeometry(6.2, 1.90);
    this.coreGeometries.push(groupGeo);
    this.tributeGroupMesh = new THREE.Mesh(groupGeo, this.tributeGroupMat);
    this.tributeGroupMesh.position.set(0, -0.10, 0.50);
    this.tributeGroupMesh.renderOrder = 10020;
    this.tributeGroupMesh.visible = false;
    this.scene.add(this.tributeGroupMesh);

    // 3. Subtiler cinematischer Anamorphic Horizon Flare Beam (auf der Fokuslinie hinter den Namen)
    this.tributeBeamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_alpha: { value: 0 },
        u_audioPulse: { value: 0 }
      },
      vertexShader: tributeVertexShader,
      fragmentShader: `
        varying vec2 vUv;
        uniform float u_alpha;
        uniform float u_audioPulse;
        void main() {
          if (u_alpha <= 0.001) discard;
          float dX = abs(vUv.x - 0.5) * 2.0;
          float dY = abs(vUv.y - 0.5) * 2.0;
          float core = exp(-dX * dX * 4.2) * exp(-dY * dY * 30.0);
          float halo = exp(-dX * dX * 1.8) * exp(-dY * dY * 5.5) * 0.35;
          vec3 col = mix(vec3(0.0, 0.82, 1.0), vec3(0.9, 0.98, 1.0), core);
          float a = (core + halo) * u_alpha * (0.35 + u_audioPulse * 0.25);
          gl_FragColor = vec4(col, a);
        }
      `
    });
    this.coreMaterials.push(this.tributeBeamMat);

    const beamGeo = new THREE.PlaneGeometry(6.8, 0.45);
    this.coreGeometries.push(beamGeo);
    this.tributeBeamMesh = new THREE.Mesh(beamGeo, this.tributeBeamMat);
    this.tributeBeamMesh.position.set(0, -0.10, 0.48);
    this.tributeBeamMesh.renderOrder = 10015;
    this.tributeBeamMesh.visible = false;
    this.scene.add(this.tributeBeamMesh);

    // 22. Authentic 3D Sci-Fi Corridor (ab 117.0s)
    this.sciFiTunnel = new SciFiTunnel(this.scene);
    await this.sciFiTunnel.init();

    // 23. 3D Glass Cube with 6 PNG faces & Snare camera rotation (ab 154.5s)
    this.glassCubeShowcase = new GlassCubeShowcase(this.scene);

    // 24. Authentic Rubber-Bounce SynthekLogo Finale (ab 169.65s zu Ton 1 & Ton 2)
    this.outroSynthekLogo = new OutroSynthekLogo(this.camera);

    // 25. Complete GPU Pre-Warm & Pipeline Caching (runs during initial black screen!)
    this.warmupGPU(_renderer);
  }

  /**
   * Complete GPU Pre-Warm & Pipeline Cache (runs once during the initial black screen):
   * Forces the browser and WebGL driver to compile 100% of all shaders, link all programs,
   * upload all textures to VRAM, and pre-execute draw calls before the demo starts.
   * Eliminates all runtime hitches, stutters, and freezes!
   */
  public warmupGPU(renderer: THREE.WebGLRenderer): void {
    try {
      // 1. Temporarily enable every object in the scene hierarchy
      this.scene.traverse((obj) => {
        obj.visible = true;
      });

      if (this.sciFiTunnel) {
        this.sciFiTunnel.prepareWarmup();
      }

      // Temporarily give materials non-zero alpha so the fragment pipelines run fully
      if (this.liquidMaterial) {
        this.liquidMaterial.uniforms.u_alpha.value = 1.0;
        this.liquidMaterial.uniforms.u_waterLevel.value = 0.0;
      }
      if (this.explosionFlashMat) {
        this.explosionFlashMat.uniforms.u_alpha.value = 1.0;
      }
      for (const mat of this.shardMaterials) {
        mat.uniforms.u_alpha.value = 1.0;
      }
      if (this.lottoBallMat) {
        this.lottoBallMat.uniforms.u_opacity.value = 1.0;
      }

      // 2. Compile all shaders for the current camera
      renderer.compile(this.scene, this.camera);

      // 3. Perform real offscreen WebGL draw calls into a dummy render target
      // to force GPU driver to link program binaries, create VAOs, and JIT-compile GPU microcode!
      const dummyTarget = new THREE.WebGLRenderTarget(32, 32);
      const prevTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(dummyTarget);

      // Draw pass 1: Frontal scene camera (warms up 2D logo, shards, liquid, twister, boing ball)
      renderer.render(this.scene, this.camera);

      // Draw pass 2: Move camera into tunnel to warm up tunnel geometry & democube
      const origCamPos = this.camera.position.clone();
      const origCamRot = this.camera.rotation.clone();
      this.camera.position.set(0, 0, -18.0);
      this.camera.lookAt(0, 0, -35.0);
      renderer.render(this.scene, this.camera);

      // Restore camera
      this.camera.position.copy(origCamPos);
      this.camera.rotation.copy(origCamRot);
      this.camera.up.set(0, 1, 0);

      renderer.setRenderTarget(prevTarget);
      dummyTarget.dispose();
    } catch (err) {
      console.warn('[Scene01Logo] warmupGPU notice:', err);
    } finally {
      // 4. Always cleanly reset back to initial state (everything hidden, ready for scene 1)
      this.reset();

      // 5. Clear canvas to pure black
      renderer.clear();
    }
  }

  private createTributeHeaderTexture(sentence: string = "WAS ICH FÜR DICH TUN KANN:"): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.font = "700 42px 'Space Grotesk', 'Orbitron', 'Inter', sans-serif";
    const letterSpacing = 4.0;

    // Exakte mathematische optische Zentrierung
    let totalWidth = 0;
    const charWidths: number[] = [];
    for (let i = 0; i < sentence.length; i++) {
      const w = ctx.measureText(sentence[i]).width;
      charWidths.push(w);
      totalWidth += w;
      if (i < sentence.length - 1) totalWidth += letterSpacing;
    }

    const startX = cx - totalWidth / 2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Pass 0: Permanente 1-Pixel schwarze Outline für maximale Lesbarkeit vor dem Sternenhimmel
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5; // Entspricht ca. 1px auf dem Bildschirm
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    let strokeX = startX;
    for (let i = 0; i < sentence.length; i++) {
      ctx.strokeText(sentence[i], strokeX, cy);
      strokeX += charWidths[i] + letterSpacing;
    }

    // Pass 1: Zarte Glow-Schicht
    ctx.shadowColor = 'rgba(0, 225, 255, 0.50)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    let drawX = startX;
    for (let i = 0; i < sentence.length; i++) {
      ctx.fillText(sentence[i], drawX, cy);
      drawX += charWidths[i] + letterSpacing;
    }

    // Pass 2: Scharfer, kristallklarer Kern
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f0fdfa';
    drawX = startX;
    for (let i = 0; i < sentence.length; i++) {
      ctx.fillText(sentence[i], drawX, cy);
      drawX += charWidths[i] + letterSpacing;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  private drawCenteredLines(ctx: CanvasRenderingContext2D, lines: string[], cx: number, cy: number, fontSize: number, letterSpacing: number): void {
    const totalLines = lines.length;
    const maxSafeWidth = 1620; // Garantiert mindestens 214px Rand links & rechts (bei 2048px Canvas)

    // 1. Automatische Skalierung: Text wird niemals abgeschnitten!
    ctx.font = `800 ${fontSize}px 'Space Grotesk', 'Orbitron', 'Inter', sans-serif`;
    let maxMeasuredWidth = 0;
    for (let l = 0; l < totalLines; l++) {
      const line = lines[l];
      let lineWidth = 0;
      for (let c = 0; c < line.length; c++) {
        lineWidth += ctx.measureText(line[c]).width;
        if (c < line.length - 1) lineWidth += letterSpacing;
      }
      if (lineWidth > maxMeasuredWidth) {
        maxMeasuredWidth = lineWidth;
      }
    }

    if (maxMeasuredWidth > maxSafeWidth) {
      const shrinkFactor = maxSafeWidth / maxMeasuredWidth;
      fontSize = Math.floor(fontSize * shrinkFactor);
      letterSpacing = Math.max(3, Math.floor(letterSpacing * shrinkFactor));
    }

    // 2. Berechnung der vertikalen Zentrierung
    const lineHeight = fontSize * 1.12;
    const totalBlockHeight = (totalLines - 1) * lineHeight;
    const startY = cy - totalBlockHeight / 2;

    ctx.font = `800 ${fontSize}px 'Space Grotesk', 'Orbitron', 'Inter', sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    for (let l = 0; l < totalLines; l++) {
      const line = lines[l];
      const curLineY = startY + l * lineHeight;

      // Exakte optische Breitenmessung je Zeile
      let totalWidth = 0;
      const charWidths: number[] = [];
      for (let c = 0; c < line.length; c++) {
        const w = ctx.measureText(line[c]).width;
        charWidths.push(w);
        totalWidth += w;
        if (c < line.length - 1) totalWidth += letterSpacing;
      }

      const startX = cx - totalWidth / 2;

      // Pass 0: Permanente 1-Pixel schwarze Outline (hebt Text perfekt vom Sternenhimmel ab!)
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(4.0, Math.round(fontSize * 0.038)); // Entspricht exakt 1 Pixel auf dem Screen
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      let strokeX = startX;
      for (let c = 0; c < line.length; c++) {
        ctx.strokeText(line[c], strokeX, curLineY);
        strokeX += charWidths[c] + letterSpacing;
      }
      ctx.restore();

      // Pass 1: Neon Cyan Ambient Glow
      ctx.shadowColor = 'rgba(0, 235, 255, 0.85)';
      ctx.shadowBlur = Math.min(28, Math.max(14, fontSize * 0.16));
      ctx.fillStyle = '#ffffff';
      let drawX = startX;
      for (let c = 0; c < line.length; c++) {
        ctx.fillText(line[c], drawX, curLineY);
        drawX += charWidths[c] + letterSpacing;
      }

      // Pass 2: Diamond White Core
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      drawX = startX;
      for (let c = 0; c < line.length; c++) {
        ctx.fillText(line[c], drawX, curLineY);
        drawX += charWidths[c] + letterSpacing;
      }
    }
  }

  private createTributeGroupTexture(groupDef: { lines: string[] }): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const isMultiLine = groupDef.lines.length > 1;

    let fontSize = 175;
    let letterSpacing = 10;

    if (isMultiLine) {
      fontSize = 145;
      letterSpacing = 8;
    } else {
      const singleText = groupDef.lines[0];
      if (singleText.length <= 6) {
        fontSize = 200;
        letterSpacing = 12;
      } else if (singleText.length <= 11) {
        fontSize = 175;
        letterSpacing = 9;
      } else {
        fontSize = 150;
        letterSpacing = 7;
      }
    }

    this.drawCenteredLines(ctx, groupDef.lines, cx, cy, fontSize, letterSpacing);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  private createTributeFinalTexture(lines: string[] = ['BEREIT FÜR DEIN', 'NÄCHSTES PROJEKT']): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    this.drawCenteredLines(ctx, lines, cx, cy, 140, 10);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  private createSciFiTextTexture(mainText: string, subText: string, isHero: boolean): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();

    if (!isHero) {
      // KOMPAKTER HUD-TEXT FÜR DIE ECKE UNTEN LINKS
      const leftX = 120;
      const cy = 210;

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      const fontSize = mainText.length > 28 ? 56 : (mainText.length > 22 ? 62 : 72);
      ctx.font = `900 ${fontSize}px 'Orbitron', 'Rajdhani', sans-serif`;

      try {
        (ctx as unknown as { letterSpacing?: string }).letterSpacing = '3px';
      } catch (_) {}

      // Multi-pass neon cyan glow
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 28;
      ctx.fillStyle = 'rgba(0, 220, 255, 0.70)';
      ctx.fillText(mainText, leftX, cy);

      ctx.shadowColor = '#00aaff';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainText, leftX, cy);

      ctx.shadowBlur = 3;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainText, leftX, cy);

      // Subtitle
      if (subText) {
        try {
          (ctx as unknown as { letterSpacing?: string }).letterSpacing = '4px';
        } catch (_) {}
        const subY = cy + 68;
        ctx.font = `600 32px 'JetBrains Mono', 'Rajdhani', monospace`;
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(subText, leftX, subY);

        // Subtitle underline
        const textMetrics = ctx.measureText(mainText);
        const lineLen = Math.max(textMetrics.width, 500);
        ctx.lineWidth = 2;
        const grad = ctx.createLinearGradient(leftX, subY + 22, leftX + lineLen, subY + 22);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.9)');
        grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.9)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(leftX, subY + 22);
        ctx.lineTo(leftX + lineLen, subY + 22);
        ctx.stroke();
      }

      // Tech vertical indicator bar on left
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, cy - 50);
      ctx.lineTo(80, cy + 95);
      ctx.stroke();
      // Tick top
      ctx.beginPath();
      ctx.moveTo(80, cy - 50);
      ctx.lineTo(105, cy - 50);
      ctx.stroke();
      // Tick bottom
      ctx.beginPath();
      ctx.moveTo(80, cy + 95);
      ctx.lineTo(105, cy + 95);
      ctx.stroke();
    } else {
      // HERO TITLE "SYN-2027" (ab 44.8s mittig auf der leeren Bühne)
      const cx = canvas.width / 2;
      const cy = 230;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const fontSize = 148;
      ctx.font = `900 ${fontSize}px 'Orbitron', 'Rajdhani', sans-serif`;

      try {
        (ctx as unknown as { letterSpacing?: string }).letterSpacing = '14px';
      } catch (_) {}

      // Multi-pass neon cyan bloom / glow
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 35;
      ctx.fillStyle = 'rgba(0, 220, 255, 0.65)';
      ctx.fillText(mainText, cx, cy);

      ctx.shadowColor = '#00aaff';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainText, cx, cy);

      // Sharp white core
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainText, cx, cy);

      // Subtitle / Tech status tag line
      if (subText) {
        try {
          (ctx as unknown as { letterSpacing?: string }).letterSpacing = '6px';
        } catch (_) {}
        const subY = cy + 95;
        const subSize = 34;
        ctx.font = `600 ${subSize}px 'JetBrains Mono', 'Rajdhani', monospace`;
        ctx.shadowColor = '#00e5ff';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(subText, cx, subY);

        // Fine high-tech accent line under subtitle
        const lineWidth = 540;
        ctx.lineWidth = 2;
        const grad = ctx.createLinearGradient(cx - lineWidth / 2, subY + 22, cx + lineWidth / 2, subY + 22);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.2, 'rgba(56, 189, 248, 0.8)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.8, 'rgba(56, 189, 248, 0.8)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx - lineWidth / 2, subY + 22);
        ctx.lineTo(cx + lineWidth / 2, subY + 22);
        ctx.stroke();

        // Corner sci-fi tech brackets
        const bW = lineWidth * 0.62;
        const bY = cy - fontSize * 0.65;
        const bH = (subY + 22) - bY + 10;
        ctx.strokeStyle = 'rgba(0, 220, 255, 0.35)';
        ctx.lineWidth = 2;
        // Left bracket
        ctx.beginPath();
        ctx.moveTo(cx - bW - 20, bY + 15);
        ctx.lineTo(cx - bW - 20, bY);
        ctx.lineTo(cx - bW - 5, bY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - bW - 20, bY + bH - 15);
        ctx.lineTo(cx - bW - 20, bY + bH);
        ctx.lineTo(cx - bW - 5, bY + bH);
        ctx.stroke();
        // Right bracket
        ctx.beginPath();
        ctx.moveTo(cx + bW + 20, bY + 15);
        ctx.lineTo(cx + bW + 20, bY);
        ctx.lineTo(cx + bW + 5, bY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + bW + 20, bY + bH - 15);
        ctx.lineTo(cx + bW + 20, bY + bH);
        ctx.lineTo(cx + bW + 5, bY + bH);
        ctx.stroke();
      }
    }

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  private buildLoaderPhrase(phrase: string): void {
    if (!this.loaderGroup || !this.squareGeo || !this.squareMat || !this.letterGeo) return;

    while (this.loaderGroup.children.length > 0) {
      this.loaderGroup.remove(this.loaderGroup.children[0]);
    }
    this.items = [];
    this.letterMats = [];
    this.letterTextures = [];

    const itemWidth = 0.122;
    const itemHeight = 0.155;
    const itemGap = 0.016;
    const totalPhraseWidth = phrase.length * itemWidth + (phrase.length - 1) * itemGap;
    const startX = -totalPhraseWidth / 2 + itemWidth / 2;

    const baseEntranceTime = 5.8;
    const entranceInterval = 0.125;
    const revealBaseTime = 10.8;
    const zoomBaseTime = 15.4;
    const zoomInterval = 0.095;

    for (let i = 0; i < phrase.length; i++) {
      const char = phrase[i];
      const isSpace = char === ' ';
      const itemX = startX + i * (itemWidth + itemGap);

      const square = new THREE.Mesh(this.squareGeo, this.squareMat);
      square.position.set(itemX, 0, 0);
      square.rotation.x = Math.PI * 0.5;
      square.rotation.z = Math.PI * 0.5;
      square.scale.set(0, 0, 0);
      square.renderOrder = 10020;
      square.visible = false;
      this.loaderGroup.add(square);

      let letterMesh: THREE.Mesh | null = null;

      if (!isSpace) {
        const letterTexture = this.createSingleLetterTexture(char);
        this.letterTextures.push(letterTexture);

        const letterMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          depthTest: false,
          side: THREE.DoubleSide,
          blending: THREE.NormalBlending,
          uniforms: {
            u_texture: { value: letterTexture },
            u_alpha: { value: 0 }
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec2 vUv;
            uniform sampler2D u_texture;
            uniform float u_alpha;

            void main() {
              vec4 tex = texture2D(u_texture, vUv);
              if (tex.a < 0.05 || u_alpha <= 0.001) discard;
              gl_FragColor = vec4(1.0, 1.0, 1.0, tex.a * u_alpha);
            }
          `
        });
        this.letterMats.push(letterMat);

        letterMesh = new THREE.Mesh(this.letterGeo, letterMat);
        letterMesh.position.set(itemX, 0, 0.01);
        letterMesh.rotation.x = -Math.PI * 0.5;
        letterMesh.scale.set(0, 0, 0);
        letterMesh.visible = false;
        letterMesh.renderOrder = 10020;
        this.loaderGroup.add(letterMesh);
      }

      this.items.push({
        char,
        isSpace,
        itemX,
        squareMesh: square,
        letterMesh,
        startTime: baseEntranceTime + i * entranceInterval,
        revealStartTime: revealBaseTime + i * 0.035,
        zoomStartTime: zoomBaseTime + i * zoomInterval
      });
    }
  }

  private createSingleLetterTexture(char: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.font = '900 340px "JetBrains Mono", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(char, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createScrollerTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 4096;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const text = "   ✦ I HOPE YOU LIKE IT SO FAR ?! ✦   ✦ I HOPE YOU LIKE IT SO FAR ?! ✦   ";
    const fontSize = 245;
    // Markanter, wuchtiger Demoscene-Font mit starker Vertikalbetonung
    ctx.font = `900 ${fontSize}px 'Impact', 'Rajdhani', 'Orbitron', sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Schlankes, komprimiertes High-Tech-Design (52% Breite für doppelten Textinhalt)
    ctx.save();
    ctx.scale(0.52, 1.0);

    try {
      (ctx as unknown as { letterSpacing?: string }).letterSpacing = '10px';
    } catch (_) {}

    const cy = 256;

    // 1. Neon-Cyan Aura
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#00f0ff';
    ctx.fillText(text, 60, cy);

    // 2. Chiseled Chrome Gradient (Weiß -> Ice-Cyan -> Deep Cyan)
    const grad = ctx.createLinearGradient(0, cy - 115, 0, cy + 115);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.40, '#f0fdff');
    grad.addColorStop(0.70, '#00e5ff');
    grad.addColorStop(1.0, '#0088cc');

    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fillStyle = grad;
    ctx.fillText(text, 60, cy);

    // 3. Ultra-scharfe Kontur für plastische 3D-Kanten
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeText(text, 60, cy);

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  /**
   * 15b. Cybercity Water Bottom-Right Equalizer (NUR im Wasser unten rechts, OHNE Zahlen/Rahmen)
   * Pure glowing equalizer bars standing in the water with dynamic watery reflections!
   */
  private buildCyberWaterEqualizerSystem(): void {
    this.cyberWaterEqGroup = new THREE.Group();
    this.cyberWaterEqGroup.position.set(0, -1.54, 0.46);
    this.cyberWaterEqGroup.visible = false;
    this.scene.add(this.cyberWaterEqGroup);

    // Weiße Equalizer-Balken dezent vergrößert
    const barCount = 16;
    const barW = 0.034;
    const barH = 0.42;
    const stepX = 0.050;

    // Upright bar geometry (pivot at bottom)
    const barGeo = new THREE.PlaneGeometry(barW, barH);
    barGeo.translate(0, barH * 0.5, 0);
    this.coreGeometries.push(barGeo);

    this.cyberWaterEqBars = [];
    this.cyberWaterEqMats = [];
    this.cyberWaterEqReflBars = [];
    this.cyberWaterEqReflMats = [];
    this.cyberWaterEqLevels = new Float32Array(barCount);

    for (let i = 0; i < barCount; i++) {
      // Reines, halbtotransparentes Weiß mit 10 diskreten LED-Segmenten
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.NormalBlending,
        uniforms: {
          u_level: { value: 0.1 },
          u_alpha: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float u_level;
          uniform float u_alpha;
          varying vec2 vUv;
          void main() {
            if (vUv.y > u_level || u_alpha <= 0.001) discard;
            // 10 diskrete, gestochen scharfe LED-Segmente
            float seg = step(0.24, fract(vUv.y * 10.0));
            if (seg < 0.5) discard;

            // Rein weiß & edel halbtopaz (semi-transparent ~0.48)
            gl_FragColor = vec4(vec3(1.0, 1.0, 1.0), u_alpha * 0.48);
          }
        `,
      });
      this.coreMaterials.push(mat);
      this.cyberWaterEqMats.push(mat);

      const barMesh = new THREE.Mesh(barGeo, mat);
      barMesh.position.set(i * stepX, 0, 0.01);
      barMesh.renderOrder = 890;
      this.cyberWaterEqGroup.add(barMesh);
      this.cyberWaterEqBars.push(barMesh);
    }
  }

  /**
   * 11b. SYN-2027 Surrounding Cybernetic HUD, Equalizer & Energy Vortex
   * Fills the surrounding screen space during the SYN-2027 logo sequence (41.4s - 53.0s)!
   */
  private buildSynSurroundSystems(): void {
    this.synSurroundGroup = new THREE.Group();
    this.synSurroundGroup.position.set(0, 0, 0.51);
    this.synSurroundGroup.visible = false;
    this.scene.add(this.synSurroundGroup);

    // A. Cybernetic HUD Plane Quad (Screen-filling high-tech frame & telemetry)
    const hudGeo = new THREE.PlaneGeometry(8.2, 4.6);
    this.coreGeometries.push(hudGeo);

    this.synHudMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_time: { value: 0 },
        u_alpha: { value: 0 },
        u_charge: { value: 0 },
        u_audioPulse: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_alpha;
        uniform float u_charge;
        uniform float u_audioPulse;
        varying vec2 vUv;

        float hash(float n) { return fract(sin(n) * 43758.5453123); }

        void main() {
          if (u_alpha <= 0.001) discard;
          vec2 uv = vUv * 2.0 - 1.0;
          uv.x *= 1.777;

          vec3 col = vec3(0.0);
          float a = 0.0;

          // 1. Sleek High-Tech Corner Brackets framing the 16:9 view:
          vec2 dCorner = abs(uv) - vec2(1.52, 0.82);
          float cornerH = step(abs(dCorner.y), 0.012) * step(-0.28, dCorner.x) * step(dCorner.x, 0.02);
          float cornerV = step(abs(dCorner.x), 0.012) * step(-0.28, dCorner.y) * step(dCorner.y, 0.02);
          float bracket = max(cornerH, cornerV);
          vec3 bracketCol = mix(vec3(0.0, 0.85, 1.0), vec3(1.0, 0.18, 0.45), u_charge);
          col += bracketCol * bracket * 2.2;
          a = max(a, bracket * 0.95);

          // 2. Concentric Holographic Cyber Radar Rings behind logo:
          float r = length(uv);
          float ring1 = smoothstep(0.012, 0.0, abs(r - 1.35));
          float angle = atan(uv.y, uv.x);
          float dashes = step(0.35, fract((angle + u_time * 0.35) * 20.0 / 6.28318));
          float ring1Dashed = ring1 * dashes;
          col += vec3(0.0, 0.75, 1.0) * ring1Dashed * 1.3;
          a = max(a, ring1Dashed * 0.85);

          float ring2 = smoothstep(0.010, 0.0, abs(r - 0.98));
          float dashes2 = step(0.40, fract((angle - u_time * 0.55) * 28.0 / 6.28318));
          float ring2Dashed = ring2 * dashes2;
          col += mix(vec3(0.7, 0.2, 1.0), vec3(1.0, 0.8, 0.2), u_charge) * ring2Dashed * 1.5;
          a = max(a, ring2Dashed * 0.80);

          // 3. Digital Overload Telemetry Ribbon (Top & Bottom):
          float topLine = smoothstep(0.007, 0.0, abs(uv.y - 0.78)) * step(abs(uv.x), 1.42);
          float botLine = smoothstep(0.007, 0.0, abs(uv.y + 0.78)) * step(abs(uv.x), 1.42);
          col += vec3(0.0, 0.65, 0.95) * (topLine + botLine) * 0.8;
          a = max(a, (topLine + botLine) * 0.8);

          // Progress Bar under top line:
          float barX = uv.x / 1.25;
          if (abs(uv.y - 0.74) < 0.016 && abs(barX) <= 1.0) {
            float pX = barX * 0.5 + 0.5;
            float fill = step(pX, u_charge);
            vec3 barCol = mix(vec3(0.0, 0.88, 1.0), vec3(1.0, 0.2, 0.4), u_charge);
            float segment = step(0.22, fract(pX * 32.0));
            col += barCol * fill * segment * 2.5;
            a = max(a, fill * segment * 0.9);
          }

          // 4. Tech Data Columns on Left and Right flanks:
          if (abs(uv.x) > 1.32 && abs(uv.x) < 1.45 && abs(uv.y) < 0.68) {
            float segY = fract(uv.y * 16.0);
            float ladder = step(0.35, segY);
            float rowId = floor(uv.y * 16.0);
            float activeSeg = step(hash(rowId + floor(u_time * 5.0)), 0.60 + u_charge * 0.35);
            vec3 segCol = mix(vec3(0.0, 0.85, 1.0), vec3(1.0, 0.15, 0.65), u_charge);
            col += segCol * ladder * activeSeg * 1.6;
            a = max(a, ladder * activeSeg * 0.9);
          }

          col *= (1.0 + u_audioPulse * 0.5);
          gl_FragColor = vec4(col, clamp(a * u_alpha, 0.0, 1.0));
        }
      `,
    });
    this.coreMaterials.push(this.synHudMat);

    this.synHudMesh = new THREE.Mesh(hudGeo, this.synHudMat);
    this.synHudMesh.renderOrder = 580;
    this.synSurroundGroup.add(this.synHudMesh);

    // B. Real-time 32-Band Audio Spectrum Equalizer Visualizer (Below the Logo)
    const eqCount = 32;
    const barWidth = 0.095;
    const barHeight = 0.75;
    const barGeo = new THREE.PlaneGeometry(barWidth, barHeight);
    barGeo.translate(0, barHeight * 0.5, 0); // Pivot at bottom!
    this.coreGeometries.push(barGeo);

    this.synEqBars = [];
    this.synEqMats = [];

    const eqSpan = 4.4;
    const startX = -eqSpan * 0.5;
    const stepX = eqSpan / (eqCount - 1);

    for (let i = 0; i < eqCount; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          u_level: { value: 0.2 },
          u_alpha: { value: 0 },
          u_charge: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float u_level;
          uniform float u_alpha;
          uniform float u_charge;
          varying vec2 vUv;
          void main() {
            if (vUv.y > u_level || u_alpha <= 0.001) discard;
            float seg = step(0.20, fract(vUv.y * 12.0));
            if (seg < 0.5) discard;
            vec3 col = mix(vec3(0.05, 0.88, 1.0), vec3(1.0, 0.15, 0.65), pow(vUv.y, 1.4));
            col = mix(col, vec3(1.0, 1.0, 1.0), step(0.85, vUv.y) + u_charge * 0.3);
            gl_FragColor = vec4(col * 2.0, u_alpha * 0.95);
          }
        `,
      });
      this.coreMaterials.push(mat);
      this.synEqMats.push(mat);

      const barMesh = new THREE.Mesh(barGeo, mat);
      barMesh.position.set(startX + i * stepX, -1.22, 0.01);
      barMesh.renderOrder = 585;
      this.synSurroundGroup.add(barMesh);
      this.synEqBars.push(barMesh);
    }

    // C. Energy Particle Convergence Vortex (Sparks rushing from outer space into the Logo!)
    const pCount = 260;
    this.synVortexPositions = new Float32Array(pCount * 3);
    this.synVortexRadii = new Float32Array(pCount);
    this.synVortexAngles = new Float32Array(pCount);
    this.synVortexSpeeds = new Float32Array(pCount);

    for (let i = 0; i < pCount; i++) {
      this.synVortexRadii[i] = 0.5 + Math.random() * 3.8;
      this.synVortexAngles[i] = Math.random() * Math.PI * 2.0;
      this.synVortexSpeeds[i] = 1.2 + Math.random() * 2.2;
      this.synVortexPositions[i * 3 + 0] = Math.cos(this.synVortexAngles[i]) * this.synVortexRadii[i];
      this.synVortexPositions[i * 3 + 1] = Math.sin(this.synVortexAngles[i]) * this.synVortexRadii[i] * 0.65;
      this.synVortexPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    }

    const vortexGeo = new THREE.BufferGeometry();
    vortexGeo.setAttribute('position', new THREE.BufferAttribute(this.synVortexPositions, 3));
    this.coreGeometries.push(vortexGeo);

    this.synVortexMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_alpha: { value: 0 },
        u_charge: { value: 0 },
      },
      vertexShader: `
        uniform float u_charge;
        varying vec3 vColor;
        void main() {
          float r = length(position.xy);
          float pSize = mix(5.5, 9.5, u_charge) * (1.0 + exp(-r * 1.5) * 1.2);
          gl_PointSize = pSize;
          vColor = vec3(1.0, 1.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        varying vec3 vColor;
        void main() {
          if (u_alpha <= 0.001) discard;
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float d = length(p);
          if (d > 1.0) discard;
          float spark = exp(-d * 3.5);
          gl_FragColor = vec4(vColor * (spark * 2.2), spark * u_alpha);
        }
      `,
    });
    this.coreMaterials.push(this.synVortexMat);

    this.synVortexMesh = new THREE.Points(vortexGeo, this.synVortexMat);
    this.synVortexMesh.renderOrder = 590;
    this.synSurroundGroup.add(this.synVortexMesh);
  }

  /**
   * Physikalische Simulation der 4 Silberkugeln in der rotierenden Lotto-Trommel
   */
  private updateLottoBalls(
    dt: number,
    rotX: number,
    rotY: number,
    rotZ: number,
    cubeScale: number,
    opacity: number,
    subtleBeat: number,
    globalTime: number
  ): void {
    if (!this.lottoBallGroup || this.lottoBalls.length === 0) return;

    this.lottoBallGroup.rotation.set(rotX, rotY, rotZ);
    this.lottoBallGroup.scale.set(cubeScale, cubeScale, cubeScale);

    this.lottoBallGroup.updateMatrixWorld(true);
    const worldQuat = new THREE.Quaternion();
    this.lottoBallGroup.getWorldQuaternion(worldQuat);
    const localDown = new THREE.Vector3(0, -1, 0).applyQuaternion(worldQuat.clone().invert());

    const gravityAcc = 78.0;
    const localGrav = localDown.clone().multiplyScalar(gravityAcc);

    const subSteps = 4;
    const dtSub = dt / subSteps;
    const wallRestitution = 0.22;
    const ballRestitution = 0.35;
    const rollFriction = Math.pow(0.995, dtSub * 60.0);

    for (let step = 0; step < subSteps; step++) {
      for (let i = 0; i < this.lottoBalls.length; i++) {
        const b = this.lottoBalls[i];

        b.vel.addScaledVector(localGrav, dtSub);
        b.vel.multiplyScalar(Math.pow(0.998, dtSub * 60.0));
        b.pos.addScaledVector(b.vel, dtSub);

        b.mesh.rotation.x += (b.vel.z * dtSub) / b.radius;
        b.mesh.rotation.z -= (b.vel.x * dtSub) / b.radius;
        b.mesh.rotation.y += (b.vel.x * dtSub) / (b.radius * 2.0);

        const limit = 1.075 - b.radius - 0.015;

        // X-Wände
        if (b.pos.x > limit) {
          b.pos.x = limit;
          if (b.vel.x > 0) {
            b.vel.x = -b.vel.x * wallRestitution;
            if (Math.abs(b.vel.x) < 0.01) b.vel.x = 0;
          }
          b.vel.y *= rollFriction;
          b.vel.z *= rollFriction;
        } else if (b.pos.x < -limit) {
          b.pos.x = -limit;
          if (b.vel.x < 0) {
            b.vel.x = -b.vel.x * wallRestitution;
            if (Math.abs(b.vel.x) < 0.01) b.vel.x = 0;
          }
          b.vel.y *= rollFriction;
          b.vel.z *= rollFriction;
        }

        // Y-Wände
        if (b.pos.y > limit) {
          b.pos.y = limit;
          if (b.vel.y > 0) {
            b.vel.y = -b.vel.y * wallRestitution;
            if (Math.abs(b.vel.y) < 0.01) b.vel.y = 0;
          }
          b.vel.x *= rollFriction;
          b.vel.z *= rollFriction;
        } else if (b.pos.y < -limit) {
          b.pos.y = -limit;
          if (b.vel.y < 0) {
            b.vel.y = -b.vel.y * wallRestitution;
            if (Math.abs(b.vel.y) < 0.01) b.vel.y = 0;
          }
          b.vel.x *= rollFriction;
          b.vel.z *= rollFriction;
        }

        // Z-Wände
        if (b.pos.z > limit) {
          b.pos.z = limit;
          if (b.vel.z > 0) {
            b.vel.z = -b.vel.z * wallRestitution;
            if (Math.abs(b.vel.z) < 0.01) b.vel.z = 0;
          }
          b.vel.x *= rollFriction;
          b.vel.y *= rollFriction;
        } else if (b.pos.z < -limit) {
          b.pos.z = -limit;
          if (b.vel.z < 0) {
            b.vel.z = -b.vel.z * wallRestitution;
            if (Math.abs(b.vel.z) < 0.01) b.vel.z = 0;
          }
          b.vel.x *= rollFriction;
          b.vel.y *= rollFriction;
        }
      }

      // Kugel-Kugel-Kollisionen
      for (let i = 0; i < this.lottoBalls.length; i++) {
        for (let j = i + 1; j < this.lottoBalls.length; j++) {
          const b1 = this.lottoBalls[i];
          const b2 = this.lottoBalls[j];
          const dx = b2.pos.x - b1.pos.x;
          const dy = b2.pos.y - b1.pos.y;
          const dz = b2.pos.z - b1.pos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          const minDist = b1.radius + b2.radius;
          if (distSq < minDist * minDist && distSq > 0.000001) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;
            const overlap = minDist - dist;
            b1.pos.x -= nx * overlap * 0.5;
            b1.pos.y -= ny * overlap * 0.5;
            b1.pos.z -= nz * overlap * 0.5;
            b2.pos.x += nx * overlap * 0.5;
            b2.pos.y += ny * overlap * 0.5;
            b2.pos.z += nz * overlap * 0.5;

            const rvx = b1.vel.x - b2.vel.x;
            const rvy = b1.vel.y - b2.vel.y;
            const rvz = b1.vel.z - b2.vel.z;
            const velAlongNormal = rvx * nx + rvy * ny + rvz * nz;
            if (velAlongNormal > 0) {
              const impulse = velAlongNormal * (1.0 + ballRestitution) * 0.5;
              b1.vel.x -= nx * impulse;
              b1.vel.y -= ny * impulse;
              b1.vel.z -= nz * impulse;
              b2.vel.x += nx * impulse;
              b2.vel.y += ny * impulse;
              b2.vel.z += nz * impulse;
            }
          }
        }
      }
    }

    for (const b of this.lottoBalls) {
      b.mesh.position.copy(b.pos);
    }

    if (this.lottoBallMat) {
      this.lottoBallMat.uniforms.u_opacity.value = opacity;
      this.lottoBallMat.uniforms.u_audioKick.value = subtleBeat;
      this.lottoBallMat.uniforms.u_time.value = globalTime;
    }
  }

  /**
   * Baut aus einer geladenen GLTF-Szene (Scroller_D / Scroller_E) ein vollständiges
   * Scroller-Setup inklusive 3D-Buchstabengruppen und flacher Wasserspiegelung.
   */
  private buildGltfScroller(gltfScene: THREE.Group): {
    pivot: THREE.Group;
    textGroup: THREE.Group;
    letterMeshes: (THREE.Mesh | THREE.Group)[];
    letterInitY: number[];
    reflectionPivot: THREE.Group;
    reflectionLetterMeshes: (THREE.Mesh | THREE.Group)[];
  } {
    const { letters: splitLetters, newGroup: splitGroup } = this.splitGltfIntoLetters(gltfScene);
    const box = new THREE.Box3().setFromObject(splitGroup);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    splitGroup.position.set(-center.x, -center.y, -center.z);

    const pivot = new THREE.Group();
    pivot.add(splitGroup);

    // Auf ideale Texthöhe skalieren:
    const targetHeight = 0.72;
    const s = size.y > 0 ? targetHeight / size.y : 0.071;
    pivot.scale.set(s, s, s);

    for (const letterGroup of splitLetters) {
      letterGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.material = this.gltfMaterial!;
          m.renderOrder = 900;
          m.frustumCulled = false;
        }
      });
    }

    pivot.renderOrder = 900;
    pivot.position.set(10.5, 0.38, 0.80);
    pivot.visible = false;
    this.scene.add(pivot);

    // ECHTE FLACHE WASSERSPIEGELUNG (spiegelt die bunten Prismenfarben auf den Wellen!):
    const reflGroup = new THREE.Group();
    const reflectionLetterMeshes: (THREE.Mesh | THREE.Group)[] = [];
    for (const lg of splitLetters) {
      const rlg = lg.clone(true);
      reflGroup.add(rlg);
      reflectionLetterMeshes.push(rlg);
    }
    reflGroup.position.copy(splitGroup.position);
    reflGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const rMesh = child as THREE.Mesh;
        rMesh.scale.set(1.0, 1.0, 0.015);
        rMesh.material = this.gltfReflectionMaterial!;
        rMesh.renderOrder = 890;
        rMesh.frustumCulled = false;
      }
    });

    const reflectionPivot = new THREE.Group();
    reflectionPivot.add(reflGroup);
    reflectionPivot.scale.set(s, -s * 0.40, s);
    reflectionPivot.renderOrder = 890;
    reflectionPivot.position.set(10.5, -0.38, 0.80);
    reflectionPivot.visible = false;
    this.scene.add(reflectionPivot);

    return {
      pivot,
      textGroup: splitGroup,
      letterMeshes: splitLetters,
      letterInitY: splitLetters.map((m) => m.position.y),
      reflectionPivot,
      reflectionLetterMeshes
    };
  }

  /**
   * Teilt zusammenhängende GLTF-Text-Meshes (Scroller_D / Scroller_E)
   * in eigenständige, unbeschädigte 3D-Buchstaben-Gruppen entlang der X-Achse auf.
   * Jeder Buchstabe behält seine starre, glasklare Form ohne Gummi-Verzerrungen!
   */
  private splitGltfIntoLetters(gltfGroup: THREE.Group): { letters: THREE.Group[]; newGroup: THREE.Group } {
    const meshes: THREE.Mesh[] = [];
    gltfGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        if (!m.name && child.parent && child.parent.name) {
          m.name = child.parent.name;
        }
        meshes.push(m);
      }
    });

    if (meshes.length === 0) {
      return { letters: [], newGroup: gltfGroup };
    }

    if (meshes.length > 2) {
      meshes.sort((a, b) => a.position.x - b.position.x);
      const groups: THREE.Group[] = [];
      const newG = new THREE.Group();
      for (const m of meshes) {
        const g = new THREE.Group();
        g.position.copy(m.position);
        m.position.set(0, 0, 0);
        g.add(m);
        newG.add(g);
        groups.push(g);
      }
      return { letters: groups, newGroup: newG };
    }

    const triSpans: { minX: number; maxX: number }[] = [];
    for (const mesh of meshes) {
      const pos = mesh.geometry.attributes.position;
      if (!pos) continue;
      const count = pos.count;
      for (let i = 0; i < count; i += 3) {
        const x0 = pos.getX(i);
        const x1 = pos.getX(i + 1);
        const x2 = pos.getX(i + 2);
        triSpans.push({
          minX: Math.min(x0, x1, x2),
          maxX: Math.max(x0, x1, x2),
        });
      }
    }

    if (triSpans.length === 0) {
      return { letters: [], newGroup: gltfGroup };
    }

    triSpans.sort((a, b) => a.minX - b.minX);

    const clusters: { minX: number; maxX: number }[] = [];
    let cur = { minX: triSpans[0].minX, maxX: triSpans[0].maxX };
    for (let i = 1; i < triSpans.length; i++) {
      const t = triSpans[i];
      if (t.minX <= cur.maxX + 0.35) {
        cur.maxX = Math.max(cur.maxX, t.maxX);
      } else {
        clusters.push(cur);
        cur = { minX: t.minX, maxX: t.maxX };
      }
    }
    clusters.push(cur);

    const newGroup = new THREE.Group();
    const letterGroups: THREE.Group[] = [];

    for (let k = 0; k < clusters.length; k++) {
      const leftBound = k === 0 ? -1e9 : (clusters[k - 1].maxX + clusters[k].minX) * 0.5;
      const rightBound = k === clusters.length - 1 ? 1e9 : (clusters[k].maxX + clusters[k + 1].minX) * 0.5;
      const centerX = (clusters[k].minX + clusters[k].maxX) * 0.5;

      const letterGroup = new THREE.Group();
      letterGroup.position.set(centerX, 0, 0);

      for (const mesh of meshes) {
        const posAttr = mesh.geometry.attributes.position;
        const normAttr = mesh.geometry.attributes.normal;
        const uvAttr = mesh.geometry.attributes.uv;
        if (!posAttr) continue;
        const count = posAttr.count;

        const pList: number[] = [];
        const nList: number[] = [];
        const uList: number[] = [];

        for (let i = 0; i < count; i += 3) {
          const x0 = posAttr.getX(i);
          const x1 = posAttr.getX(i + 1);
          const x2 = posAttr.getX(i + 2);
          const midX = (x0 + x1 + x2) / 3;
          if (midX >= leftBound && midX < rightBound) {
            for (let v = 0; v < 3; v++) {
              const vi = i + v;
              pList.push(posAttr.getX(vi) - centerX, posAttr.getY(vi), posAttr.getZ(vi));
              if (normAttr) {
                nList.push(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi));
              }
              if (uvAttr) {
                uList.push(uvAttr.getX(vi), uvAttr.getY(vi));
              }
            }
          }
        }

        if (pList.length > 0) {
          const subGeo = new THREE.BufferGeometry();
          subGeo.setAttribute('position', new THREE.Float32BufferAttribute(pList, 3));
          if (normAttr && nList.length > 0) {
            subGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nList, 3));
          } else {
            subGeo.computeVertexNormals();
          }
          if (uvAttr && uList.length > 0) {
            subGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uList, 2));
          }
          subGeo.computeBoundingBox();
          subGeo.computeBoundingSphere();
          const isOutline = (mesh.name && mesh.name.toLowerCase().includes('outline')) || (posAttr.count > 40000);
          const subMesh = new THREE.Mesh(subGeo, mesh.material);
          subMesh.name = isOutline ? 'outline_1' : 'fill';
          subMesh.frustumCulled = false;
          subMesh.castShadow = mesh.castShadow;
          subMesh.receiveShadow = mesh.receiveShadow;
          letterGroup.add(subMesh);
        }
      }

      newGroup.add(letterGroup);
      letterGroups.push(letterGroup);
    }

    return { letters: letterGroups, newGroup };
  }

  public update(context: DemoSceneContext): void {
    const { sceneTime, globalTime, bassIntensity, width, height } = context;
    if (width && height && Math.abs(this.camera.aspect - context.aspectRatio) > 0.001) {
      this.resize(width, height);
    }
    this.currentSceneTime = sceneTime;
    const pulse = Math.sin(globalTime * 3.5) * 0.2 + 0.2;

    // ECHTE Live Audio-Reaktivität (Reines Web Audio API FFT-Signal)
    const audioKick = Math.min(1.0, (bassIntensity ?? 0));
    // Stefan / Beat-Snare Fix: Saubere, impulsstarke Snare-Reaktion ohne jedes Grundzittern / Jitter!
    const snarePulse = Math.min(1.0, (context.snareIntensity ?? 0));

    // 1. ZUERST HINTERGRUND: 0.0s bis 1.8s
    const bgFadeDuration = 1.8;
    const bgFadeProgress = Math.min(sceneTime / bgFadeDuration, 1.0);
    const smoothBgFade = bgFadeProgress * bgFadeProgress * (3.0 - 2.0 * bgFadeProgress);

    // 9. Hintergrund-Aufblitzen (Flash) genau beim Verschwinden des letzten Buchstabens:
    // Der letzte Buchstabe (Index 23 'O') startet bei 19.405s und löst sich bis 21.255s auf.
    const flashHitTime = 21.255;
    const flashDuration = 0.85;
    let flashIntensity = 0.0;
    if (sceneTime >= flashHitTime && sceneTime < flashHitTime + flashDuration) {
      const flashElapsed = sceneTime - flashHitTime;
      // Explosiver Blitz mit organischem exponentiellem Abklingen
      flashIntensity = Math.exp(-flashElapsed * 5.2);
    }

    if (this.bgMaterial) {
      this.bgMaterial.uniforms.u_time.value = globalTime;
      this.bgMaterial.uniforms.u_fadeIn.value = smoothBgFade;
      this.bgMaterial.uniforms.u_audioPulse.value = pulse;
      this.bgMaterial.uniforms.u_flash.value = flashIntensity;
    }

    // 2. DANN CINEMASCOPE VON OBEN UND UNTEN MIT ABBREMSEN: 1.8s bis 3.6s
    const barStart = 1.8;
    const barDuration = 1.8;
    const barProgress = Math.min(Math.max((sceneTime - barStart) / barDuration, 0.0), 1.0);
    // Quartic ease-out for heavy cinematic deceleration ("Abbremsen")
    const easeBars = 1.0 - Math.pow(1.0 - barProgress, 4.0);

    const barHeight = 10.0;
    // Satter, klassischer Cinemascope-Balken (16.5% der Bildschirmhöhe) – echte Kinoleiste mit reichlich Raum
    const frustumHalfH = 5.15 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const barThicknessFraction = 0.165;
    const barInnerY = frustumHalfH * (1.0 - barThicknessFraction);

    const finalTopY = barInnerY + barHeight / 2;
    const startTopY = finalTopY + 2.5;
    const currentTopY = startTopY + (finalTopY - startTopY) * easeBars;

    const finalBottomY = -barInnerY - barHeight / 2;
    const startBottomY = finalBottomY - 2.5;
    const currentBottomY = startBottomY + (finalBottomY - startBottomY) * easeBars;

    // BERECHNUNG DES BILDSCHIRM-KIPP-EFFEKTS NACH LINKS (ab 40.0s):
    let screenTiltAngle = 0.0;
    const tiltStart = 40.0;
    const maxTilt = 0.22; // Positiv = Gegen den Uhrzeigersinn: Linke Seite sinkt nach unten = KIPPEN NACH LINKS!

    if (sceneTime >= tiltStart) {
      const tiltElapsed = sceneTime - tiltStart;
      if (tiltElapsed < 0.9) {
        // Kippt dynamisch und kraftvoll nach links
        const t = tiltElapsed / 0.9;
        const easeInTilt = Math.sin(t * Math.PI * 0.5);
        screenTiltAngle = maxTilt * easeInTilt;
      } else if (tiltElapsed < 3.8) {
        // Bleibt stabil nach links geneigt, während alle Sterne bis ganz nach draußen abrollen
        screenTiltAngle = maxTilt;
      } else if (tiltElapsed < 5.2) {
        // Richtet sich erst nachdem wirklich ALLE Sterne aus dem Bild gerollt sind wieder auf
        const tReturn = (tiltElapsed - 3.8) / 1.4;
        const settle = 1.0 - Math.pow(1.0 - tReturn, 3.0) + Math.sin(tReturn * Math.PI) * 0.05;
        screenTiltAngle = maxTilt * (1.0 - Math.min(1.0, settle));
      } else {
        screenTiltAngle = 0.0;
      }
    }

    if (this.topBarMesh) {
      this.topBarMesh.rotation.z = screenTiltAngle;
      this.topBarMesh.position.set(-currentTopY * Math.sin(screenTiltAngle), currentTopY * Math.cos(screenTiltAngle), -5.15);
    }
    if (this.bottomBarMesh) {
      this.bottomBarMesh.rotation.z = screenTiltAngle;
      this.bottomBarMesh.position.set(-currentBottomY * Math.sin(screenTiltAngle), currentBottomY * Math.cos(screenTiltAngle), -5.15);
    }

    // Weiche Cinemascope-Schatten oben & unten mitführen (folgen perfekt den Balken & dem Kippen!)
    const shadowHeight = 0.55;
    const currentTopEdge = currentTopY - barHeight / 2;
    const currentBottomEdge = currentBottomY + barHeight / 2;
    const shadowCenterTopY = currentTopEdge - shadowHeight / 2;
    const shadowCenterBottomY = currentBottomEdge + shadowHeight / 2;

    if (this.topShadowMesh) {
      this.topShadowMesh.rotation.z = screenTiltAngle;
      this.topShadowMesh.position.set(-shadowCenterTopY * Math.sin(screenTiltAngle), shadowCenterTopY * Math.cos(screenTiltAngle), -5.145);
    }
    if (this.bottomShadowMesh) {
      this.bottomShadowMesh.rotation.z = screenTiltAngle;
      this.bottomShadowMesh.position.set(-shadowCenterBottomY * Math.sin(screenTiltAngle), shadowCenterBottomY * Math.cos(screenTiltAngle), -5.145);
    }

    const barsFade = sceneTime >= barStart ? 1.0 : 0.0;
    if (this.glassMaterialTop) {
      this.glassMaterialTop.uniforms.u_fadeIn.value = barsFade;
    }
    if (this.glassMaterialBottom) {
      this.glassMaterialBottom.uniforms.u_fadeIn.value = barsFade;
    }
    if (this.topShadowMat) {
      this.topShadowMat.uniforms.u_fadeIn.value = barsFade;
    }
    if (this.bottomShadowMat) {
      this.bottomShadowMat.uniforms.u_fadeIn.value = barsFade;
    }

    // 3. DANN SYNTHEK LOGO FADE-IN: 3.6s bis 5.8s
    const logoFadeStart = 3.6;
    const logoFadeDuration = 2.2;
    const logoFadeProgress = Math.min(Math.max((sceneTime - logoFadeStart) / logoFadeDuration, 0.0), 1.0);
    const smoothLogoFade = logoFadeProgress * logoFadeProgress * (3.0 - 2.0 * logoFadeProgress);

    if (this.logoMaterial) {
      this.logoMaterial.uniforms.u_time.value = globalTime;
      this.logoMaterial.uniforms.u_fadeIn.value = smoothLogoFade;
      this.logoMaterial.uniforms.u_audioPulse.value = pulse;
    }

    // 4. QUADRATE ENTRANCE: 5.8s bis 10.8s (Aufbau der 24 Kacheln)
    // 5. REVEAL: 10.8s bis 12.5s ("WHERE CREATIVITY MEETS TECHNOLOGY")
    // 6. 1.5 SEKUNDEN WARTEN: 12.5s bis 14.0s (Szene steht still & wirkt!)
    // 7. DANN LOGO NACH UNTEN LINKS: ab 14.0s (Dauer 3.6s, bis 17.6s)
    const flightStart = 14.0;
    const flightDuration = 3.6;
    const flightProgress = Math.min(Math.max((sceneTime - flightStart) / flightDuration, 0.0), 1.0);
    
    // Smooth Quintic easeInOut
    const easeFlight = flightProgress < 0.5
      ? 16.0 * Math.pow(flightProgress, 5.0)
      : 1.0 - Math.pow(-2.0 * flightProgress + 2.0, 5.0) / 2.0;

    const startX = 0.0;
    const startY = 0.35;

    // Dynamische Bildschirmgrenzen für Logo auf z = 0.35 (100% fehlerfrei auf JEDEM Seitenverhältnis!)
    const distLogo = Math.max(0.1, this.camera.position.z - 0.35);
    const halfHLogo = distLogo * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const halfWLogo = halfHLogo * this.camera.aspect;

    const startScale = 1.08;
    // HJ-WuethrichLogo2.png: Ca. 50% kleiner (scale 0.19) wie gewünscht, exakt vertikal eingemittet
    const targetScale = 0.19;
    const targetScaleX = targetScale;
    const targetScaleY = targetScale;

    // Vertikale Zentrierung im unteren Cinemascope-Balken (oben und unten exakt eingemittet):
    const barCenterY = -halfHLogo * (1.0 - barThicknessFraction * 0.5);
    const targetY = barCenterY;

    // Horizontale Ausrichtung: Abstand nach links exakt identisch wie oben & unten:
    const visibleHalfW = 1.58 * targetScaleX;
    const edgeMargin = 0.16;
    const leftX = -halfWLogo + edgeMargin + visibleHalfW;
    const rightX = halfWLogo - edgeMargin - visibleHalfW;
    const targetX = leftX;

    const currentX = startX + (targetX - startX) * easeFlight;
    const currentY = startY + (targetY - startY) * easeFlight;

    const currentScaleX = startScale + (targetScaleX - startScale) * easeFlight;
    const currentScaleY = startScale + (targetScaleY - startScale) * easeFlight;

    let finalLogoX = currentX;
    let finalScaleX = currentScaleX;
    let finalScaleY = currentScaleY;

    // 7b. DAS PERIODISCHE GUMMIBALL-SLIDE (ab 25.8s, alle 30 Sekunden hin und her):
    // Logo unten slidet mit Tempo von links nach rechts (und nach 30s wieder zurück nach links, etc.),
    // dockt optisch perfekt an die Kanten an und federt dort mit einem feinen, saftigen Gummiball-Rebound ein!
    const bounceTriggerTime = 25.8;
    if (sceneTime < 117.0) {
      if (this.logoMesh && this.logoMesh.parent !== this.scene) {
        this.scene.add(this.logoMesh);
      }
      if (sceneTime >= tiltStart) {
        const slideStart = 40.1;
        const slideDuration = 1.15;

        let localLogoX = leftX;
        if (sceneTime < slideStart) {
          localLogoX = rightX;
        } else if (sceneTime < slideStart + slideDuration) {
          const sT = (sceneTime - slideStart) / slideDuration;
          const easeSlide = Math.pow(sT, 2.2);
          localLogoX = rightX + (leftX - rightX) * easeSlide;
        } else {
          const tBounce = sceneTime - (slideStart + slideDuration);
          const bounceFreq = 9.5;
          const decay = Math.exp(-tBounce * 3.5);
          const reboundDist = 0.16 * decay * Math.abs(Math.sin(tBounce * bounceFreq));
          localLogoX = leftX + reboundDist;

          const squash = Math.exp(-tBounce * 4.2) * Math.max(0.0, Math.cos(tBounce * bounceFreq));
          finalScaleX = targetScaleX * (1.0 - squash * 0.32);
          finalScaleY = targetScaleY * (1.0 + squash * 0.42);
        }

        const localLogoY = targetY;
        finalLogoX = localLogoX * Math.cos(screenTiltAngle) - localLogoY * Math.sin(screenTiltAngle);
        const tiltedLogoY = localLogoX * Math.sin(screenTiltAngle) + localLogoY * Math.cos(screenTiltAngle);

        if (this.logoMesh) {
          this.logoMesh.position.x = finalLogoX;
          this.logoMesh.position.y = tiltedLogoY;
          this.logoMesh.position.z = 0.35;
          this.logoMesh.rotation.z = screenTiltAngle;
          this.logoMesh.scale.set(finalScaleX, finalScaleY, 1.0);
        }
      } else if (sceneTime >= bounceTriggerTime) {
        const travelDuration = 1.15; // 1.15 Sekunden für den Slide
        const cycleInterval = 30.0; // Alle 30 Sekunden Seitenwechsel!

        const elapsed = sceneTime - bounceTriggerTime;
        const cycleIndex = Math.floor(elapsed / cycleInterval);
        const cycleTime = elapsed % cycleInterval;

        // Gerade Zyklen (0, 2, 4...) wandern nach rechts; ungerade Zyklen (1, 3, 5...) wandern nach links zurück:
        const toRight = (cycleIndex % 2 === 0);
        const fromX = toRight ? leftX : rightX;
        const toX = toRight ? rightX : leftX;

        if (cycleTime < travelDuration) {
          // Butterweicher Hermite Smoothstep-Slide quer über die Cinemascope-Leiste
          const slideT = cycleTime / travelDuration;
          const easeSlide = slideT * slideT * (3.0 - 2.0 * slideT);
          finalLogoX = fromX + (toX - fromX) * easeSlide;
        } else {
          // Zarter, elastischer Gummiball-Aufprall an der Wand
          const tBounce = cycleTime - travelDuration;
          const bounceFreq = 9.5;
          const decay = Math.exp(-tBounce * 3.5);
          const reboundDist = 0.16 * decay * Math.abs(Math.sin(tBounce * bounceFreq));

          // Rebound federt von der Wand weg nach innen
          finalLogoX = toRight ? (rightX - reboundDist) : (leftX + reboundDist);

          // Elastischer Squash & Stretch direkt an der Wand
          const squash = Math.exp(-tBounce * 4.2) * Math.max(0.0, Math.cos(tBounce * bounceFreq));
          finalScaleX = targetScaleX * (1.0 - squash * 0.32);
          finalScaleY = targetScaleY * (1.0 + squash * 0.42);
        }
      }

      if (this.logoMesh && sceneTime < tiltStart) {
        this.logoMesh.position.x = finalLogoX;
        this.logoMesh.position.y = currentY;
        this.logoMesh.position.z = 0.35;
        this.logoMesh.scale.set(finalScaleX, finalScaleY, 1.0);
      }
    }

    if (this.logoMaterial) {
      this.logoMaterial.uniforms.u_blendLogo.value = easeFlight;
      // 3D wave tilt smoothly flattens to 0.0 (pure 2D flat presentation)
      this.logoMaterial.uniforms.u_tilt.value = 1.0 - easeFlight;
    }

    // 8. LETTER ZOOM & FLY (ab 16.3s): Buchstabe für Buchstabe fliegt in den Vordergrund
    const flashTime = 21.255;

    // Sanftes Erscheinen der Quadrate-Linie (5.8s bis 10.8s) mit garantiertem Sicherheitsabstand zum grossen Logo!
    if (this.loaderGroup) {
      const liftStart = 5.8;
      const liftEnd = 10.8;
      const liftProgress = Math.min(Math.max((sceneTime - liftStart) / (liftEnd - liftStart), 0.0), 1.0);
      const smoothLift = liftProgress < 0.5
        ? 4.0 * liftProgress * liftProgress * liftProgress
        : 1.0 - Math.pow(-2.0 * liftProgress + 2.0, 3.0) / 2.0;

      const startY = -0.52;
      const targetY = -0.48;
      this.loaderGroup.position.x = 0.0;
      this.loaderGroup.position.y = startY + (targetY - startY) * smoothLift;
    }

    // Animate each Square and its Reveal transformation
    const flipInDuration = 0.75;
    const morphDuration = 0.70;

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      const { isSpace, itemX, squareMesh, letterMesh, startTime, revealStartTime, zoomStartTime } = item;

      if (sceneTime < startTime) {
        squareMesh.visible = false;
        squareMesh.scale.set(0, 0, 0);
        if (letterMesh) {
          letterMesh.visible = false;
          letterMesh.scale.set(0, 0, 0);
          letterMesh.position.set(itemX, 0, 0.01);
          letterMesh.rotation.set(-Math.PI * 0.5, 0, 0);
          letterMesh.renderOrder = 10020;
        }
        continue;
      }

      // Dynamisches Erscheinen in einer Welle von ganz unten nach oben (einer nach dem anderen!)
      if (sceneTime >= startTime && sceneTime < revealStartTime) {
        squareMesh.visible = true;
        squareMesh.renderOrder = 10020;
        const elapsed = sceneTime - startTime;

        if (elapsed < flipInDuration) {
          const rawT = Math.min(elapsed / flipInDuration, 1.0);
          const ease = 1.0 - Math.pow(1.0 - rawT, 3.8);
          const bounceOvershoot = Math.sin(rawT * Math.PI) * 0.22 * Math.exp(-rawT * 2.8);

          // Steigt von ganz unten (-1.75m) dynamisch empor mit elastischem Einpendeln
          const startBottomY = -1.75;
          const curY = startBottomY * (1.0 - ease) + bounceOvershoot;

          const rotAngle = (1.0 - ease) * (Math.PI * 0.5);
          squareMesh.position.set(itemX, curY, 0);
          squareMesh.rotation.x = rotAngle;
          squareMesh.rotation.z = rotAngle;
          squareMesh.scale.set(ease, ease, ease);
        } else {
          // Sanfte Schwingungswelle nach dem Eintreffen im Verbund:
          const wavePhase = (sceneTime * 4.2 - i * 0.28);
          const waveBob = Math.sin(wavePhase) * 0.012;
          squareMesh.position.set(itemX, waveBob, 0);
          squareMesh.rotation.set(0, 0, 0);
          squareMesh.scale.set(1.0, 1.0, 1.0);
        }

        if (letterMesh) {
          letterMesh.visible = false;
          letterMesh.scale.set(0, 0, 0);
          letterMesh.position.set(itemX, 0, 0.01);
          letterMesh.rotation.set(-Math.PI * 0.5, 0, 0);
          letterMesh.renderOrder = 10020;
        }
      } 
      // Reveal Transformation
      else if (sceneTime >= revealStartTime) {
        const elapsedReveal = sceneTime - revealStartTime;
        const revealT = Math.min(elapsedReveal / morphDuration, 1.0);

        if (isSpace) {
          if (revealT < 1.0) {
            squareMesh.visible = true;
            squareMesh.position.set(itemX, 0, 0);
            squareMesh.renderOrder = 10020;
            squareMesh.rotation.x = -revealT * (Math.PI * 0.5);
            const fade = Math.max(0, 1.0 - revealT);
            squareMesh.scale.set(fade, fade, fade);
          } else {
            squareMesh.visible = false;
          }
        } else if (letterMesh) {
          const letMat = letterMesh.material as THREE.ShaderMaterial;

          if (revealT < 0.5) {
            const sqT = revealT * 2.0;
            squareMesh.visible = true;
            squareMesh.position.set(itemX, 0, 0);
            squareMesh.renderOrder = 10020;
            squareMesh.rotation.x = -sqT * (Math.PI * 0.5);
            squareMesh.scale.set(1.0 - sqT * 0.5, 1.0 - sqT * 0.5, 1.0 - sqT * 0.5);

            letterMesh.visible = false;
            letterMesh.position.set(itemX, 0, 0.01);
            letterMesh.scale.set(0, 0, 0);
            letterMesh.renderOrder = 10020;
          } else if (revealT < 1.0) {
            squareMesh.visible = false;
            letterMesh.visible = true;
            // Strictly locked to origin line position
            letterMesh.position.set(itemX, 0, 0.01);
            letterMesh.renderOrder = 10020;

            const letT = (revealT - 0.5) * 2.0;
            const letEase = 1.0 - Math.pow(1.0 - letT, 3.0);
            letterMesh.rotation.set(-(1.0 - letEase) * (Math.PI * 0.5), 0, 0);
            // Strictly bounded: 0.0 to 1.0, NEVER enlarged!
            const clampedScale = Math.min(Math.max(letEase, 0.0), 1.0);
            letterMesh.scale.set(clampedScale, clampedScale, clampedScale);
            letMat.uniforms.u_alpha.value = clampedScale;
          } else {
            // Full reveal achieved
            squareMesh.visible = false;

            if (sceneTime < zoomStartTime) {
              // Resting proudly in the centered phrase until zoom flight starts!
              letterMesh.visible = true;
              letterMesh.position.set(itemX, 0, 0.01);
              letterMesh.rotation.set(0, 0, 0);
              letterMesh.scale.set(1.0, 1.0, 1.0);
              letterMesh.renderOrder = 10020;
              letMat.uniforms.u_alpha.value = 1.0;
            } else {
              // ZOOM & FLY: Buchstabe für Buchstabe fliegt nacheinander in den Vordergrund
              // und weit ÜBER DIE CINEMASCOPE-BALKEN HINWEG!
              const flyElapsed = sceneTime - zoomStartTime;
              const flyDuration = 2.15; // Harmonische Lebensdauer: Alle Buchstaben vor dem Blitz bei 21.255s fertig!
              const flyT = Math.min(flyElapsed / flyDuration, 1.0);

              if (flyT >= 1.0 || sceneTime >= flashTime) {
                // Nach Erreichen der Maximalgröße vollständig verschwunden
                letterMesh.visible = false;
                letMat.uniforms.u_alpha.value = 0.0;
              } else {
                letterMesh.visible = true;
                // Beschleunigter Flug auf den Betrachter zu
                const easeMotion = Math.pow(flyT, 1.95);

                const groupX = this.loaderGroup ? this.loaderGroup.position.x : 0.0;
                const groupY = this.loaderGroup ? this.loaderGroup.position.y : -0.20;
                const groupZ = this.loaderGroup ? this.loaderGroup.position.z : 0.20;

                // Flugbahn von der Buchstaben-Position genau in die Mitte des Screens (0, 0) direkt auf den Zuschauer zu:
                const startLocalX = itemX;
                const targetLocalX = 0.0 - groupX;
                const currentLocalX = startLocalX + (targetLocalX - startLocalX) * easeMotion;

                const startLocalY = 0.0;
                const targetLocalY = 0.0 - groupY;
                const currentLocalY = startLocalY + (targetLocalY - startLocalY) * easeMotion;

                // Z bewegt sich nah an die Kamera (Kamera bei 5.2, Ziel bei 4.88) -> fliegt voll aus dem Screen heraus!
                const startLocalZ = 0.01;
                const targetLocalZ = 4.88 - groupZ;
                const currentLocalZ = startLocalZ + (targetLocalZ - startLocalZ) * easeMotion;

                letterMesh.position.set(currentLocalX, currentLocalY, currentLocalZ);

                // Buchstabe wächst riesig heran mitten vor der Linse und überdeckt die Kinobalken oben & unten:
                const growth = 1.0 + easeMotion * 8.5;
                letterMesh.scale.set(growth, growth, 1.0);

                // LÄNGERE LEBENSDAUER:
                // Buchstabe bleibt während des gesamten Flugs über die Balken VOLL SICHTBAR (alpha = 1.0)!
                // Erst ganz am Ende (ab flyT >= 0.85) fadet er elegant und seidig-weich aus:
                let alpha = 1.0;
                if (flyT >= 0.85) {
                  const fadeT = (flyT - 0.85) / 0.15;
                  const smoothFade = fadeT * fadeT * (3.0 - 2.0 * fadeT);
                  alpha = Math.max(0.0, 1.0 - smoothFade);
                }
                letMat.uniforms.u_alpha.value = alpha;

                // RENDER ORDER 10020 + i: LIEGT GARANTIERT IM LAYER ÜBER DEN CINEMASCOPE-BALKEN (9999)!
                letterMesh.renderOrder = 10020 + i;
              }
            }
          }
        }
      }
    }

    // 5. Rock-solid static camera: NO zoom, NO wobble, completely motionless frame!
    this.camera.position.set(0, 0, 5.2);
    this.camera.lookAt(0, 0, 0);

    // 6. Cosmic Stars Motion (Drift -> Accelerating 3D Camera Warp -> Steering Spaceship flight through the stars)
    const warpStartTime = 16.3;

    if (this.particlesMesh && this.particlesMaterial) {
      const geo = this.particlesMesh.geometry;
      const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
      const count = this.particleCount;

      let glowIntensity = 1.0;
      const pointSize = 1.1; // Sterne bleiben in der selben feinen Größe (50% der früheren Größe)

      const bx = 26.0;
      const by = 15.0;
      const zMin = -22.0;
      const zMax = 4.5;
      const zSpan = zMax - zMin;

      // Phase 1 & 2: 0.0s bis 21.255s
      // Mathematisch nahtloser C²-stetiger Übergang (stetige Position, Geschwindigkeit & Beschleunigung, 0 Jerk!)
      if (sceneTime < flashTime) {
        const isWarp = sceneTime >= warpStartTime;
        const warpProgress = isWarp ? Math.min((sceneTime - warpStartTime) / (flashTime - warpStartTime), 1.0) : 0.0;

        // C² Hermite-Quintic Glättungskurve (6w⁵ - 15w⁴ + 10w³): 1. und 2. Ableitung bei w=0 sind exakt 0!
        const w2 = warpProgress * warpProgress;
        const w3 = w2 * warpProgress;
        const quinticFade = isWarp ? 1.0 - (6.0 * w2 * w3 - 15.0 * w2 * warpProgress + 10.0 * w3) : 1.0;

        // Vorwärtsflug: Vor 16.3s exakt 0.0.
        // Bei 16.3s setzt er mit Anfangsgeschwindigkeit = 0 und Ruck = 0 (w^3.5) butterweich an und beschleunigt exponentiell!
        const forwardTravel = isWarp ? Math.pow(warpProgress, 3.5) * 62.0 : 0.0;

        // Glow wächst harmonisch und stufenlos vom Ruheglimmen zum Flash an
        const baseGlow = 1.15 + Math.sin(sceneTime * 1.5) * 0.25 + pulse * 0.25;
        glowIntensity = baseGlow + Math.pow(warpProgress, 2.0) * 1.5;

        // Rotationswinkel: 100% kontinuierlich ohne jeden Winkelsprung
        const rotZ = sceneTime * 0.14 * (0.35 + 0.65 * quinticFade);
        const rotY = Math.sin(sceneTime * 0.16) * 0.16 * quinticFade;
        const rotX = Math.cos(sceneTime * 0.13) * 0.10 * quinticFade;

        const cosZ = Math.cos(rotZ);
        const sinZ = Math.sin(rotZ);
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        // Perspektivische Warp-Aufweitung (setzt erst mit dem Vorwärtsflug weich ein)
        const spreadAmount = Math.pow(warpProgress, 2.2) * 0.32;

        for (let i = 0; i < count; i++) {
          const ix = i * 3;
          const spd = this.starSpeeds[i];

          const sx = this.starInitPos[ix + 0];
          const sy = this.starInitPos[ix + 1];
          let sz = this.starInitPos[ix + 2] + forwardTravel * spd;

          // Endlose Zirkulation im Raum
          sz = zMin + (((sz - zMin) % zSpan) + zSpan) % zSpan;

          // 3D-Perspektive: Sterne streben bei hoher Vorwärtsgeschwindigkeit weich nach außen
          const zNorm = (sz - zMin) / zSpan;
          const spread = 1.0 + Math.pow(zNorm, 2.0) * spreadAmount;

          const px = sx * spread;
          const py = sy * spread;

          // 1. Sanfter Pitch um die X-Achse
          const y1 = py * cosX - sz * sinX;
          const z1 = py * sinX + sz * cosX;

          // 2. Sanfter Yaw um die Y-Achse
          const x2 = px * cosY + z1 * sinY;
          const z2 = -px * sinY + z1 * cosY;

          // 3. Majestätische Rotation um die Z-Sichtachse
          const x3 = x2 * cosZ - y1 * sinZ;
          const y3 = x2 * sinZ + y1 * cosZ;

          this.starCurPos[ix + 0] = x3;
          this.starCurPos[ix + 1] = y3;
          this.starCurPos[ix + 2] = z2;
        }
      }
      // Phase 3: ab 21.255s (Nach dem BLITZ: Als Raumschiff-Pilot in alle Richtungen durch die Sterne kurven & fliegen!)
      else {
        const dt = sceneTime - flashTime;

        // Glühender Peak beim Blitz, danach dauerhaft starker leuchtender Neon-Glow
        const flashDecay = Math.exp(-dt * 3.5);
        glowIntensity = 2.6 + flashDecay * 2.0;

        // ABLAUF FÜR ABBREMSEN & TENNISBALL-HÜPFEN:
        // 34.0s bis 35.0s: Sterne werden innerhalb von exakt 1.0s kontinuierlich langsamer bis zum Stillstand!
        // Ab 35.0s: Schwerkraft greift, Sterne fallen wie Tennisbälle auf den unsichtbaren Boden und hüpfen 2-3 Mal!
        const slowdownStart = 34.0;
        const slowdownDuration = 1.0; // Exakt 1 Sekunde bis zum Stillstand
        const freezeTime = slowdownStart + slowdownDuration; // 35.0s
        const dtSlowdownStart = slowdownStart - flashTime;

        let dtEffective = dt;
        let shipZEffective = 62.0 + dt * 26.0;

        if (sceneTime >= slowdownStart) {
          const tSlow = Math.min((sceneTime - slowdownStart) / slowdownDuration, 1.0);
          // Sanftes quadratisches Abbremsen: v(t) = v0 * (1 - t)^2
          // Integral von (1 - u)^2 ist u - u^2 + u^3 / 3
          const travelIntegral = tSlow - tSlow * tSlow + (tSlow * tSlow * tSlow) / 3.0;

          dtEffective = dtSlowdownStart + travelIntegral;
          shipZEffective = 62.0 + dtSlowdownStart * 26.0 + travelIntegral * 26.0;
        }

        // Raumschiff-Steuerung mit dtEffective (bremst bis 35.0s vollständig auf Stillstand ab
        // und richtet den Horizont sanft schnurgerade parallel zu den Bildrändern aus!)
        let easeLevel = 0.0;
        if (sceneTime >= slowdownStart) {
          const tSlow = Math.min((sceneTime - slowdownStart) / slowdownDuration, 1.0);
          easeLevel = tSlow * tSlow * (3.0 - 2.0 * tSlow); // Smoothstep 0.0 -> 1.0
        }
        const levelFactor = 1.0 - easeLevel;

        const yaw = (Math.sin(dtEffective * 0.75) * 0.42 + Math.sin(dtEffective * 0.32) * 0.22) * levelFactor;
        const pitch = (Math.cos(dtEffective * 0.55) * 0.30 + Math.sin(dtEffective * 0.22) * 0.15) * levelFactor;
        const roll = (-Math.cos(dtEffective * 0.75) * 0.45) * levelFactor; // Querneigung in die Kurve (Banking)

        // Raumschiff-Position im Koordinatenraum
        const shipX = Math.sin(dtEffective * 0.75) * 14.0;
        const shipY = Math.cos(dtEffective * 0.55) * 8.0;
        const shipZ = shipZEffective;

        const cosR = Math.cos(roll);
        const sinR = Math.sin(roll);
        const cosP = Math.cos(pitch);
        const sinP = Math.sin(pitch);
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);

        const zMin = -22.0;
        const zMax = 4.5;
        const zSpan = zMax - zMin;

        // Tennisball-Physik aktiv ab Sekunde 35.0
        const isBouncing = sceneTime >= freezeTime;
        const bounceElapsed = isBouncing ? sceneTime - freezeTime : 0.0;
        const g = 13.5; // Erdbeschleunigung

        for (let i = 0; i < count; i++) {
          const ix = i * 3;
          const spd = this.starSpeeds[i];

          // Stern-Weltposition
          const wx = this.starInitPos[ix + 0];
          const wy = this.starInitPos[ix + 1];
          const wz = this.starInitPos[ix + 2];

          // Relativer Vektor vom Raumschiff zum Stern
          let dx = wx - shipX;
          let dy = wy - shipY;
          let dz = wz - shipZ * spd;

          // Endlose 3D-Weltraum-Hülle um das Raumschiff herum
          dx = ((dx + bx * 0.5) % bx + bx) % bx - bx * 0.5;
          dy = ((dy + by * 0.5) % by + by) % by - by * 0.5;
          dz = zMin + (((dz - zMin) % zSpan) + zSpan) % zSpan;

          // 3D-Kamera-Transformation der Raumschiff-Steuerung (Roll -> Pitch -> Yaw)
          const x1 = dx * cosR - dy * sinR;
          const y1 = dx * sinR + dy * cosR;

          const y2 = y1 * cosP - dz * sinP;
          const z2 = y1 * sinP + dz * cosP;

          let x3 = x1 * cosY + z2 * sinY;
          let finalY = y2;
          let z3 = -x1 * sinY + z2 * cosY;
          let finalZ = z3;

          // AB 35.0s: ECHTE TENNISBALL-PHYSIK (FALLEN & 2-3 MAL HOCHSPRINGEN)!
          if (isBouncing) {
            // Pseudorandom Hash für individuellen, lebendigen Charakter pro Stern
            const rand1 = Math.abs(Math.sin(i * 127.1 + 311.7));
            const rand2 = Math.abs(Math.cos(i * 269.5 + 183.3));
            const rand3 = Math.abs(Math.sin(i * 419.2 + 71.9));

            // Reale 3D-Bodenfläche mit voller Raumtiefe (große Bälle vorn, kleinere hinten):
            const floorY = -1.60 + (rand1 - 0.5) * 0.04;
            // Der Horizont in der Ferne schließt schnurgerade auf Z = -11.0 ab:
            const floorZ = Math.max(-11.0, Math.min(2.5, z3));
            finalZ = floorZ;

            // Kaskaden-Auslöse-Versatz (0.0 bis 0.25s) für organischen, natürlichen Fall
            const dropDelay = rand2 * 0.25;
            const starT = bounceElapsed - dropDelay;

            // 1. Sterne, die zum Stillstand-Zeitpunkt bereits UNTERHALB des Bodens im Offscreen-Bereich waren:
            // Sie fallen einfach weiter nach unten in den Abgrund – sie poppen NIEMALS auf den sichtbaren Boden!
            if (y2 <= floorY) {
              if (starT > 0.0) {
                finalY = y2 - 0.5 * g * starT * starT;
              } else {
                finalY = y2;
              }
            } else {
              // 2. Jeder Stern am sichtbaren Himmel fällt exakt von seiner ECHTEN Position aus (KEIN Teleportieren, kein Neuleeren!)
              const initialHeight = y2 - floorY;

              // Tennisball Elastizitätsbeiwert (Restitution e = 0.58 bis 0.66)
              const e = 0.58 + rand3 * 0.08;

              // 1. Freier Fall aus seiner tatsächlichen Höhe:
              const t0 = Math.sqrt((2.0 * initialHeight) / g);
              const v0 = Math.sqrt(2.0 * g * initialHeight);

              // 2. Sprung 1 (ca. 38% der Ausgangshöhe):
              const v1 = v0 * e;
              const t1 = (2.0 * v1) / g;

              // 3. Sprung 2 (ca. 14% der Ausgangshöhe):
              const v2 = v1 * e;
              const t2 = (2.0 * v2) / g;

              // 4. Sprung 3 (ca. 5% der Ausgangshöhe - kleiner letzter Hopser):
              const v3 = v2 * e;
              const t3 = (2.0 * v3) / g;

              // Zarte horizontale Roll- / Streubewegung wie ein echter Tennisball:
              const driftVel = (rand1 - 0.5) * 0.28;

              if (starT <= 0.0) {
                // Schwebt noch regungslos genau an seiner angehaltenen Position in der Luft!
                finalY = y2;
              } else if (starT < t0) {
                // 1. Freier Fall nach unten
                finalY = y2 - 0.5 * g * starT * starT;
                x3 += driftVel * starT;
              } else if (starT < t0 + t1) {
                // 1. Rebound / Erstes Hochspringen
                const tau = starT - t0;
                finalY = floorY + (v1 * tau - 0.5 * g * tau * tau);
                x3 += driftVel * (t0 + tau * 0.65);
              } else if (starT < t0 + t1 + t2) {
                // 2. Rebound / Zweites Hochspringen
                const tau = starT - (t0 + t1);
                finalY = floorY + (v2 * tau - 0.5 * g * tau * tau);
                x3 += driftVel * (t0 + t1 * 0.65 + tau * 0.35);
              } else if (starT < t0 + t1 + t2 + t3) {
                // 3. Rebound / Letzter kleiner Hopser
                const tau = starT - (t0 + t1 + t2);
                finalY = floorY + (v3 * tau - 0.5 * g * tau * tau);
                x3 += driftVel * (t0 + t1 * 0.65 + t2 * 0.35 + tau * 0.15);
              } else {
                // Erst NACH den Sprüngen liegt der Stern ruhig auf dem Boden!
                finalY = floorY;
                x3 += driftVel * (t0 + t1 * 0.65 + t2 * 0.35 + t3 * 0.15);
              }

              // Bodenkontakt begrenzen
              finalY = Math.max(floorY, finalY);

              // AB 40.0s: BILD KIPPT NACH LINKS & STERNE ROLLEN AUS DEM SCREEN!
              if (sceneTime >= tiltStart) {
                const rollT = Math.max(0.0, sceneTime - tiltStart);
                // Hangabtriebskraft lässt alle Tennisbälle nach links beschleunigen
                const rollAccel = 5.8 * (0.85 + rand3 * 0.35);
                const rollDist = 0.5 * rollAccel * rollT * rollT;
                const localX = x3 - rollDist;

                // Rollt absolut kontinuierlich und natürlich auf dem gekippten Boden aus dem Bild!
                // Keine vorzeitige Klippe und kein vorzeitiges Verschwinden im Sichtbereich!
                x3 = localX * Math.cos(screenTiltAngle) - floorY * Math.sin(screenTiltAngle);
                finalY = localX * Math.sin(screenTiltAngle) + floorY * Math.cos(screenTiltAngle);
              }
            }
          }

          this.starCurPos[ix + 0] = x3;
          this.starCurPos[ix + 1] = finalY;
          this.starCurPos[ix + 2] = finalZ;
        }
      }

      posAttr.needsUpdate = true;

      let starsAlpha = Math.min(smoothBgFade * 0.85 + flashIntensity * 0.35, 1.0);
      if (sceneTime >= 44.8) {
        // Erst ab 44.8s (wenn alle Sterne weit außerhalb des Bildschirms gerollt sind)
        starsAlpha *= Math.max(0.0, 1.0 - (sceneTime - 44.8) / 0.8);
      }

      this.particlesMaterial.uniforms.u_time.value = globalTime;
      this.particlesMaterial.uniforms.u_alpha.value = starsAlpha;
      this.particlesMaterial.uniforms.u_glowIntensity.value = glowIntensity;
      this.particlesMaterial.uniforms.u_pointSize.value = pointSize;
    }

    // 9. Cyber Warp Rings & Core Artifact Animations (ab 21.255s)
    if (sceneTime >= flashHitTime) {
      const warpTime = sceneTime - flashHitTime;
      // Gleichmäßiger Fade-in des Tunnels direkt nach dem Blitz
      const tunnelFade = Math.min(warpTime / 1.4, 1.0);

      // Dynamischer 3D-Schlangenlinien-Verlauf des Tunnels (hin & her, auf & ab)
      const getTunnelPath = (z: number, t: number) => {
        // Hin und her (horizontales Schweifen)
        const x = Math.sin(t * 1.35 + z * 0.11) * 1.55 + Math.cos(t * 0.70 + z * 0.055) * 0.75;
        // Auf und ab (vertikales Schweifen)
        const y = Math.cos(t * 1.15 + z * 0.13) * 1.15 + Math.sin(t * 0.65 + z * 0.065) * 0.55;
        // Dynamisches Banking in den Kurven
        const roll = Math.sin(t * 1.35 + z * 0.11) * 0.22;
        return { x, y, roll };
      };

      // PHASE 1: Der Hexagon-Tunnel
      const tunnelIntroDuration = 1.8; // 1.8s für das Hereinschießen des Tunnels von ganz hinten
      if (this.warpRingsGroup) {
        if (sceneTime >= 30.0) {
          // Ab Sekunde 30.0 ist der Tunnel komplett ausgelaufen und 100% verschwunden!
          this.warpRingsGroup.visible = false;
        } else {
          this.warpRingsGroup.visible = true;

          const ringZMin = -28.0;
          const ringZMax = 4.0;
          const ringZSpan = ringZMax - ringZMin;
          const streamSpeed = 7.2;

          // Auslauf-Logik ab 28.0s bis 30.0s:
          const isDraining = sceneTime >= 28.0;
          const drainProgress = isDraining ? Math.min((sceneTime - 28.0) / 2.0, 1.0) : 0.0;
          // Die Leerzone wandert von hinten (-28) nach vorn (+4)
          const drainCutoffZ = ringZMin + drainProgress * (ringZSpan + 6.0);
          const drainFade = 1.0 - drainProgress;

          const numRings = this.warpRings.length;
          for (let r = 0; r < numRings; r++) {
            const ring = this.warpRings[r];
            // Regulärer 3D-Vorwärtsstrom
            let rzNormal = (-26.0 + r * (ringZSpan / numRings)) + warpTime * streamSpeed;
            rzNormal = ringZMin + (((rzNormal - ringZMin) % ringZSpan) + ringZSpan) % ringZSpan;

            let rz = rzNormal;
            let ringIntroFade = 1.0;

            if (warpTime < tunnelIntroDuration) {
              // Einführung von ganz hinten: Alle Ringe starten tief in der Ferne und schießen nach vorn!
              const tIntro = warpTime / tunnelIntroDuration;
              // Cubic Ease-Out: Schießt mit Highspeed aus der Tiefe hervor und fächert sich vor der Kamera auf
              const easeIntro = 1.0 - Math.pow(1.0 - tIntro, 3.0);

              // Ring r startet tief im Raum (zwischen -34 und -48)
              const rzStart = -34.0 - (numRings - 1 - r) * 0.9;
              rz = rzStart + (rzNormal - rzStart) * easeIntro;

              // Sanftes Einblenden beim Herausschießen aus dem tiefen Schwarz
              ringIntroFade = Math.min(Math.max((rz - (-32.0)) / 5.0, 0.0), 1.0);
            }

            // Auslaufen: Ringe, die hinter der Schnittlinie liegen, spawnen nicht mehr neu!
            if (isDraining && rz < drainCutoffZ) {
              ring.visible = false;
              continue;
            } else {
              ring.visible = true;
            }

            // Tunnel windet sich dynamisch durch den Raum (hin und her, auf und ab)
            const path = getTunnelPath(rz, warpTime);
            ring.position.set(path.x, path.y, rz);
            ring.rotation.z = path.roll + sceneTime * 0.12 + r * 0.22;
            ring.scale.set(1.0, 1.0, 1.0); // Tunnel ist NICHT audio-reaktiv - formstabil!

            // Gleichmäßiger, edler Hexagon-Tunnel-Fade im satten GLOW-Design
            const zNorm = (rz - ringZMin) / ringZSpan;
            const edgeFade = Math.sin(Math.max(0.0, Math.min(1.0, zNorm)) * Math.PI);
            const fade = ringIntroFade * edgeFade * (isDraining ? drainFade : 1.0);

            const mats = (ring.userData as { mats?: THREE.Material[] })?.mats;
            if (mats && mats.length >= 4) {
              mats[0].opacity = fade * 0.95; // Core Laser-Hexagon
              mats[1].opacity = fade * 0.75; // Electric Cyan Glow
              mats[2].opacity = fade * 0.50; // Outer Deep Blue Halo
              mats[3].opacity = fade * 0.85; // Corner Glow Nodes
            }
          }
        }
      }

      // PHASE 2: Direkt nachdem sich der Tunnel aufgefächert hat (nach 1.9s), fliegt der Cube von GAAAANNNZZ hinten durch den Tunnel nach vorn!
      const cubeSpawnDelay = 1.9; // Spawnt direkt nach der Tunnel-Einführung
      const cubeFlyDuration = 2.4; // 2.4s majestätischer Anflug

      // Der Würfel existiert AUSSCHLIESSLICH in Szene 1 / Phase 2 (bis 35.0s)!
      // In allen nachfolgenden Szenen (SYN 2027 Logo, Cyber-Wasser etc.) bleibt er vollständig entfernt.
      if (this.coreGroup) {
        if (warpTime < cubeSpawnDelay || sceneTime >= 35.0) {
          // Vor dem Spawn ODER nachdem der Würfel weich auf 0 ausgefadet ist (ab 35.0s):
          // Cube ist 100% KOMPLETT unsichtbar und aus ALLEN nachfolgenden Szenen entfernt!
          this.coreGroup.visible = false;
          if (this.lottoBallGroup) this.lottoBallGroup.visible = false;
          if (this.cubeWaterSplashMesh) this.cubeWaterSplashMesh.visible = false;
          if (this.cubeWaterSprayMesh) this.cubeWaterSprayMesh.visible = false;
        } else {
          this.coreGroup.visible = true;
          if (this.lottoBallGroup) this.lottoBallGroup.visible = true;

          // RenderOrder 500: Streng und ausnahmslos HINTER den Cinemascope-Balken (9999)!
          this.coreGroup.renderOrder = 500;
          this.coreGroup.traverse((child) => {
            child.renderOrder = 500;
          });
          if (this.cubeEdgesGroup) {
            this.cubeEdgesGroup.renderOrder = 505;
            this.cubeEdgesGroup.traverse((child) => {
              child.renderOrder = 505;
            });
          }
          if (this.lottoBallGroup) {
            this.lottoBallGroup.renderOrder = 510;
            for (const b of this.lottoBalls) {
              b.mesh.renderOrder = 510;
            }
          }
          if (this.cubeFacesMesh) {
            this.cubeFacesMesh.renderOrder = 515;
          }

          const cubeFlyTime = warpTime - cubeSpawnDelay;
          const flyT = Math.min(cubeFlyTime / cubeFlyDuration, 1.0);
          // Sanftes Abbremsen vor der Kamera (Cubic Ease-Out)
          const ease = 1.0 - Math.pow(1.0 - flyT, 3.0);

          // Start von GAAAANNNZZZ hinten im Tunnel (z = -34) bis direkt vor die Kamera (z = -2.4)
          const startZ = -34.0;
          const targetZ = -2.4;
          const cubeFade = Math.min(cubeFlyTime / 0.45, 1.0);

          // Ab 31.0s: Würfel bewegt sich noch näher zur Kamera und hört auf sich zu drehen,
          // bis seine Vorderseite zum neuen soliden Hintergrund der Szene wird!
          const zoomStart = 31.0;
          const zoomDuration = 2.8; // Bis 33.8s dockt die Seite vollflächig als Hintergrund an
          const isZooming = sceneTime >= zoomStart;
          const zoomT = isZooming ? Math.min((sceneTime - zoomStart) / zoomDuration, 1.0) : 0.0;
          // Smooth Hermite S-Curve
          const easeZoom = zoomT < 0.5
            ? 4.0 * zoomT * zoomT * zoomT
            : 1.0 - Math.pow(-2.0 * zoomT + 2.0, 3.0) / 2.0;

          // WEICHES AUSFADEN (33.8s bis 35.0s) - KEIN HARTER CUT!
          let cubeEndFade = 1.0;
          if (sceneTime >= 33.8) {
            const fadeOutT = Math.min((sceneTime - 33.8) / 1.2, 1.0);
            const smoothFadeOut = fadeOutT * fadeOutT * (3.0 - 2.0 * fadeOutT);
            cubeEndFade = Math.max(0.0, 1.0 - smoothFadeOut);
          }

          // Position: Von Z = -2.4 noch viel näher an die Kamera (Z = 4.98, Kamera bei 5.20)
          // sodass der Würfel auch auf 21:9 & 32:9 Monitoren den gesamten Screen zu 100% lückenlos ausfüllt!
          const normalZ = startZ + (targetZ - startZ) * ease;
          const targetCloseZ = 4.98;
          const finalZ = normalZ + (targetCloseZ - normalZ) * easeZoom;

          // X/Y-Zentrierung: Glidet sanft aus der Schlangenlinie in die optische Bildschirmmitte (0, 0)
          const corePath = getTunnelPath(normalZ, warpTime);
          const finalX = corePath.x * (1.0 - easeZoom);
          const finalY = corePath.y * (1.0 - easeZoom);
          this.coreGroup.position.set(finalX, finalY, finalZ);
          this.coreGroup.rotation.z = corePath.roll * (1.0 - easeZoom);

          // Kamera bleibt felsenfest stabil und geradeaus gerichtet (Cinemascope-Balken & Logo perfekt ruhig)
          this.camera.position.set(0, 0, 5.2);
          this.camera.rotation.set(0, 0, 0);

          // Drehung: Hört auf sich zu drehen und richtet die Vorderseite exakt plan zur Kamera aus (0, 0, 0)
          let rotX = warpTime * 1.35;
          let rotY = warpTime * 1.85;
          let rotZ = warpTime * 0.95;

          if (isZooming) {
            const brake = 1.0 - easeZoom;
            rotX = (zoomStart - flashHitTime) * 1.35 * brake;
            rotY = (zoomStart - flashHitTime) * 1.85 * brake;
            rotZ = (zoomStart - flashHitTime) * 0.95 * brake;
          }

          // Audio-Reaktivität: Edle, geschmeidige Beat-Reaktion auf den echten Takt (KEIN Zittern / Jitter!)
          const audioActive = Math.min(Math.max(0.0, (flyT - 0.5) / 0.5), 1.0);
          const activeBeat = Math.min(1.0, snarePulse) * audioActive;
          const subtleBeat = activeBeat * 0.035;

          // WICHTIG: Würfel vergrößert sich beim Zoom massiv um das 8.5-Fache,
          // sodass alle Kanten, Eckknoten und Seitenwände auch auf 21:9 Bildschirmen weit außerhalb des Screens liegen!
          const zoomScale = 1.0 + easeZoom * 7.5;
          // Pulsiert dezent, musikalisch und geschmeidig im Takt:
          const cubeScale = (1.0 + subtleBeat * (1.0 - easeZoom)) * zoomScale;

          // 1. TRANSPARENTE MILCHGLAS-FLÄCHEN DES WÜRFELS
          if (this.cubeFacesMesh && this.cubeFacesMat) {
            this.cubeFacesMesh.rotation.set(rotX, rotY, rotZ);
            this.cubeFacesMesh.scale.set(cubeScale, cubeScale, cubeScale);
            this.cubeFacesMat.uniforms.u_opacity.value = cubeFade * 0.62 * cubeEndFade;
            this.cubeFacesMat.uniforms.u_audioKick.value = subtleBeat * 2.0;
          }

          // 2. LEUCHTENDER NEON-RÖHREN-WÜRFEL (Verblasst beim Zoom vollständig zu 0.0)
          const outerFade = Math.max(0.0, 1.0 - easeZoom * 2.5) * cubeEndFade;
          if (this.cubeEdgesGroup) {
            this.cubeEdgesGroup.rotation.set(rotX, rotY, rotZ);
            this.cubeEdgesGroup.scale.set(cubeScale, cubeScale, cubeScale);
          }

          if (this.cubeCoreMat) {
            this.cubeCoreMat.opacity = cubeFade * 0.88 * outerFade;
            this.cubeCoreMat.color.setRGB(0.75, 0.96, 1.0);
          }

          if (this.cubeGlowMat) {
            this.cubeGlowMat.opacity = cubeFade * (0.60 + subtleBeat * 0.25) * outerFade;
            this.cubeGlowMat.color.setRGB(0.12, 0.82, 1.0);
          }

          // 3. SILBERNE LOTTO-KUGELN WIRBELN IM INNEREN DES WÜRFELS (Lotto-Trommel-Effekt)
          if (this.lottoBallGroup && this.lottoBalls.length > 0) {
            this.lottoBallGroup.rotation.set(rotX, rotY, rotZ);
            this.lottoBallGroup.scale.set(cubeScale, cubeScale, cubeScale);

            const dt = Math.min(Math.max(sceneTime - (this.lottoLastTime || sceneTime - 0.016), 0.001), 0.033);
            this.lottoLastTime = sceneTime;

            // ECHTE WELT-SCHWERKRAFT (GRAVITY):
            // Schwerkraft zieht in der realen Welt immer strikt nach unten (0, -1, 0).
            // Wir transformieren die Welt-Schwerkraft exakt in das lokale Koordinatensystem des rotierenden Würfels:
            this.lottoBallGroup.updateMatrixWorld(true);
            const worldQuat = new THREE.Quaternion();
            this.lottoBallGroup.getWorldQuaternion(worldQuat);
            const localDown = new THREE.Vector3(0, -1, 0).applyQuaternion(worldQuat.clone().invert());

            // Massive, spürbare Gravitationsbeschleunigung (78 m/s² für spürbar hohes Gewicht):
            const gravityAcc = 78.0;
            const localGrav = localDown.clone().multiplyScalar(gravityAcc);

            // 4 Physik-Substeps pro Frame für felsenfest stabile, harte Kontakte ohne Wackeln/Eindringen:
            const subSteps = 4;
            const dtSub = dt / subSteps;

            const wallRestitution = 0.22; // Satter Stoß mit lebendigem Abrollen
            const ballRestitution = 0.35; // Dynamischer Kugel-Kugel-Stoß wie bei echten Kugellagern
            const rollFriction = Math.pow(0.995, dtSub * 60.0); // Hohe Rollfreudigkeit (minimale Glas-Rollreibung!)

            for (let step = 0; step < subSteps; step++) {
              // 1. Schwerkraft & Bewegungsintegration
              for (let i = 0; i < this.lottoBalls.length; i++) {
                const b = this.lottoBalls[i];

                // Schwere Schwerkraft zieht sofort nach unten
                b.vel.addScaledVector(localGrav, dtSub);

                // Nahezu reibungsfreies Rollen & Dahingleiten auf Glas (0.998):
                b.vel.multiplyScalar(Math.pow(0.998, dtSub * 60.0));

                // Positions-Schritt
                b.pos.addScaledVector(b.vel, dtSub);

                // Roll-Eigenrotation synchron zur Bewegung:
                b.mesh.rotation.x += (b.vel.z * dtSub) / b.radius;
                b.mesh.rotation.z -= (b.vel.x * dtSub) / b.radius;
                b.mesh.rotation.y += (b.vel.x * dtSub) / (b.radius * 2.0);

                // 2. Kollision mit den 6 Innenwänden des Würfels (S = 2.15, Grenze = 1.075 - Radius - Puffer)
                const limit = 1.075 - b.radius - 0.015;

                // X-Wände
                if (b.pos.x > limit) {
                  b.pos.x = limit;
                  if (b.vel.x > 0) {
                    b.vel.x = -b.vel.x * wallRestitution;
                    if (Math.abs(b.vel.x) < 0.01) b.vel.x = 0;
                  }
                  // Sanfte Rollreibung an der Wand
                  b.vel.y *= rollFriction;
                  b.vel.z *= rollFriction;
                } else if (b.pos.x < -limit) {
                  b.pos.x = -limit;
                  if (b.vel.x < 0) {
                    b.vel.x = -b.vel.x * wallRestitution;
                    if (Math.abs(b.vel.x) < 0.01) b.vel.x = 0;
                  }
                  b.vel.y *= rollFriction;
                  b.vel.z *= rollFriction;
                }

                // Y-Wände (Boden / Decke)
                if (b.pos.y > limit) {
                  b.pos.y = limit;
                  if (b.vel.y > 0) {
                    b.vel.y = -b.vel.y * wallRestitution;
                    if (Math.abs(b.vel.y) < 0.01) b.vel.y = 0;
                  }
                  b.vel.x *= rollFriction;
                  b.vel.z *= rollFriction;
                } else if (b.pos.y < -limit) {
                  b.pos.y = -limit;
                  if (b.vel.y < 0) {
                    b.vel.y = -b.vel.y * wallRestitution;
                    if (Math.abs(b.vel.y) < 0.01) b.vel.y = 0;
                  }
                  b.vel.x *= rollFriction;
                  b.vel.z *= rollFriction;
                }

                // Z-Wände
                if (b.pos.z > limit) {
                  b.pos.z = limit;
                  if (b.vel.z > 0) {
                    b.vel.z = -b.vel.z * wallRestitution;
                    if (Math.abs(b.vel.z) < 0.01) b.vel.z = 0;
                  }
                  b.vel.x *= rollFriction;
                  b.vel.y *= rollFriction;
                } else if (b.pos.z < -limit) {
                  b.pos.z = -limit;
                  if (b.vel.z < 0) {
                    b.vel.z = -b.vel.z * wallRestitution;
                    if (Math.abs(b.vel.z) < 0.01) b.vel.z = 0;
                  }
                  b.vel.x *= rollFriction;
                  b.vel.y *= rollFriction;
                }
              }

              // 3. Kugel-Kugel-Kollisionen: Felsenfeste elastische Trennung schwerer Vollmetall-Kugeln
              for (let i = 0; i < this.lottoBalls.length; i++) {
                for (let j = i + 1; j < this.lottoBalls.length; j++) {
                  const b1 = this.lottoBalls[i];
                  const b2 = this.lottoBalls[j];
                  const dx = b2.pos.x - b1.pos.x;
                  const dy = b2.pos.y - b1.pos.y;
                  const dz = b2.pos.z - b1.pos.z;
                  const distSq = dx * dx + dy * dy + dz * dz;
                  const minDist = b1.radius + b2.radius;
                  if (distSq < minDist * minDist && distSq > 0.000001) {
                    const dist = Math.sqrt(distSq);
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const nz = dz / dist;
                    const overlap = minDist - dist;
                    b1.pos.x -= nx * overlap * 0.5;
                    b1.pos.y -= ny * overlap * 0.5;
                    b1.pos.z -= nz * overlap * 0.5;
                    b2.pos.x += nx * overlap * 0.5;
                    b2.pos.y += ny * overlap * 0.5;
                    b2.pos.z += nz * overlap * 0.5;

                    const rvx = b1.vel.x - b2.vel.x;
                    const rvy = b1.vel.y - b2.vel.y;
                    const rvz = b1.vel.z - b2.vel.z;
                    const velAlongNormal = rvx * nx + rvy * ny + rvz * nz;
                    if (velAlongNormal > 0) {
                      const impulse = velAlongNormal * (1.0 + ballRestitution) * 0.5;
                      b1.vel.x -= nx * impulse;
                      b1.vel.y -= ny * impulse;
                      b1.vel.z -= nz * impulse;
                      b2.vel.x += nx * impulse;
                      b2.vel.y += ny * impulse;
                      b2.vel.z += nz * impulse;
                    }
                  }
                }
              }
            }

            // Mesh-Positionen für das Rendering aktualisieren
            for (const b of this.lottoBalls) {
              b.mesh.position.copy(b.pos);
            }

            if (this.lottoBallMat) {
              this.lottoBallMat.uniforms.u_opacity.value = cubeFade * cubeEndFade;
              this.lottoBallMat.uniforms.u_audioKick.value = subtleBeat * 2.0;
              this.lottoBallMat.uniforms.u_time.value = globalTime;
            }
          }
        }
      }
    } else {
      // VOR DEM BLITZ ODER NACH SPACE / RESET:
      // Tunnel und Würfel sind 100% unsichtbar! Keine Fragmente im Speicher!
      if (this.warpRingsGroup) this.warpRingsGroup.visible = false;
      if (this.coreGroup) this.coreGroup.visible = false;
    }

    // 10. Sci-Fi Storyline Typography Sequences (In-Flight Texts)
    // Alle Texte sliden rein HORIZONTAL von LINKS nach RECHTS mit sanftem Abbremsen (unten links)!
    if (this.textMeshes.length >= 4) {
      // Dynamische Grenzen auf Text-Tiefe (z = 0.52, camera auf z = 5.2): 100% immer im Sichtbereich!
      const distText = Math.max(0.1, this.camera.position.z - 0.52);
      const halfHText = distText * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
      const halfWText = halfHText * this.camera.aspect;

      // PlaneGeometry ist 3.6 x 0.9, also halbe Breite = 1.8, halbe Höhe = 0.45
      const textHalfW = 1.8;
      const textHalfH = 0.45;
      const textSafeMarginX = 0.52;
      const textSafeMarginY = 0.46;

      const restX = -halfWText + textHalfW + textSafeMarginX;
      const restY = -halfHText + textHalfH + textSafeMarginY;
      const offX = -halfWText - textHalfW - 1.2;
      const offY = restY;

      // TEXT 0: "13 YEARS OF SILENCE ARE OVER." (22.0s - 27.0s)
      const mesh0 = this.textMeshes[0];
      const mat0 = this.textMaterials[0];
      const start0 = 22.0;
      const end0 = 27.0;

      if (sceneTime >= start0 && sceneTime <= end0) {
        mesh0.visible = true;
        const elapsed = sceneTime - start0;

        let curX = restX;
        let curY = restY;
        let rotZ = 0.0;
        let alpha = 1.0;

        if (elapsed < 0.75) {
          // Fährt rein horizontal von LINKS nach RECHTS ein mit sanftem Abbremsen
          const tIn = elapsed / 0.75;
          const easeIn = 1.0 - Math.pow(1.0 - tIn, 3.5);
          curX = offX + (restX - offX) * easeIn;
          curY = restY;
          rotZ = 0.0;
          alpha = Math.min(tIn / 0.35, 1.0);
        } else if (sceneTime < 26.4) {
          // Bleibt 100% statisch unten links stehen!
          curX = restX;
          curY = restY;
          rotZ = 0.0;
          alpha = 1.0;
        } else {
          // Fadet sanft aus vor Text 1
          const tOut = (sceneTime - 26.4) / 0.6;
          alpha = Math.max(0.0, 1.0 - tOut);
          curX = restX;
          curY = restY;
        }

        mesh0.position.set(curX, curY, 0.52);
        mesh0.rotation.z = rotZ;
        mesh0.scale.set(1.0, 1.0, 1.0);

        const glintT = Math.min(Math.max((elapsed - 0.4) / 1.6, 0.0), 1.0);
        mat0.uniforms.u_alpha.value = alpha;
        mat0.uniforms.u_glint.value = glintT;
        mat0.uniforms.u_audioPulse.value = 0.0;
      } else {
        mesh0.visible = false;
        mat0.uniforms.u_alpha.value = 0.0;
      }

      // TEXT 1: "VECTREX71 IS BACK" (27.0s - 32.0s)
      const mesh1 = this.textMeshes[1];
      const mat1 = this.textMaterials[1];
      const start1 = 27.0;
      const end1 = 32.0;

      if (sceneTime >= start1 && sceneTime <= end1) {
        mesh1.visible = true;
        const elapsed = sceneTime - start1;

        let curX = restX;
        let curY = restY;
        let rotZ = 0.0;
        let alpha = 1.0;

        if (elapsed < 0.75) {
          // Fährt rein horizontal von LINKS nach RECHTS ein mit sanftem Abbremsen
          const tIn = elapsed / 0.75;
          const easeIn = 1.0 - Math.pow(1.0 - tIn, 3.5);
          curX = offX + (restX - offX) * easeIn;
          curY = restY;
          rotZ = 0.0;
          alpha = Math.min(tIn / 0.35, 1.0);
        } else if (sceneTime < 31.4) {
          // Bleibt 100% statisch unten links stehen!
          curX = restX;
          curY = restY;
          rotZ = 0.0;
          alpha = 1.0;
        } else {
          // Fadet sanft aus vor Text 2
          const tOut = (sceneTime - 31.4) / 0.6;
          alpha = Math.max(0.0, 1.0 - tOut);
          curX = restX;
          curY = restY;
        }

        mesh1.position.set(curX, curY, 0.52);
        mesh1.rotation.z = rotZ;
        mesh1.scale.set(1.0, 1.0, 1.0);

        const glintT = Math.min(Math.max((elapsed - 0.3) / 1.6, 0.0), 1.0);
        mat1.uniforms.u_alpha.value = alpha;
        mat1.uniforms.u_glint.value = glintT;
        mat1.uniforms.u_audioPulse.value = 0.0;
      } else {
        mesh1.visible = false;
        mat1.uniforms.u_alpha.value = 0.0;
      }

      // TEXT 2: "LET'S REVIVE THE DEMOSCENE" (32.0s - 37.0s)
      const mesh2 = this.textMeshes[2];
      const mat2 = this.textMaterials[2];
      const start2 = 32.0;
      const end2 = 37.0;

      if (sceneTime >= start2 && sceneTime <= end2) {
        mesh2.visible = true;
        const elapsed = sceneTime - start2;

        let curX = restX;
        let curY = restY;
        let rotZ = 0.0;
        let alpha = 1.0;

        if (elapsed < 0.75) {
          // Fährt rein horizontal von LINKS nach RECHTS ein mit sanftem Abbremsen
          const tIn = elapsed / 0.75;
          const easeIn = 1.0 - Math.pow(1.0 - tIn, 3.5);
          curX = offX + (restX - offX) * easeIn;
          curY = restY;
          rotZ = 0.0;
          alpha = Math.min(tIn / 0.35, 1.0);
        } else if (sceneTime < 36.4) {
          // Bleibt 100% statisch unten links stehen!
          curX = restX;
          curY = restY;
          rotZ = 0.0;
          alpha = 1.0;
        } else {
          // Fadet sauber aus vor Sekunde 37
          const tOut = (sceneTime - 36.4) / 0.6;
          alpha = Math.max(0.0, 1.0 - tOut);
          curX = restX;
          curY = restY;
        }

        mesh2.position.set(curX, curY, 0.52);
        mesh2.rotation.z = rotZ;
        mesh2.scale.set(1.0, 1.0, 1.0);

        const glintT = Math.min(Math.max((elapsed - 0.3) / 1.6, 0.0), 1.0);
        mat2.uniforms.u_alpha.value = alpha;
        mat2.uniforms.u_glint.value = glintT;
        mat2.uniforms.u_audioPulse.value = 0.0;
      } else {
        mesh2.visible = false;
        mat2.uniforms.u_alpha.value = 0.0;
      }

      // TEXT 3: "PREPARE YOURSELF TO WITNESS" (37.0s - 43.5s)
      const mesh3 = this.textMeshes[3];
      const mat3 = this.textMaterials[3];
      const start3 = 37.0;
      const end3 = 43.5;

      if (sceneTime >= start3 && sceneTime <= end3) {
        const elapsed = sceneTime - start3;

        let localX = restX;
        let localY = restY;
        let alpha = 1.0;

        if (elapsed < 0.75) {
          // Fährt rein horizontal von LINKS nach RECHTS ein mit sanftem Abbremsen
          const tIn = elapsed / 0.75;
          const easeIn = 1.0 - Math.pow(1.0 - tIn, 3.5);
          localX = offX + (restX - offX) * easeIn;
          localY = restY;
          alpha = Math.min(tIn / 0.35, 1.0);
        } else if (sceneTime < 40.0) {
          // Bleibt 100% statisch unten links bis zum Kippen bei 40.0s
          localX = restX;
          localY = restY;
          alpha = 1.0;
        } else {
          // AB 40.0s: KIPPT ZUSAMMEN MIT DEN STERNEN NACH LINKS AUS DEM BILD!
          const tSlide = sceneTime - 40.0;
          const slideDist = 0.5 * 3.4 * tSlide * tSlide;
          localX = restX - slideDist;
          localY = restY;
          alpha = Math.max(0.0, Math.min(1.0, (localX + 5.0) / 1.5));
        }

        // Tilted World Coordinates
        const worldX = localX * Math.cos(screenTiltAngle) - localY * Math.sin(screenTiltAngle);
        const worldY = localX * Math.sin(screenTiltAngle) + localY * Math.cos(screenTiltAngle);

        mesh3.position.set(worldX, worldY, 0.52);
        mesh3.rotation.z = screenTiltAngle;
        mesh3.visible = (localX > -5.2);
        mesh3.scale.set(1.0, 1.0, 1.0);

        const glintT = Math.min(Math.max((elapsed - 0.3) / 1.6, 0.0), 1.0);
        mat3.uniforms.u_alpha.value = alpha;
        mat3.uniforms.u_glint.value = glintT;
        mat3.uniforms.u_audioPulse.value = 0.0;
      } else {
        mesh3.visible = false;
        mat3.uniforms.u_alpha.value = 0.0;
      }
    }

    // 11. Hero Title "SYN-2027" (Logo) & 12. Supernova Explosion at 53.0s
    // Kippt bei 41.4s über die Schräge herein, bremst im Zentrum bei 44.2s ab.
    // Von 45.0s bis 53.0s baut sich die Musik zum Höhepunkt auf:
    // - Das Logo bläht sich rhythmisch pulsierend unter enormem Innendruck auf
    // - Es zittert immer heftiger (hochfrequente elektrische Zitter-Vibration)
    // - Es glüht immer weißer auf, bis es bei Sekunde 53.0 völlig gleißend weiß ist
    // - Bei Sekunde 53.0: KABOOOM! Vollständige Supernova-Explosion in 1600 Cyber-Trümmer & Schockwelle!
    if (this.heroTitleMesh && this.heroTitleMat) {
      const heroSlideStart = 41.4;
      const explodeTime = 53.0;

      if (sceneTime >= heroSlideStart && sceneTime < explodeTime) {
        this.heroTitleMesh.visible = true;

        const startX = 5.2; // Weit rechts außerhalb auf der Schräge
        const targetX = 0.0;
        let localX = targetX;
        let localY = 0.0;

        if (sceneTime < 44.2) {
          // Rutscht von rechts herab und bremst ab
          const sProgress = (sceneTime - heroSlideStart) / (44.2 - heroSlideStart);
          const easeSlide = 1.0 - Math.pow(1.0 - sProgress, 3.2);
          localX = startX + (targetX - startX) * easeSlide;
        } else {
          // Zarter elastischer Settle-Rebound beim Einpendeln in der Mitte
          const tSettle = sceneTime - 44.2;
          const rebound = Math.exp(-tSettle * 4.2) * Math.sin(tSettle * 9.0) * 0.05;
          localX = targetX + rebound;
        }

        // Tilted World Coordinates
        const worldX = localX * Math.cos(screenTiltAngle) - localY * Math.sin(screenTiltAngle);
        const worldY = localX * Math.sin(screenTiltAngle) + localY * Math.cos(screenTiltAngle);

        // Fadet beim Eintreffen sauber ein
        const alpha = Math.min((sceneTime - heroSlideStart) / 0.45, 1.0);

        // Glanz-Streif wandert über das Logo sobald es im Zentrum abbremst
        const glintT = Math.min(Math.max((sceneTime - 43.6) / 1.6, 0.0), 1.0);

        // AUFLADUNG, AUFBLÄHEN, ZITTERN & WEISSGLÜHEN (45.0s - 53.0s):
        let scale = 1.0 + snarePulse * 0.05;
        let jitterX = 0.0;
        let jitterY = 0.0;
        let jitterRot = 0.0;
        let whiteHot = 0.0;

        if (sceneTime >= 45.0) {
          const chargeT = Math.min((sceneTime - 45.0) / (explodeTime - 45.0), 1.0); // 0.0 bei 45s -> 1.0 bei 53s

          // 1. AUFBLÄHEN (Swelling & Breathing Expansion):
          // Das Logo dehnt sich stetig aus (bis zu +45% Größe) mit einem immer schnelleren Herzschlag-Puls
          const swell = Math.pow(chargeT, 2.0) * 0.45;
          const heartFreq = 8.0 + chargeT * 32.0; // Atem-Frequenz wird dramatisch schneller
          const heartPulse = Math.sin((sceneTime - 45.0) * heartFreq) * (0.015 + chargeT * 0.08);
          scale = 1.0 + swell + heartPulse + snarePulse * 0.06;

          // 2. ZITTERN (Violent High-Frequency Electric Shiver):
          // Ab 47.0s beginnt das Zittern, ab 50.0s vibriert das Logo hysterisch
          const jitterIntensity = Math.pow(chargeT, 2.6) * 0.15;
          jitterX = (Math.sin(sceneTime * 170.0) * 0.65 + Math.cos(sceneTime * 290.0) * 0.35) * jitterIntensity;
          jitterY = (Math.cos(sceneTime * 210.0) * 0.65 + Math.sin(sceneTime * 330.0) * 0.35) * jitterIntensity;
          jitterRot = Math.sin(sceneTime * 150.0) * jitterIntensity * 0.06;

          // 3. WEISSGLÜHEN (Supernova Incandescence):
          // Ab 47.5s wird das Logo kontinuierlich weißer, bis es bei 52.8s zu 100% gleißend schneeweiß ist!
          whiteHot = Math.min(Math.max((sceneTime - 47.5) / (52.82 - 47.5), 0.0), 1.0);

          // 4. KAMERA-MITZITTERN (51.0s - 53.0s):
          if (sceneTime >= 51.0) {
            const camShakeIntensity = Math.pow((sceneTime - 51.0) / 2.0, 2.2) * 0.035;
            this.camera.position.x = Math.sin(sceneTime * 95.0) * camShakeIntensity;
            this.camera.position.y = Math.cos(sceneTime * 120.0) * camShakeIntensity;
          }
        }

        this.heroTitleMesh.position.set(worldX + jitterX, worldY + jitterY, 0.52);
        this.heroTitleMesh.rotation.z = screenTiltAngle + jitterRot;
        this.heroTitleMesh.scale.set(scale, scale, 1.0);
        this.heroTitleMesh.renderOrder = 2000;

        this.heroTitleMat.uniforms.u_time.value = globalTime;
        this.heroTitleMat.uniforms.u_alpha.value = alpha;
        this.heroTitleMat.uniforms.u_glint.value = glintT;
        this.heroTitleMat.uniforms.u_audioPulse.value = (snarePulse > 0.05 ? snarePulse : audioKick * 0.4);
        this.heroTitleMat.uniforms.u_whiteHot.value = whiteHot;
        this.heroTitleMat.uniforms.u_overchargeJitter.value = sceneTime >= 44.2 ? Math.pow((sceneTime - 44.2) / 8.8, 2.0) : 0.0;

        // Szene 11: SYN-2027 Logo wieder wie damals am Anfang (sauber ohne weisse Punkte oder HUD)
        if (this.synSurroundGroup) {
          this.synSurroundGroup.visible = false;
        }
      } else {
        // Bei Sekunde 53.0 ist das Original-Logo vollständig verschwunden (zerplatzt) und der Surround-HUD schmilzt weg!
        this.heroTitleMesh.visible = false;
        this.heroTitleMat.uniforms.u_alpha.value = 0.0;
        if (this.synSurroundGroup) this.synSurroundGroup.visible = false;
      }

      // ==========================================
      // DIE EXPLOSION BEI SEKUNDE 53.00!
      // ==========================================
      if (sceneTime >= explodeTime) {
        const dtExp = sceneTime - explodeTime;

        // A. BLENDENDER SUPERNOVA-BLITZ
        if (this.explosionFlashMesh && this.explosionFlashMat) {
          if (dtExp >= 0.0 && dtExp < 0.7) {
            this.explosionFlashMesh.visible = true;
            const flashAlpha = Math.exp(-dtExp * 5.5);
            this.explosionFlashMat.uniforms.u_alpha.value = flashAlpha;
          } else {
            this.explosionFlashMesh.visible = false;
            this.explosionFlashMat.uniforms.u_alpha.value = 0.0;
          }
        }

        // B. KONTINUIERLICHE, GEWALTIGE 3D-EXPLOSION (OHNE STOPPEN / OHNE FREEZE!):
        // Das Logo detoniert bei 53.0s in einem einzigen gewaltigen, kontinuierlichen
        // physikalischen Kraftakt direkt nach vorne auf die Kamera zu und über die Cinemascope-Balken hinweg!
        const tEff = 1.35 * dtExp + 0.65 * dtExp * dtExp;

        // C. KAMERA & TRÜMMER-GRUPPE BLEIBEN ABSOLUT GERADE UND STABIL!
        // 100% stabile frontale Kinoperspektive – KEIN Drehen der Kamera!
        this.camera.position.set(0, 0, 5.2);
        this.camera.rotation.set(0, 0, 0);
        this.camera.up.set(0, 1, 0);

        if (this.shardGroup) {
          this.shardGroup.position.set(0, 0, 0.52);
          this.shardGroup.rotation.set(0, 0, 0);
        }

        // D. 3D-BRUCHSTÜCKE IM FLUG (BRECHEN DIE 4. WAND & FLIEGEN ÜBER DIE CINEMASCOPE-BALKEN!)
        for (let i = 0; i < this.shardMeshes.length; i++) {
          const shardMesh = this.shardMeshes[i];
          const shardMat = this.shardMaterials[i];
          const initPos = this.shardInitPositions[i];
          const vel = this.shardVelocities[i];
          const rotSpeed = this.shardRotSpeeds[i];

          const curX = initPos.x + vel.x * tEff;
          const curY = initPos.y + vel.y * tEff - 0.5 * 0.15 * tEff * tEff;
          const curZ = initPos.z + vel.z * tEff;

          shardMesh.position.set(curX, curY, curZ);

          shardMesh.rotation.x = rotSpeed.x * tEff;
          shardMesh.rotation.y = rotSpeed.y * tEff;
          shardMesh.rotation.z = rotSpeed.z * tEff;

          shardMesh.visible = (dtExp >= 0.0 && dtExp < 2.5);

          let alpha = 0.0;
          if (dtExp >= 0.0 && dtExp < 2.5) {
            alpha = (dtExp > 1.8) ? Math.max(0.0, 1.0 - (dtExp - 1.8) / 0.6) : 1.0;
          }

          const glow = Math.max(0.4, 1.3 - dtExp * 0.45);

          shardMat.uniforms.u_alpha.value = alpha;
          shardMat.uniforms.u_glow.value = glow;
          shardMat.uniforms.u_audioPulse.value = audioKick;
        }

        // E. KAMERA BLEIBT ABSOLUT FEST – CINEMASCOPE BALKEN SIND 100% STABIL!
        this.camera.position.set(0, 0, 5.2);
        this.camera.rotation.set(0, 0, 0);
        this.camera.up.set(0, 1, 0);
      } else if (sceneTime < 51.0) {
        this.camera.position.set(0, 0, 5.2);
        this.camera.rotation.set(0, 0, 0);
        this.camera.up.set(0, 1, 0);
      }
    }

    // ==========================================
    // 13. LIQUID CYBER-MERCURY / NEON WATER FLOOD & 3D CYBER-CITY REVEAL!
    // 53.2s bis 60.2s: Steigt als 2D-Wasserbecken auf und flutet den Screen
    // ab 60.5s: Die Szene kippt majestätisch nach hinten in den 3D-Raum!
    // Wir erkennen: Wir schauen von oben auf einen Ozean, an dessen Horizont eine Cyberstadt glüht!
    // ==========================================
    let currentSkyPitch = 0.0;
    let currentCamHeight = 1.0;
    let currentCamLift = 0.0;

    if (this.liquidMesh && this.liquidMaterial) {
      const liquidStart = 53.2;
      if (sceneTime >= liquidStart) {
        this.liquidMesh.visible = true;
        const fillTime = sceneTime - liquidStart;
        const fillDuration = 7.0; // Steigt bis Sekunde 60.2 empor
        const pFill = Math.min(fillTime / fillDuration, 1.0);
        const currentWaterY = -2.25 + Math.pow(pFill, 1.15) * 4.25;

        // 3D-Tilt-Reveal ab 60.5s (Dauer 5.0s bis 65.5s):
        // 100% ORIGINAL: Nahtloser, makelloser Übergang vom 2D-Wasserbecken in den 3D-Ozean!
        let tilt3D = 0.0;
        let camHeight = 1.0;
        if (sceneTime >= 60.5) {
          const tProgress = Math.min((sceneTime - 60.5) / 5.0, 1.0);
          tilt3D = tProgress * tProgress * tProgress * (tProgress * (tProgress * 6.0 - 15.0) + 10.0);
        }

        // Gläserner Wasser-Twister fährt ab 65.5s mit dynamischem Demoscene-Bounce von links nach rechts hinein!
        let twisterGrowth = 0.0;
        let twisterXOffset = -6.5; // Startet links außerhalb des Bildschirms
        if (sceneTime >= 65.5) {
          twisterGrowth = 1.0;
          const driveTime = sceneTime - 65.5;
          const bounceDuration = 1.8;
          if (driveTime < bounceDuration) {
            const p = driveTime / bounceDuration;
            // Demoscene Damped Elastic Bounce:
            // Rauscht mit Vollgas von links (-6.5) rein, übersteuert leicht nach rechts (+0.95), schwingt zurück (-0.25) und federt stabil auf 0.0 ein!
            twisterXOffset = -6.5 * Math.exp(-3.6 * p) * Math.cos(p * Math.PI * 2.5);
          } else {
            twisterXOffset = 0.0;
          }
        }

        // 3D GLTF Text "I HOPE YOU LIKE IT SO FAR?!" über dem Wasser ab 66.5s
        // 3D GLTF Text "I HOPE YOU LIKE IT SO FAR?!" über dem Wasser ab 66.5s
        // 3D GLTF Text Scroller über dem Wasser ab 66.5s
        // Läuft genau 1x mit ruhiger, lesbarer Geschwindigkeit durch.
        // DEUTSCH: 100% original beibehalten (Dauer 14.5s: 66.5s bis 81.0s, von +12.0 nach -12.5)
        // ENGLISCH: Längerer Satz; startet sauber vollständig außerhalb rechts (+21.5), läuft
        // ein klein wenig schneller (Dauer 15.8s: 66.5s bis 82.3s) und scrollt vollständig links aus dem Bild heraus (-21.5)!
        if (this.gltfPivot) {
          const isEN = this.lang === 'en';
          const scrollerStart = 66.5;
          const cycleDuration = isEN ? 15.8 : 14.5;
          const elapsed = sceneTime - scrollerStart;
          const progress = elapsed / cycleDuration;

          // Läuft NUR GENAU 1x durch (progress 0.0 bis 1.0), danach wird es ausgeblendet und bleibt weg!
          if (sceneTime >= scrollerStart && progress <= 1.0) {
            this.gltfPivot.visible = true;

            // Shader mit Zeit & Beat-Puls für flüssiges Perlmutt-Chrom animieren:
            if (this.gltfShader) {
              this.gltfShader.uniforms.u_time.value = globalTime;
              if (this.gltfShader.uniforms.u_pulse) {
                this.gltfShader.uniforms.u_pulse.value = pulse;
              }
            }
            if (this.gltfReflectionShader) {
              this.gltfReflectionShader.uniforms.u_time.value = globalTime;
              if (this.gltfReflectionShader.uniforms.u_pulse) {
                this.gltfReflectionShader.uniforms.u_pulse.value = pulse;
              }
            }

            // Gleichmäßige Bewegung von rechts nach links:
            // DE: von +12.0 nach -12.5
            // EN: von +21.5 nach -21.5 (gleitet sauber von rechts herein und links hinaus ohne Pop-in / abruptes Verschwinden!)
            const posX = isEN 
              ? (21.5 - progress * 43.0) 
              : (12.0 - progress * 24.5);

            // Lebendige, dynamische Schwebung der gesamten Textzeile im Raum:
            const snakeZ = 0.85 + Math.cos(globalTime * 1.3) * 0.22;
            const posY = 0.44 + Math.sin(globalTime * 1.5) * 0.16;
            this.gltfPivot.position.set(posX, posY, snakeZ);

            const posYRefl = -0.38 - Math.sin(globalTime * 1.5) * 0.12;
            if (this.gltfReflectionPivot) {
              this.gltfReflectionPivot.visible = true;
              this.gltfReflectionPivot.position.set(posX, posYRefl, snakeZ);
            }

            // Unabhängige, kraftvolle Demoscene-Wellenbewegung der 35 einzelnen Buchstaben:
            // "auch die Bewegung dürfte wirklich gerne wieder mehr sein"
            for (let i = 0; i < this.gltfLetterMeshes.length; i++) {
              const letter = this.gltfLetterMeshes[i];
              const phase = globalTime * 2.6 + i * 0.32;
              const initY = this.gltfLetterInitY[i] || 0;

              // Deutlich dynamischere Wellen- und Tiefenbewegung:
              letter.position.y = initY + Math.sin(phase) * 1.25;
              letter.position.z = Math.cos(phase * 0.8) * 0.60;
              // Schräger zur Kamera geneigt für maximale Lesbarkeit & plastische 3D-Extrusion:
              letter.rotation.x = 0.22 + Math.cos(phase * 0.6) * 0.06;
              letter.rotation.y = -0.16 + Math.sin(phase * 0.5) * 0.07;
              letter.rotation.z = Math.sin(phase) * 0.06;

              if (this.gltfReflectionLetterMeshes[i]) {
                const rLetter = this.gltfReflectionLetterMeshes[i];
                rLetter.position.x = letter.position.x;
                rLetter.position.y = letter.position.y;
                rLetter.position.z = letter.position.z;
                rLetter.rotation.x = -letter.rotation.x;
                rLetter.rotation.y = letter.rotation.y;
                rLetter.rotation.z = -letter.rotation.z;
              }
            }
          } else {
            this.gltfPivot.visible = false;
            if (this.gltfReflectionPivot) this.gltfReflectionPivot.visible = false;
          }
        }

        // Eigenständiger Double-Helix-Twister (2 Twister, die sich ineinander verdrehen, renderOrder = 2000)
        if (this.twisterMaterial && this.twisterMesh) {
          this.twisterMaterial.uniforms.u_time.value = globalTime;
          this.twisterMaterial.uniforms.u_twisterGrowth.value = twisterGrowth;
          this.twisterMaterial.uniforms.u_twisterXOffset.value = twisterXOffset;
          this.twisterMaterial.uniforms.u_audioPulse.value = pulse;
          this.twisterMesh.visible = (twisterGrowth > 0.001);
        }

        // ==========================================
        // 17. ORIGINAL 1984 AMIGA BOING BALL: 2x WASSER-BOUNCE & 3D-TIEFEN-EFFEKT
        // Startet früher (78.5s)!
        // Beginnt UNTER dem oberen Cinemascope-Streifen (renderOrder = 5000, weit hinten bei Z = -2.2)
        // Schlägt steil von oben herab 1x auf dem Wasser auf (mit Gummiball-Squash & Wasserspritzern),
        // Springt nach vorne auf den Betrachter zu, schlägt ein 2x auf dem Wasser auf (größer!),
        // und springt gigantisch nah ÜBER den Cinemascope-Balken (renderOrder = 10010) nach rechts heraus!
        // ==========================================
        if (this.boingBallGroup && this.boingBallMat && this.boingBallMesh) {
          const boingStart = 78.5; // Startet 6 Sekunden früher direkt nach dem Scroller!
          const boingDuration = 6.2; // 78.5s bis 84.7s
          const tBoing = sceneTime - boingStart;

          if (tBoing >= 0.0 && tBoing <= boingDuration) {
            this.boingBallGroup.visible = true;
            if (this.boingBallReflectionGroup) this.boingBallReflectionGroup.visible = true;

            const tBounce1 = 1.45; // Erster Aufprall auf dem Wasser
            const tBounce2 = 3.50; // Zweiter Aufprall auf dem Wasser

            let posX = 0;
            let posY = 0;
            let posZ = 0;
            let scaleX = 1.0;
            let scaleY = 1.0;
            let scaleZ = 1.0;

            if (tBoing < tBounce1) {
              // ----------------------------------------------------
              // FLUGPHASE 1: STEILER ANFLUG VON HOCH OBEN
              // Beginnt UNTER dem Cinemascope-Streifen (Y = 4.8, Z = -2.2)
              // ----------------------------------------------------
              const p1 = tBoing / tBounce1;
              posX = -1.4 + p1 * (-0.3 - (-1.4));
              // Steiler Gravitationssturz von oben herab:
              posY = 4.8 - (4.8 - 0.38) * (p1 * p1);
              // Kommt im 3D-Raum nach vorne:
              posZ = -2.2 + p1 * (-0.6 - (-2.2));

              // Erster Aufprall Squash (0.26s Fenster vor/beim Aufprall):
              const sqWin1 = 0.26;
              if (tBoing > tBounce1 - sqWin1 * 0.5) {
                const pSq1 = (tBoing - (tBounce1 - sqWin1 * 0.5)) / sqWin1;
                const sqInt1 = Math.sin(pSq1 * Math.PI);
                scaleY = 1.0 - 0.24 * sqInt1; // Gummiball-Kompression
                scaleX = 1.0 + 0.12 * sqInt1;
                scaleZ = 1.0 + 0.12 * sqInt1;
                posY -= 0.10 * sqInt1;
              }
            } else if (tBoing < tBounce2) {
              // ----------------------------------------------------
              // FLUGPHASE 2: ERSTER SPRUNG (BOUNCE 1 -> BOUNCE 2)
              // Bogen von (-0.3, 0.38, -0.6) nach (2.1, 0.40, 1.0)
              // Kommt immer näher zum Betrachter und wird sichtbar größer!
              // ----------------------------------------------------
              const p2 = (tBoing - tBounce1) / (tBounce2 - tBounce1);
              posX = -0.3 + p2 * (2.1 - (-0.3));
              posZ = -0.6 + p2 * (1.0 - (-0.6));

              // Hoher Parabelbogen:
              posY = 0.38 + 4.9 * p2 * (1.0 - p2);

              // Elastisches Nachfedern nach dem ersten Absprung:
              const tFromB1 = tBoing - tBounce1;
              if (tFromB1 < 0.25) {
                const pReb1 = tFromB1 / 0.25;
                const rCurve = Math.sin(pReb1 * Math.PI);
                scaleY = 1.0 + 0.10 * rCurve;
                scaleX = 1.0 - 0.05 * rCurve;
                scaleZ = 1.0 - 0.05 * rCurve;
              }

              // Zweiter Aufprall Squash (0.28s Fenster):
              const sqWin2 = 0.28;
              if (tBoing > tBounce2 - sqWin2 * 0.5) {
                const pSq2 = (tBoing - (tBounce2 - sqWin2 * 0.5)) / sqWin2;
                const sqInt2 = Math.sin(pSq2 * Math.PI);
                scaleY = 1.0 - 0.30 * sqInt2; // Saftigere Gummiball-Stauchung!
                scaleX = 1.0 + 0.16 * sqInt2;
                scaleZ = 1.0 + 0.16 * sqInt2;
                posY -= 0.12 * sqInt2;
              }
            } else {
              // ----------------------------------------------------
              // FLUGPHASE 3: ZWEITER MEGASPRUNG (BOUNCE 2 -> RAUSFLUG)
              // Schießt von (2.1, 0.40, 1.0) nach (6.5, 3.2, 3.4) direkt auf die Kamera zu!
              // Z wird riesig (+3.4), Kugel wird monumental groß
              // und RENDERT ÜBER DEN CINEMASCOPE-STREIFEN (renderOrder = 10010)!
              // ----------------------------------------------------
              const p3 = Math.min((tBoing - tBounce2) / (boingDuration - tBounce2), 1.0);
              posX = 2.1 + p3 * (6.5 - 2.1);
              // Rauscht nach vorne auf den Betrachter zu:
              posZ = 1.0 + p3 * (3.4 - 1.0);
              // Hoher Ausstiegssprung:
              posY = 0.40 + 5.8 * p3 * (1.0 - p3 * 0.65);

              // Elastisches Nachfedern nach dem 2. Absprung:
              const tFromB2 = tBoing - tBounce2;
              if (tFromB2 < 0.28) {
                const pReb2 = tFromB2 / 0.28;
                const rCurve2 = Math.sin(pReb2 * Math.PI);
                scaleY = 1.0 + 0.12 * rCurve2;
                scaleX = 1.0 - 0.06 * rCurve2;
                scaleZ = 1.0 - 0.06 * rCurve2;
              }
            }

            // ----------------------------------------------------
            // DYNAMISCHE WASSER-SPRITZER & WELLEN-RINGE BEIM AUFPRALL (BOUNCE 1 & 2):
            // ----------------------------------------------------
            let activeSplash: { x: number; y: number; z: number; tSince: number; scaleMax: number } | null = null;
            const dtB1 = tBoing - tBounce1;
            const dtB2 = tBoing - tBounce2;

            if (dtB1 >= -0.05 && dtB1 <= 0.85) {
              activeSplash = {
                x: -0.3,
                y: -0.02,
                z: -0.6,
                tSince: Math.max(0.0, dtB1),
                scaleMax: 3.6 // Vergrößerter Wellenring
              };
            } else if (dtB2 >= -0.05 && dtB2 <= 0.95) {
              activeSplash = {
                x: 2.1,
                y: -0.02,
                z: 1.0,
                tSince: Math.max(0.0, dtB2),
                scaleMax: 5.2 // Spektakulärer großer Wellenring
              };
            }

            if (activeSplash && this.boingSplashMesh && this.boingSplashMat && this.boingSprayMesh && this.boingSprayMat && this.boingSprayVelocities) {
              const { x, y, z, tSince, scaleMax } = activeSplash;

              // 1. Wellen-Ring auf der Wasseroberfläche (boingSplashMesh) - DEUTLICH GRÖSSER:
              this.boingSplashMesh.visible = true;
              this.boingSplashMesh.position.set(x, y, z);
              const ringProgress = Math.min(tSince / 0.80, 1.0);
              const ringRadius = 0.50 + ringProgress * scaleMax;
              this.boingSplashMesh.scale.set(ringRadius, ringRadius, 1.0);
              this.boingSplashMat.uniforms.u_alpha.value = Math.max(0.0, (1.0 - ringProgress) * 0.90);

              // 2. Wasser-Gischt & Spritzer-Fontäne (boingSprayMesh) - 72 GROSSE SPRAY-TROPFEN:
              this.boingSprayMesh.visible = true;
              const sprayProgress = Math.min(tSince / 0.75, 1.0);
              const posAttr = this.boingSprayMesh.geometry.attributes.position as THREE.BufferAttribute;
              const posArray = posAttr.array as Float32Array;
              const totalDrops = this.boingSprayVelocities.length / 3;

              for (let d = 0; d < totalDrops; d++) {
                const vx = this.boingSprayVelocities[d * 3 + 0];
                const vy = this.boingSprayVelocities[d * 3 + 1];
                const vz = this.boingSprayVelocities[d * 3 + 2];

                // Physikalische Wurfparabel mit Gravitation (g = 9.8):
                posArray[d * 3 + 0] = x + vx * tSince * 1.05;
                posArray[d * 3 + 1] = y + vy * tSince - 0.5 * 9.8 * tSince * tSince;
                posArray[d * 3 + 2] = z + vz * tSince * 1.05;
              }
              posAttr.needsUpdate = true;
              this.boingSprayMat.uniforms.u_alpha.value = Math.max(0.0, (1.0 - sprayProgress) * 0.98);
            } else {
              if (this.boingSplashMesh) this.boingSplashMesh.visible = false;
              if (this.boingSprayMesh) this.boingSprayMesh.visible = false;
            }

            // ----------------------------------------------------
            // 3D-TIEFEN-TRICK / LAYER-WECHSEL:
            // Schaltet genau beim 2. Aufprall unten am Wasser auf OVER-CINEMASCOPE um!
            // Dadurch kein sichtbarer Ruckler im oberen Balken: Vor dem Aufstieg ist er bereits im Vordergrund!
            // ----------------------------------------------------
            if (tBoing >= tBounce2) {
              this.boingBallMesh.renderOrder = 10010; // Fliegt über die Cinemascope-Balken!
            } else {
              this.boingBallMesh.renderOrder = 5000; // Unter dem oberen Cinemascope-Balken!
            }

            // Ein- und Ausfaden an den Bildschirmrändern
            let ballAlpha = 1.0;
            if (tBoing < 0.15) ballAlpha = tBoing / 0.15;
            if (tBoing > boingDuration - 0.40) ballAlpha = Math.max(0.0, (boingDuration - tBoing) / 0.40);

            this.boingBallGroup.position.set(posX, posY, posZ);
            this.boingBallGroup.scale.set(scaleX, scaleY, scaleZ);
            this.boingBallMat.uniforms.u_alpha.value = ballAlpha;

            // Kontinuierliche Amiga-Rotation um die geneigte Achse:
            this.boingBallMesh.rotation.y = sceneTime * 4.4;

            // WASSER-SPIEGELUNG DES AMIGA BOING BALLS
            // Erscheint erst, wenn die Kugel sich dem Wasser nähert (posY < 1.6)!
            // Transparenz auf genau 85% gestellt (Opazität 15% = 0.15, vorher 10%):
            if (this.boingBallReflectionGroup && this.boingBallReflectionMat && this.boingBallReflectionMesh) {
              const waterProximity = Math.max(0.0, Math.min(1.0, (1.6 - posY) / (1.6 - 0.38)));
              const reflY = -0.06 - Math.max(0.0, posY - 0.40) * 0.42;
              this.boingBallReflectionGroup.position.set(posX + Math.sin(globalTime * 5.0) * 0.06, reflY, posZ);
              this.boingBallReflectionGroup.scale.set(scaleX, -scaleY * 0.40, scaleZ);
              this.boingBallReflectionMat.uniforms.u_alpha.value = ballAlpha * 0.15 * waterProximity;
              this.boingBallReflectionMesh.rotation.y = sceneTime * 4.4;
            }
          } else {
            this.boingBallGroup.visible = false;
            if (this.boingBallReflectionGroup) this.boingBallReflectionGroup.visible = false;
            if (this.boingSplashMesh) this.boingSplashMesh.visible = false;
            if (this.boingSprayMesh) this.boingSprayMesh.visible = false;
          }
        }

        // ==========================================
        // 18. TWISTER EXIT-SLIDE NACH LINKS HINAUS
        // Slidet mit vollem Glow & 100% Opazität zügig nach links (-8.5) komplett aus dem Bild!
        // Erst wenn er vollständig hinter dem linken Bildrand ist, wird er ausgeblendet!
        // ==========================================
        if (sceneTime >= 84.7) {
          const exitTime = sceneTime - 84.7;
          const slideDuration = 1.15; // 84.7s bis 85.85s: Zügig und knackig links raus
          if (exitTime < slideDuration) {
            const p = exitTime / slideDuration;
            const easeSlide = p * p * (3.0 - 2.0 * p);
            twisterXOffset = -easeSlide * 8.5;
            twisterGrowth = 1.0;
          } else {
            twisterXOffset = -8.5;
            twisterGrowth = 0.0;
          }
          if (this.twisterMaterial) {
            this.twisterMaterial.uniforms.u_twisterGrowth.value = twisterGrowth;
            this.twisterMaterial.uniforms.u_twisterXOffset.value = twisterXOffset;
          }
          if (this.twisterMesh) {
            this.twisterMesh.visible = (twisterGrowth > 0.001);
          }
        }

        // ==========================================
        // 19. NACH AMIGA BOING BALL & TWISTER (ab 85.3s):
        // 2-PHASEN KAMERAFAHRT EXAKT NACH WUNSCH:
        // PHASE 1 (85.3s bis 87.8s): Kamera steigt zuerst SOOOOO HOCH,
        // dass das Wasser nach unten wegsinkt und nur noch die oberen Gebäude-Stockwerke sichtbar sind!
        // Blick bleibt hierbei 100% waagerecht nach vorne (skyPitch = 0.0, aurora = 0.0).
        // PHASE 2 (87.8s bis 90.6s): Erst DANACH kippt die Kamera majestätisch in den Polarlicht-Himmel!
        // ==========================================
        let camLift = 0.0;
        let skyPitch = 0.0;
        let auroraIntensity = 0.0;
        let forwardZ = 0.0;
        if (sceneTime >= 85.3) {
          // PHASE 1: KAMERA STEIGT ZUERST NOCHMALS WEITERE 11.5m HÖHER (85.3s bis 88.8s)
          // Die Drohne steigt kerzengerade von 1.0m auf 39.5m Höhe (+11.5m höher als zuvor)!
          // Das Wasser und die Dächer der Cyber-Hochhäuser sinken weit unter den unteren Bildschirmrand!
          // Während dieser 3.5s bleibt der Blick 100% waagerecht geradeaus (skyPitch = 0.0).
          const liftDuration = 3.5; // 3.5 Sekunden ruhiger, kerzengerader Höhenflug
          const pLift = Math.min((sceneTime - 85.3) / liftDuration, 1.0);
          const easeLift = pLift * pLift * (3.0 - 2.0 * pLift);
          camHeight = 1.0 + easeLift * 38.5; // Steigt bis auf 39.5m Höhe (+11.5m höher)!

          // Polarlichter erstrahlen bereits ab Beginn des Aufstiegs majestätisch im Himmel:
          const earlyAurora = 0.45 + easeLift * 0.55;

          // PHASE 2: ERST DANACH (ab 88.8s bis 91.5s) DIE KIPPBEWEGUNG VORNEHMEN:
          if (sceneTime >= 88.8) {
            const tiltDuration = 2.7;
            const pTilt = Math.min((sceneTime - 88.8) / tiltDuration, 1.0);
            const easeTilt = pTilt * pTilt * (3.0 - 2.0 * pTilt);
            skyPitch = easeTilt * 0.90;
            auroraIntensity = 1.0;
          } else {
            skyPitch = 0.0;
            auroraIntensity = earlyAurora;
          }

          currentSkyPitch = skyPitch;
          currentCamHeight = camHeight;

          // 3. Kontinuierlicher Vorwärtsflug durch das Sternenmeer:
          // Bis 105.0s fliegen die Sterne nach unten weg.
          // Von 105.0s bis 108.0s bremst der Abwärtsflug sanft bis zum Stillstand ab.
          if (sceneTime < 105.0) {
            const tFlight = sceneTime - 85.3;
            const accel = Math.min(tFlight / 2.2, 1.0);
            const easeAccel = accel * accel * (3.0 - 2.0 * accel);
            forwardZ = easeAccel * tFlight * 2.4;
          } else if (sceneTime < 108.0) {
            const baseT = 105.0 - 85.3;
            const baseZ = baseT * 2.4;
            const dtStop = sceneTime - 105.0;
            const pStop = dtStop / 3.0;
            const easeDecel = 1.0 - (1.0 - pStop) * (1.0 - pStop);
            forwardZ = baseZ + easeDecel * 1.5;
          } else {
            const baseT = 105.0 - 85.3;
            forwardZ = baseT * 2.4 + 1.5;
          }
          if (sceneTime >= 91.5) {
            currentSkyPitch = 0.90;
            auroraIntensity = 1.0;
          }
        }

        // 4. STAR WARS HYPERSPACE WARP STREAKS & SEKUNDE 117 DROP
        // Aus den vorhandenen Sternen: fliegen zur Kamera, werden immer länger und zittern intensiv!
        let warpSpeed = 0.0;
        let hyperspace = 0.0;
        let jitter = 0.0;
        let blackout = 0.0;

        const dtWarp = Math.max(0, Math.min(0.1, sceneTime - this.lastSceneTime));
        this.lastSceneTime = sceneTime;

        if (sceneTime < 108.0) {
          this.warpDist = 0.0;
        } else if (sceneTime < 117.0) {
          // Die Hintergrundfarbe des Weltalls und der Aurora bleibt voll erhalten!
          blackout = 0.0;

          // Kontinuierlicher, harmonischer Fade-in ins strahlende Cyan ab exakt 108.0s!
          const tCyan = Math.min((sceneTime - 108.0) / 7.2, 1.0);
          const easeCyan = tCyan * tCyan * (3.0 - 2.0 * tCyan);

          if (sceneTime < 112.5) {
            // 108.0s bis 112.5s: Die vorhandenen Sterne bewegen sich sanft zur Kamera hin
            const tIn = (sceneTime - 108.0) / 4.5;
            const easeIn = tIn * tIn * (3.0 - 2.0 * tIn);
            warpSpeed = easeIn * 0.65;
            hyperspace = easeCyan; // Schmilzt direkt ins leuchtende Cyan!
            jitter = 0.0;
          } else {
            // 112.5s bis 117.0s: EXTREME STEIGERUNG ZUM HÖHEPUNKT!
            // Sterne werden immer länger und zittern intensiv bis zum Blitz!
            const tBuild = (sceneTime - 112.5) / 4.5; // 0.0 bis 1.0
            warpSpeed = 0.65 + Math.pow(tBuild, 2.4) * 5.5; // Hohe Geschwindigkeit
            hyperspace = Math.max(easeCyan, 0.20 + Math.pow(tBuild, 1.8) * 1.5);
            jitter = Math.pow(tBuild, 2.2); // Fangen an intensiv zu zittern
          }
          this.warpDist += dtWarp * warpSpeed;
        } else {
          warpSpeed = 0.0;
          hyperspace = 0.0;
          jitter = 0.0;
          blackout = 0.0;
        }

        const alpha = Math.min(fillTime / 0.4, 1.0);

        this.liquidMaterial.uniforms.u_time.value = globalTime;
        this.liquidMaterial.uniforms.u_waterLevel.value = currentWaterY;
        this.liquidMaterial.uniforms.u_tilt3D.value = tilt3D;
        this.liquidMaterial.uniforms.u_twisterGrowth.value = twisterGrowth;
        this.liquidMaterial.uniforms.u_twisterXOffset.value = twisterXOffset;
        this.liquidMaterial.uniforms.u_scrollerGrowth.value = 0.0;
        this.liquidMaterial.uniforms.u_camHeight.value = camHeight;
        this.liquidMaterial.uniforms.u_camLift.value = camLift;
        this.liquidMaterial.uniforms.u_skyPitch.value = skyPitch;
        this.liquidMaterial.uniforms.u_auroraIntensity.value = auroraIntensity;
        this.liquidMaterial.uniforms.u_forwardZ.value = forwardZ;
        this.liquidMaterial.uniforms.u_warpDist.value = this.warpDist;
        this.liquidMaterial.uniforms.u_warpSpeed.value = warpSpeed;
        this.liquidMaterial.uniforms.u_hyperspace.value = hyperspace;
        this.liquidMaterial.uniforms.u_jitter.value = jitter;
        this.liquidMaterial.uniforms.u_blackout.value = blackout;
        this.liquidMaterial.uniforms.u_audioPulse.value = pulse;
        this.liquidMaterial.uniforms.u_alpha.value = alpha;

        // 15b. Cybercity Water Bottom-Right Equalizer (User: "GANZ UNTEN RECHTS weisse Equalizer die so halb transparent sind. NICHT grosse, nur kleine.")
        if (this.cyberWaterEqGroup && this.cyberWaterEqBars.length > 0) {
          if (sceneTime >= 60.5 && sceneTime < 86.2) {
            this.cyberWaterEqGroup.visible = true;
            // Dynamische Verankerung exakt GANZ UNTEN RECHTS im Bild basierend auf Kamera-Aspect
            const dist = this.camera.position.z - 0.46;
            const halfH = dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
            const halfW = halfH * this.camera.aspect;
            const barCount = this.cyberWaterEqBars.length;
            const stepX = 0.050;
            const totalEqW = barCount * stepX;
            const rightMargin = 0.28;
            const eqX = halfW - totalEqW - rightMargin;
            const eqY = -1.54; // Liegt perfekt im Wasser knapp über dem unteren Cinemascope-Balken (-1.64)
            this.cyberWaterEqGroup.position.set(eqX, eqY, 0.46);

            // Weiches Einblenden ab 60.5s und Ausblenden vor 86.2s
            let eqAlpha = 1.0;
            if (sceneTime < 62.0) {
              eqAlpha = Math.min((sceneTime - 60.5) / 1.5, 1.0);
            } else if (sceneTime > 85.0) {
              eqAlpha = Math.max(0.0, (86.2 - sceneTime) / 1.2);
            }

            // Real-time Musik- & Beat-Spektrum (16 diskrete weiße Balken)
            for (let i = 0; i < barCount; i++) {
              const freqNorm = i / Math.max(1, barCount - 1);
              const bassShare = Math.max(0.0, 1.0 - freqNorm * 1.3);
              const highShare = Math.max(0.0, freqNorm - 0.25);
              const beat = audioKick * bassShare * 0.85 + snarePulse * highShare * 0.65;
              const dynamicWave = Math.sin(globalTime * 9.0 + i * 0.75) * 0.22 
                                + Math.cos(globalTime * 15.0 + i * 1.35) * 0.12;
              const targetLevel = Math.min(Math.max(0.08, beat + dynamicWave + 0.20), 0.96);
              
              if (targetLevel > this.cyberWaterEqLevels[i]) {
                this.cyberWaterEqLevels[i] = targetLevel;
              } else {
                this.cyberWaterEqLevels[i] = this.cyberWaterEqLevels[i] * 0.85;
              }

              if (this.cyberWaterEqMats[i]) {
                this.cyberWaterEqMats[i].uniforms.u_level.value = this.cyberWaterEqLevels[i];
                this.cyberWaterEqMats[i].uniforms.u_alpha.value = eqAlpha;
              }
            }
          } else {
            this.cyberWaterEqGroup.visible = false;
          }
        }
      } else {
        this.liquidMesh.visible = false;
        if (this.cyberWaterEqGroup) this.cyberWaterEqGroup.visible = false;
        if (this.gltfPivot) this.gltfPivot.visible = false;
        if (this.gltfReflectionPivot) this.gltfReflectionPivot.visible = false;
        if (this.twisterMesh) this.twisterMesh.visible = false;
        if (this.boingBallGroup) this.boingBallGroup.visible = false;
        if (this.boingBallReflectionGroup) this.boingBallReflectionGroup.visible = false;
        if (this.boingSplashMesh) this.boingSplashMesh.visible = false;
        if (this.boingSprayMesh) this.boingSprayMesh.visible = false;
        this.liquidMaterial.uniforms.u_alpha.value = 0.0;
        this.liquidMaterial.uniforms.u_tilt3D.value = 0.0;
        this.liquidMaterial.uniforms.u_twisterGrowth.value = 0.0;
        this.liquidMaterial.uniforms.u_twisterXOffset.value = -6.5;
        this.liquidMaterial.uniforms.u_scrollerGrowth.value = 0.0;
        this.liquidMaterial.uniforms.u_camHeight.value = 1.0;
        this.liquidMaterial.uniforms.u_skyPitch.value = 0.0;
        this.liquidMaterial.uniforms.u_auroraIntensity.value = 0.0;
      }
    }

    // ==========================================
    // 21. REAL 3D PARALLAX SKY STARFIELD UPDATE (87.3s - 117.0s)
    // Sterne blenden genau 2 Sekunden später (ab 87.3s) sanft ein,
    // während die Kamera bereits hochgestiegen ist!
    // ==========================================
    if (this.skyStarsMesh && this.skyStarsMat && this.skyStarInitPos.length > 0) {
      if (sceneTime >= 87.3 && sceneTime < 117.0) {
        // Sanftes, flüssiges Einblenden 2 Sekunden nach Beginn des Aufstiegs
        const globalAlpha = Math.min((sceneTime - 87.3) / 1.5, 1.0);

        let starSpeed = 1.35;
        let spreadFactor = 0.0;
        let jitterIntensity = 0.0;
        let starGlow = 1.35; // Kräftiger, leuchtender Glanz wie im Rest des Demos
        let streakLen = 0.0; // Sterne verziehen sich mit der Zeit in die Länge zu Warp-Streifen!

        if (sceneTime < 105.0) {
          // 86.2s bis 105.0s: Ruhiger, harmonischer 3D-Flug durch die funkelnden Sterne während der Tributes!
          starSpeed = 1.35;
          spreadFactor = 0.0;
          jitterIntensity = 0.0;
          starGlow = 1.35;
          streakLen = 0.0;
        } else if (sceneTime < 111.0) {
          // 105.0s bis 111.0s: Zügige erste Beschleunigung nach den Gruppennamen
          const tWarp = (sceneTime - 105.0) / 6.0;
          const easeWarp = tWarp * tWarp * (3.0 - 2.0 * tWarp);
          starSpeed = 1.35 + easeWarp * 25.0;
          spreadFactor = Math.pow(tWarp, 2.0) * 0.65;
          jitterIntensity = 0.0;
          starGlow = 1.35 + easeWarp * 2.0;
          streakLen = Math.pow(tWarp, 1.8) * 1.6; // Erste Streckung in die Länge
        } else {
          // 111.0s bis 117.0s: MONUMENTALE, EXTREME HYPERSPACE-BESCHLEUNIGUNG (Star Wars Warp)!
          // Sterne beschleunigen massiv auf über 200 Einheiten/Sekunde und ziehen sich zu langen Warp-Streifen auf!
          const tClimax = (sceneTime - 111.0) / 6.0; // 0.0 bis 1.0
          starSpeed = 26.35 + Math.pow(tClimax, 2.8) * 190.0; // Hyper-Tempo bis zu 216 u/s!
          spreadFactor = 0.65 + Math.pow(tClimax, 2.2) * 2.85; // Sterne driften dynamisch radial nach außen
          jitterIntensity = Math.pow(tClimax, 2.5) * 0.35; // Fangen intensiv an zu zittern
          starGlow = 3.35 + Math.pow(tClimax, 1.6) * 6.5; // Bis zu 10x GLOW!
          streakLen = 1.6 + Math.pow(tClimax, 2.0) * 3.8; // Zieht sich bis auf 5.4 in die Länge!
        }

        const dtStar = Math.max(0.001, Math.min(0.05, sceneTime - this.lastStarSceneTime));
        this.lastStarSceneTime = sceneTime;
        this.skyStarForwardDist += dtStar * starSpeed;

        const posAttr = this.skyStarsMesh.geometry.attributes.position as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;

        const zMin = -32.0;
        const zMax = 4.5;
        const zSpan = zMax - zMin; // 36.5

        // Flugvektor direkt auf die Kamera zu (aus dem Bildschirm heraus zum Betrachter!):
        // Während des Aufstiegs (currentSkyPitch = 0) liegt der Sternenhimmel sanft über dem Horizont (pitchShiftY).
        // Wenn die Kamera nach oben schwenkt (currentSkyPitch -> 0.90), gleitet das Sternenfeld nahtlos ins Zentrum.
        // Im Flug und Hyperspeed fliegen alle Sterne und Warp-Streifen KERZENGERADE AUF DIE KAMERA ZU!
        const pitchShiftY = Math.max(0.0, 0.90 - currentSkyPitch) * 7.5;
        const starLiftY = (currentCamHeight - 1.0) * 0.035;

        for (let i = 0; i < this.skyStarCount; i++) {
          const speedMul = this.skyStarSpeeds[i] || 1.0;
          const initZ = this.skyStarInitPos[i * 3 + 2];

          // Mathematisch perfekte Zirkulation im Raum direkt auf die Kamera zu:
          let curZ = initZ + this.skyStarForwardDist * speedMul;
          curZ = zMin + (((curZ - zMin) % zSpan) + zSpan) % zSpan;

          const zNorm = Math.max(0.0, (curZ - zMin) / zSpan);
          // Radiale 3D-Warp-Aufweitung nach außen bei Höchstgeschwindigkeit:
          const spread = 1.0 + Math.pow(zNorm, 2.0) * spreadFactor;

          const baseX = this.skyStarInitPos[i * 3 + 0];
          const baseY = this.skyStarInitPos[i * 3 + 1];

          // Reiner Vorwärtsflug direkt auf die Kamera zu (KEINE diagonale Verzerrung nach oben/rechts!):
          const rx = baseX * spread;
          const ry = (baseY + pitchShiftY - starLiftY) * spread;

          // Organisches Zittern vor Sekunde 117:
          let jx = 0;
          let jy = 0;
          if (jitterIntensity > 0.001) {
            jx = Math.sin(sceneTime * 95.0 + i * 7.1) * Math.cos(sceneTime * 68.0) * jitterIntensity;
            jy = Math.cos(sceneTime * 110.0 + i * 4.7) * Math.sin(sceneTime * 75.0) * jitterIntensity;
          }

          const headX = rx + jx;
          const headY = ry + jy;
          const headZ = curZ;

          posArr[i * 3 + 0] = headX;
          posArr[i * 3 + 1] = headY;
          posArr[i * 3 + 2] = headZ;

          // Echter 3D-Hyperspace-Schweif direkt nach HINTEN in die Tiefe (Warp-Tunnel auf die Kamera zu!):
          if (this.skyStarLinePosArr.length > 0) {
            this.skyStarLinePosArr[i * 6 + 0] = headX;
            this.skyStarLinePosArr[i * 6 + 1] = headY;
            this.skyStarLinePosArr[i * 6 + 2] = headZ;

            // Zieht sich entlang der Blickachse nach hinten in die Tiefe Z (zum Fluchtpunkt im Zentrum):
            const tailDist = streakLen * speedMul * 1.6;
            const trailScale = Math.max(0.15, 1.0 - tailDist * 0.035);
            this.skyStarLinePosArr[i * 6 + 3] = headX * trailScale;
            this.skyStarLinePosArr[i * 6 + 4] = headY * trailScale;
            this.skyStarLinePosArr[i * 6 + 5] = headZ - tailDist;
          }
        }

        posAttr.needsUpdate = true;

        if (this.skyStarLinesMesh && this.skyStarLinesMat && this.skyStarLinesGeo) {
          if (streakLen > 0.05) {
            this.skyStarLinesMesh.visible = true;
            this.skyStarLinesMat.opacity = Math.min(1.0, streakLen / 1.2) * globalAlpha;
            this.skyStarLinesGeo.attributes.position.needsUpdate = true;
          } else {
            this.skyStarLinesMesh.visible = false;
            this.skyStarLinesMat.opacity = 0.0;
          }
        }

        this.skyStarsMesh.visible = (globalAlpha > 0.001);
        this.skyStarsMat.uniforms.u_time.value = globalTime;
        this.skyStarsMat.uniforms.u_alpha.value = globalAlpha;
        this.skyStarsMat.uniforms.u_glowIntensity.value = starGlow;
        // Dynamisch anwachsende Punktgröße bei Hyperspeed für epische Warp-Sterne:
        this.skyStarsMat.uniforms.u_pointSize.value = 1.6 + Math.min(1.0, Math.max(0.0, starSpeed - 1.35) / 80.0) * 1.6;
      } else {
        this.skyStarsMesh.visible = false;
        if (this.skyStarLinesMesh) this.skyStarLinesMesh.visible = false;
        this.skyStarsMat.uniforms.u_alpha.value = 0.0;
        this.lastStarSceneTime = sceneTime;
      }
    }

    // ==========================================
    // 20. END SKY DEMOSCENE TRIBUTE SYSTEM
    // Einblenden der 20 Legenden-Namen Sample-akkurat auf jeden Snaredrum-Schlag!
    // 1. 88.8s: Oberer Satz blendet ruhig ein, cinematischer Flare Beam glimmt auf.
    // 2. 90.017s: ALCATRAZ zündet exakt auf dem ersten Snaredrum-Schlag!
    //    Alle 20 Gruppen folgen präzise auf den jeweiligen Snaredrum-Taktschlägen.
    // ==========================================
    const headerStart = 88.8;
    const snareTimestamps = [
      90.017, 90.684, 91.351, 92.020, 92.684, 93.353, 94.023, 94.698,
      95.351, 96.017, 96.684, 97.352, 98.017, 98.683, 99.352, 100.019,
      100.697, 101.358, 102.017, 102.683
    ];
    const totalGroups = this.tributeGroupTextures.length; // 20
    const alcatrazStart = snareTimestamps[0]; // 90.017s
    const tributeEnd = 103.350; // Gruppe 20 erhält die VOLLEN 0.667s (bis 103.350s)!

    if (sceneTime >= headerStart) {
      // 1. Oberer Satz: Vor 104.2s sanftes Schweben & Shimmer.
      // NACH DEM LETZTEN GRUPPENNAMEN (ab 104.2s): Verschwindet in den Raum nach hinten!
      let sympatheticGlow = 0.0;

      if (this.tributeHeaderMesh && this.tributeHeaderMat) {
        if (sceneTime < tributeEnd) {
          this.tributeHeaderMesh.visible = true;
          const hProgress = Math.min((sceneTime - headerStart) / 1.4, 1.0);
          const hAlpha = hProgress * hProgress * (3.0 - 2.0 * hProgress);
          this.tributeHeaderMesh.position.set(0, 0.82 + Math.sin(sceneTime * 1.5) * 0.012, 0.50);
          this.tributeHeaderMesh.scale.set(1.0, 1.0, 1.0);
          this.tributeHeaderMat.uniforms.u_alpha.value = hAlpha;
          this.tributeHeaderMat.uniforms.u_shimmer.value = ((globalTime * 0.28) % 1.5) - 0.25;
          this.tributeHeaderMat.uniforms.u_audioPulse.value = audioKick;
        } else {
          // NACH DEM LETZTEN GRUPPENNAMEN:
          // Der obere Satz verschwindet majestätisch in den tiefen Raum nach hinten (Warp in die Galaxie!)
          const warpTime = sceneTime - tributeEnd;
          const warpDuration = 2.4;
          const warpP = Math.min(warpTime / warpDuration, 1.0);
          const easeWarp = warpP * warpP * (3.0 - 2.0 * warpP);

          if (warpP < 1.0) {
            this.tributeHeaderMesh.visible = true;
            // Z fliegt tief in den Weltraum nach hinten (von 0.50 auf -32.0!)
            const zDepth = 0.50 - easeWarp * 32.0;
            // Scale schrumpft zur Ferne (von 1.0 auf 0.01)
            const sWarp = Math.max(0.01, 1.0 - easeWarp * 0.99);
            // Zieht sanft zum Fluchtpunkt in der Mitte
            const yPos = 0.82 * (1.0 - easeWarp) + 0.12 * easeWarp;

            this.tributeHeaderMesh.position.set(0, yPos, zDepth);
            this.tributeHeaderMesh.scale.set(sWarp, sWarp, 1.0);

            // Verweht im Sternenstaub
            const aWarp = Math.max(0.0, 1.0 - Math.pow(warpP, 1.6));
            this.tributeHeaderMat.uniforms.u_alpha.value = aWarp;
            this.tributeHeaderMat.uniforms.u_shimmer.value = ((globalTime * 0.6) % 1.5) - 0.25;
            this.tributeHeaderMat.uniforms.u_audioPulse.value = audioKick * 0.5;
          } else {
            this.tributeHeaderMesh.visible = false;
            this.tributeHeaderMat.uniforms.u_alpha.value = 0.0;
          }
        }
      }

      // 2. Die 20 Namen: Starten auf den ersten Snaredrum-Schlag bei 90.017s
      if (sceneTime >= alcatrazStart) {
        if (this.tributeGroupMesh && this.tributeGroupMat) {
          this.tributeGroupMesh.visible = true;

          if (sceneTime < tributeEnd) {
            let groupIdx = 0;
            let beatStart = snareTimestamps[0];
            let beatEnd = snareTimestamps[1];

            for (let i = 0; i < snareTimestamps.length; i++) {
              const curT = snareTimestamps[i];
              const nextT = (i < snareTimestamps.length - 1) ? snareTimestamps[i + 1] : tributeEnd;
              if (sceneTime >= curT && sceneTime < nextT) {
                groupIdx = i;
                beatStart = curT;
                beatEnd = nextT;
                break;
              }
            }

            const beatDur = Math.max(0.1, beatEnd - beatStart);
            const p = (sceneTime - beatStart) / beatDur; // 0.0 bis 1.0 innerhalb dieses Beats

            this.tributeGroupMat.uniforms.u_texture.value = this.tributeGroupTextures[groupIdx];

            // Kinetische Vertikal-Fahrt exakt synchron zum Snaredrum-Schlag:
            // Bei p=0 (Snaredrum-Schlag): Name poppt von unten (-0.26) mit einem explosiven Flare-Blitz (Optical Flare) auf!
            // Von 0.20 bis 0.80 steht der Name glasklar und stolz im Zentrum (-0.10).
            // Ab 0.80 gleitet er nach oben (-0.10 -> 0.02) und macht Platz für den nächsten Snaredrum-Hit!
            let alpha = 1.0;
            let curY = -0.10;
            let flareVal = 0.0;
            let glowVal = 1.0;

            const yStart = -0.26;
            const yCenter = -0.10;
            const yExit = 0.02;

            if (p < 0.20) {
              const pIn = p / 0.20;
              const easeIn = 1.0 - Math.pow(1.0 - pIn, 3.0);
              curY = yStart + (yCenter - yStart) * easeIn;
              alpha = easeIn * 0.96;
              flareVal = Math.exp(-pIn * 4.5) * 1.85; // Heller optischer Flash direkt auf dem Snare-Schlag!
              glowVal = 1.45 + flareVal * 0.65;
            } else if (p < 0.80) {
              curY = yCenter;
              alpha = 0.96;
              flareVal = 0.0;
              glowVal = 1.15;
            } else {
              const pOut = (p - 0.80) / 0.20;
              const easeOut = pOut * pOut;
              curY = yCenter + (yExit - yCenter) * easeOut;
              alpha = Math.max(0.0, 0.96 * (1.0 - easeOut));
              flareVal = 0.0;
              glowVal = 1.0;
            }

            // Snaredrum-Kick pulsiert zusätzlich über Audio-Kick
            sympatheticGlow = Math.max(sympatheticGlow, flareVal * 0.5 + (glowVal - 1.0) * 0.4);

            this.tributeGroupMesh.position.set(0, curY, 0.50);
            this.tributeGroupMesh.rotation.set(0, 0, 0);

            // Subtiler, organischer Breathe-Scale mit GLOW-Pop
            const scale = (1.0 + Math.sin(p * Math.PI) * 0.02 + flareVal * 0.025) * (1.0 + audioKick * 0.015);
            this.tributeGroupMesh.scale.set(scale, scale, 1.0);

            this.tributeGroupMat.uniforms.u_alpha.value = alpha;
            this.tributeGroupMat.uniforms.u_glow.value = glowVal;
            this.tributeGroupMat.uniforms.u_flare.value = flareVal;
            this.tributeGroupMat.uniforms.u_audioPulse.value = audioKick;
          } else {
            // Nach der 20. Gruppe (ab 103.35s):
            // "RESPECT TO ALL DEMOSCENERS" - Glasklares 2D-Text-Quad mit organischem Kippen beim Vorbeiflug!
            if (this.tributeFinalTexture && this.tributeGroupMesh && this.tributeGroupMat) {
              this.tributeGroupMesh.visible = true;
              this.tributeGroupMat.uniforms.u_texture.value = this.tributeFinalTexture;

              const elapsedFinal = sceneTime - tributeEnd;
              if (elapsedFinal < 0.75) {
                // Phase 1 (103.35s - 104.1s): Knackig und prompt auf dem Beat einblenden mit Flare!
                const pIn = elapsedFinal / 0.75;
                const easeIn = 1.0 - Math.pow(1.0 - pIn, 3.0);
                const curY = -0.26 + (-0.10 - (-0.26)) * easeIn;
                this.tributeGroupMesh.position.set(0, curY, 0.50);
                this.tributeGroupMesh.rotation.set(0, 0, 0);
                this.tributeGroupMesh.scale.set(1.0, 1.0, 1.0);
                const flare = Math.exp(-pIn * 4.0) * 1.6;
                this.tributeGroupMat.uniforms.u_alpha.value = easeIn * 0.95;
                this.tributeGroupMat.uniforms.u_glow.value = 1.25 + flare;
                this.tributeGroupMat.uniforms.u_flare.value = flare;
              } else if (elapsedFinal < 3.85) {
                // Phase 2 (104.1s - 107.2s): Bleibt ruhig und stolz im Zentrum stehen
                this.tributeGroupMesh.position.set(0, -0.10, 0.50);
                this.tributeGroupMesh.rotation.set(0, 0, 0);
                this.tributeGroupMesh.scale.set(1.0, 1.0, 1.0);
                this.tributeGroupMat.uniforms.u_alpha.value = 0.95;
                this.tributeGroupMat.uniforms.u_glow.value = 1.25;
                this.tributeGroupMat.uniforms.u_flare.value = 0.0;
              } else if (elapsedFinal < 7.65) {
                // Phase 3 (107.2s - 111.0s): FLIEGT AN DER KAMERA VORBEI!
                // Mit zartem Hin- und Her-Kippen (Banking/Wobble) für tolle Demoscene-Dynamik:
                const tFly = (elapsedFinal - 3.85) / 3.8; // 0.0 bis 1.0
                const easeFly = tFly * tFly; // Sanfte Beschleunigung auf die Kamera zu
                const curZ = 0.50 + easeFly * 6.5; // Zieht von 0.50 bis 7.0 (an der Kamera bei 5.2 vorbei!)
                const curY = -0.10 + easeFly * 0.22;
                const curScale = 1.0 + easeFly * 2.8;

                // Dynamisches Hin- und Her-Kippen beim Vorbeiflug (Kippen um Z und X):
                const wobbleP = tFly * Math.PI * 3.5;
                const tiltZ = Math.sin(wobbleP) * 0.095 * (1.0 - tFly * 0.35);
                const tiltX = Math.cos(wobbleP * 0.75) * 0.065 * (1.0 - tFly * 0.35);

                // Alpha verweht beim Passieren des Kamera-Nahbereichs
                let curAlpha = 0.95;
                if (tFly > 0.80) {
                  curAlpha = Math.max(0.0, 0.95 * (1.0 - (tFly - 0.80) / 0.20));
                }

                this.tributeGroupMesh.position.set(0, curY, curZ);
                this.tributeGroupMesh.rotation.set(tiltX, 0, tiltZ);
                this.tributeGroupMesh.scale.set(curScale, curScale, 1.0);
                this.tributeGroupMat.uniforms.u_alpha.value = curAlpha;
                this.tributeGroupMat.uniforms.u_glow.value = 1.0 + (1.0 - tFly) * 0.6;
                this.tributeGroupMat.uniforms.u_flare.value = 0.0;
              } else {
                // Nach 111.0s vollständig an der Kamera vorbei
                this.tributeGroupMesh.visible = false;
                this.tributeGroupMesh.rotation.set(0, 0, 0);
                this.tributeGroupMat.uniforms.u_alpha.value = 0.0;
              }
              this.tributeGroupMat.uniforms.u_audioPulse.value = audioKick * 0.5;
            }
          }
        }
      } else {
        // Zwischen 88.8s und 90.017s: Nur der Satz und der Beam sind da, Gruppen noch verborgen
        if (this.tributeGroupMesh) this.tributeGroupMesh.visible = false;
        if (this.tributeGroupMat) this.tributeGroupMat.uniforms.u_alpha.value = 0;
      }

      // Cinematischer Anamorphic Horizon Flare Beam pulsiert mit dem Center-Glow (blendet ab 107.5s sanft aus)
      if (this.tributeBeamMesh && this.tributeBeamMat) {
        if (sceneTime < 108.5) {
          this.tributeBeamMesh.visible = true;
          this.tributeBeamMesh.position.set(0, -0.10, 0.48);
          const bProgress = Math.min((sceneTime - headerStart) / 1.8, 1.0);
          let bAlpha = bProgress * bProgress * (3.0 - 2.0 * bProgress) * (0.85 + sympatheticGlow * 0.5);
          if (sceneTime > 107.0) {
            bAlpha *= Math.max(0.0, 1.0 - (sceneTime - 107.0) / 1.5);
          }
          this.tributeBeamMat.uniforms.u_alpha.value = bAlpha;
          this.tributeBeamMat.uniforms.u_audioPulse.value = audioKick;
        } else {
          this.tributeBeamMesh.visible = false;
          this.tributeBeamMat.uniforms.u_alpha.value = 0.0;
        }
      }

      // Oberer Satz reagiert mit Resonanz-Glow auf das Aufleuchten des Gruppennamens
      if (this.tributeHeaderMat) {
        this.tributeHeaderMat.uniforms.u_glow.value = 1.0 + sympatheticGlow;
      }
    } else {
      if (this.tributeHeaderMesh) this.tributeHeaderMesh.visible = false;
      if (this.tributeGroupMesh) this.tributeGroupMesh.visible = false;
      if (this.tributeBeamMesh) this.tributeBeamMesh.visible = false;
      if (this.tributeHeaderMat) this.tributeHeaderMat.uniforms.u_alpha.value = 0;
      if (this.tributeGroupMat) this.tributeGroupMat.uniforms.u_alpha.value = 0;
      if (this.tributeBeamMat) this.tributeBeamMat.uniforms.u_alpha.value = 0;
    }

    // ==========================================
    // 21. SEKUNDE 117 DROP: BLITZ & DYNAMISCHER 3D SCI-FI TUNNEL-EINTRITT (wie in Szene 1)!
    // Genau bei 117.0s zündet der Supernova-Blitz.
    // Direkt mit dem Blitz schießt der 3D Sci-Fi Tunnel aus der Tiefe hervor (explosive C³-Kurve).
    // Keine Wartezeit, kein toter Screen!
    // Ab 118.2s fliegt der schwarze Würfel mit weissen Kanten hinein!
    // ==========================================
    if (sceneTime >= 117.0) {
      const dtFlash = sceneTime - 117.0;
      if (this.explosionFlashMesh && this.explosionFlashMat) {
        if (dtFlash < 2.0) {
          this.explosionFlashMesh.visible = true;
          this.explosionFlashMesh.renderOrder = 30000;
          this.explosionFlashMat.uniforms.u_alpha.value = Math.exp(-dtFlash * 2.0);
        } else {
          this.explosionFlashMesh.visible = false;
          this.explosionFlashMat.uniforms.u_alpha.value = 0.0;
        }
      }

      // Alles andere im Bild ist ab 117s vollständig ausgeblendet
      if (this.tributeGroupMesh) this.tributeGroupMesh.visible = false;
      if (this.tributeHeaderMesh) this.tributeHeaderMesh.visible = false;
      if (this.tributeBeamMesh) this.tributeBeamMesh.visible = false;
      if (this.skyStarsMesh) this.skyStarsMesh.visible = false;

      // SynthekLogo2.png auf dem Cinemascope-Balken unten links:
      // Gleitet kurz vor dem Erscheinen des grossen Synthek-Logos in der Mitte (bei 165.00s)
      // langsam nach rechts über den Balken und fadet sanft ins Nichts aus!
      if (this.logoMesh) {
        if (this.logoMesh.parent !== this.camera) {
          this.camera.add(this.logoMesh);
        }

        const distCam = 5.10;
        const frustumHalfH = distCam * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
        const frustumHalfW = frustumHalfH * this.camera.aspect;
        const logoScale = 0.19;
        const visibleHalfW = 1.58 * logoScale;
        const edgeMargin = 0.16;
        const targetX = -frustumHalfW + edgeMargin + visibleHalfW;
        const barThicknessFraction = 0.165;
        const barCenterY = -frustumHalfH * (1.0 - barThicknessFraction * 0.5);
        const targetY = barCenterY;

        // Sanfter, majestätischer Drift über fast 10 Sekunden (154.80s bis 164.60s):
        // Startet ruhig direkt mit dem Showcase-Würfel und wandert in einer
        // gleichmässigen, entspannten Reisegeschwindigkeit quer über den Balken.
        // Lässt sich Zeit, bleibt die ganze Zeit perfekt lesbar und ist kurz
        // vor dem Höhepunkt (bei 164.60s) ganz rechts aus dem Bild verschwunden!
        const driftStart = 154.80;
        const driftEnd = 164.60;
        let currentTargetX = targetX;
        let fadeIn = 1.0;

        if (sceneTime >= driftStart) {
          const tDrift = Math.min(1.0, Math.max(0.0, (sceneTime - driftStart) / (driftEnd - driftStart)));
          // Sanfter, kontinuierlicher Sinus-Verlauf – kein plötzliches Vorbeirasen mehr!
          const easeDrift = Math.sin((tDrift - 0.5) * Math.PI) * 0.5 + 0.5;

          // Wandert von links über die gesamte Bildschirmbreite bis hinter den rechten Rand
          const exitRightX = frustumHalfW + visibleHalfW + 0.6;
          currentTargetX = targetX + (exitRightX - targetX) * easeDrift;

          // Fadet erst beim Hinausgleiten über den rechten Rand sanft aus
          if (tDrift > 0.88) {
            fadeIn = Math.max(0.0, 1.0 - (tDrift - 0.88) / 0.12);
          }
        }

        if (sceneTime >= driftEnd || fadeIn <= 0.001) {
          this.logoMesh.visible = false;
          if (this.logoMaterial) {
            this.logoMaterial.uniforms.u_fadeIn.value = 0.0;
          }
        } else {
          this.logoMesh.visible = true;
          this.logoMesh.position.set(currentTargetX, targetY, -distCam);
          this.logoMesh.rotation.set(0, 0, 0);
          this.logoMesh.scale.set(logoScale, logoScale, 1.0);
          this.logoMesh.renderOrder = 25000;

          if (this.logoMaterial) {
            this.logoMaterial.uniforms.u_blendLogo.value = 1.0;
            this.logoMaterial.uniforms.u_tilt.value = 0.0;
            this.logoMaterial.uniforms.u_fadeIn.value = fadeIn;
            this.logoMaterial.uniforms.u_time.value = globalTime;
          }
        }
      }

      // 3D Sci-Fi Tunnel & Schattenwurf aktiv ab 117.0s!
      if (this.sciFiTunnel) {
        this.sciFiTunnel.setVisible(true);
        this.sciFiTunnel.update(globalTime, dtFlash, pulse, audioKick, this.camera);
      }

      // 3D Glass Cube mit 6 PNGs & Snare-Kameradrehung (ab 154.5s)
      if (this.glassCubeShowcase) {
        this.glassCubeShowcase.update(globalTime, sceneTime, audioKick, this.camera);
      }

      // Finale Rubber-Bounce SynthekLogo (ab 169.65s zu Ton 1 & Ton 2)
      if (this.outroSynthekLogo) {
        this.outroSynthekLogo.update(globalTime, sceneTime, audioKick);
      }
    } else {
      if (this.sciFiTunnel) {
        this.sciFiTunnel.setVisible(false);
      }
      if (this.glassCubeShowcase) {
        this.glassCubeShowcase.reset();
      }
      if (this.outroSynthekLogo) {
        this.outroSynthekLogo.reset();
      }
    }
  }

  public render(renderer: THREE.WebGLRenderer): void {
    renderer.render(this.scene, this.camera);
  }

  public resize(width: number, height: number): void {
    if (!height || !width) return;
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.fov = 45; // Feste, unverzerrte 45°-Kamera
    this.camera.updateProjectionMatrix();
  }

  public reset(): void {
    // 100% sauberer Reset bei Stop / Neustart (SPACE & S)
    if (this.warpRingsGroup) this.warpRingsGroup.visible = false;
    if (this.coreGroup) this.coreGroup.visible = false;

    // Sci-Fi Typografie zurücksetzen
    for (const mesh of this.textMeshes) mesh.visible = false;
    for (const mat of this.textMaterials) mat.uniforms.u_alpha.value = 0;
    if (this.heroTitleMesh) this.heroTitleMesh.visible = false;
    if (this.heroTitleMat) {
      this.heroTitleMat.uniforms.u_alpha.value = 0;
      this.heroTitleMat.uniforms.u_whiteHot.value = 0;
      this.heroTitleMat.uniforms.u_overchargeJitter.value = 0;
    }
    if (this.synSurroundGroup) this.synSurroundGroup.visible = false;
    if (this.cyberWaterEqGroup) this.cyberWaterEqGroup.visible = false;
    for (const mat of this.cyberWaterEqMats) mat.uniforms.u_alpha.value = 0;
    for (const mat of this.cyberWaterEqReflMats) mat.uniforms.u_alpha.value = 0;
    if (this.explosionFlashMesh) this.explosionFlashMesh.visible = false;
    if (this.explosionFlashMat) this.explosionFlashMat.uniforms.u_alpha.value = 0;
    if (this.shardGroup) {
      this.shardGroup.position.set(0, 0, 0.52);
      this.shardGroup.rotation.set(0, 0, 0);
    }
    for (const mesh of this.shardMeshes) mesh.visible = false;
    for (const mat of this.shardMaterials) {
      mat.uniforms.u_alpha.value = 0;
      mat.uniforms.u_glow.value = 1.0;
    }
    this.camera.position.set(0, 0, 5.2);
    this.camera.rotation.set(0, 0, 0);
    this.camera.up.set(0, 1, 0);

    if (this.logoMesh) {
      if (this.logoMesh.parent !== this.scene) {
        this.scene.add(this.logoMesh);
      }
      this.logoMesh.visible = true;
      this.logoMesh.position.set(0.0, 0.35, 0.35);
      this.logoMesh.rotation.set(0, 0, 0);
      this.logoMesh.scale.set(1.08, 1.08, 1.0);
    }

    if (this.cubeFacesMat) {
      if (this.cubeFacesMat.uniforms.u_opacity) this.cubeFacesMat.uniforms.u_opacity.value = 0;
      if (this.cubeFacesMat.uniforms.u_audioKick) this.cubeFacesMat.uniforms.u_audioKick.value = 0;
    }

    if (this.lottoBallMat) {
      if (this.lottoBallMat.uniforms.u_opacity) this.lottoBallMat.uniforms.u_opacity.value = 0;
      if (this.lottoBallMat.uniforms.u_audioKick) this.lottoBallMat.uniforms.u_audioKick.value = 0;
    }
    const ballResetPos = [
      new THREE.Vector3(-0.24, -0.82, -0.12),
      new THREE.Vector3(0.18, -0.82, -0.18),
      new THREE.Vector3(-0.06, -0.82, 0.22),
      new THREE.Vector3(0.22, -0.82, 0.14),
    ];
    for (let i = 0; i < this.lottoBalls.length; i++) {
      this.lottoBalls[i].pos.copy(ballResetPos[i]);
      this.lottoBalls[i].vel.set(0, 0, 0);
      this.lottoBalls[i].mesh.position.copy(ballResetPos[i]);
    }
    this.lottoLastTime = 0;

    // Buchstaben-Opazitäten zurücksetzen
    for (const mat of this.letterMats) {
      if (mat.uniforms && mat.uniforms.u_alpha) {
        mat.uniforms.u_alpha.value = 0;
      }
    }

    // Tunnel-Ring-Materialien zurücksetzen
    for (const ring of this.warpRings) {
      const mats = (ring.userData as { mats?: THREE.Material[] })?.mats;
      if (mats) {
        for (const m of mats) m.opacity = 0;
      }
    }

    // Sternfeld zurücksetzen
    if (this.starCurPos && this.starInitPos && this.particlesMesh) {
      this.starCurPos.set(this.starInitPos);
      (this.particlesMesh.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    // Liquid Mesh & 3D GLTF Text + Reflection + Twister zurücksetzen
    if (this.liquidMesh) this.liquidMesh.visible = false;
    if (this.gltfPivot) this.gltfPivot.visible = false;
    if (this.gltfReflectionPivot) this.gltfReflectionPivot.visible = false;
    if (this.gltfPivotDE) this.gltfPivotDE.visible = false;
    if (this.gltfReflectionPivotDE) this.gltfReflectionPivotDE.visible = false;
    if (this.gltfPivotEN) this.gltfPivotEN.visible = false;
    if (this.gltfReflectionPivotEN) this.gltfReflectionPivotEN.visible = false;
    if (this.twisterMesh) this.twisterMesh.visible = false;
    if (this.boingBallGroup) this.boingBallGroup.visible = false;
    if (this.boingBallReflectionGroup) this.boingBallReflectionGroup.visible = false;
    if (this.boingSplashMesh) this.boingSplashMesh.visible = false;
    if (this.boingSprayMesh) this.boingSprayMesh.visible = false;
    if (this.boingBallMat) this.boingBallMat.uniforms.u_alpha.value = 0;
    if (this.boingBallReflectionMat) this.boingBallReflectionMat.uniforms.u_alpha.value = 0;
    if (this.boingSplashMat) this.boingSplashMat.uniforms.u_alpha.value = 0;
    if (this.boingSprayMat) this.boingSprayMat.uniforms.u_alpha.value = 0;
    if (this.cubeWaterSplashMesh) this.cubeWaterSplashMesh.visible = false;
    if (this.cubeWaterSprayMesh) this.cubeWaterSprayMesh.visible = false;
    if (this.cubeWaterSplashMat) this.cubeWaterSplashMat.uniforms.u_alpha.value = 0;
    if (this.cubeWaterSprayMat) this.cubeWaterSprayMat.uniforms.u_alpha.value = 0;
    if (this.liquidMaterial) {
      this.liquidMaterial.uniforms.u_alpha.value = 0;
      this.liquidMaterial.uniforms.u_waterLevel.value = -3.0;
      this.liquidMaterial.uniforms.u_tilt3D.value = 0;
      this.liquidMaterial.uniforms.u_twisterGrowth.value = 0;
      this.liquidMaterial.uniforms.u_twisterXOffset.value = -6.5;
      this.liquidMaterial.uniforms.u_scrollerGrowth.value = 0;
      this.liquidMaterial.uniforms.u_camHeight.value = 1.0;
      this.liquidMaterial.uniforms.u_skyPitch.value = 0.0;
      this.liquidMaterial.uniforms.u_auroraIntensity.value = 0.0;
    }
    if (this.twisterMaterial) {
      this.twisterMaterial.uniforms.u_twisterGrowth.value = 0;
      this.twisterMaterial.uniforms.u_twisterXOffset.value = -6.5;
    }

    // Tributes zurücksetzen
    if (this.tributeHeaderMesh) {
      this.tributeHeaderMesh.visible = false;
      this.tributeHeaderMesh.position.set(0, 0.82, 0.50);
      this.tributeHeaderMesh.scale.set(1.0, 1.0, 1.0);
    }
    if (this.tributeGroupMesh) {
      this.tributeGroupMesh.visible = false;
      this.tributeGroupMesh.position.set(0, -0.10, 0.50);
      this.tributeGroupMesh.rotation.set(0, 0, 0);
      this.tributeGroupMesh.scale.set(1.0, 1.0, 1.0);
    }
    if (this.tributeBeamMesh) this.tributeBeamMesh.visible = false;
    if (this.tributeHeaderMat) this.tributeHeaderMat.uniforms.u_alpha.value = 0;
    if (this.tributeGroupMat) this.tributeGroupMat.uniforms.u_alpha.value = 0;
    if (this.tributeBeamMat) this.tributeBeamMat.uniforms.u_alpha.value = 0;
    if (this.skyStarsMesh) this.skyStarsMesh.visible = false;
    if (this.skyStarLinesMesh) this.skyStarLinesMesh.visible = false;
    if (this.skyStarLinesMat) this.skyStarLinesMat.opacity = 0;
    if (this.skyStarsMat) {
      this.skyStarsMat.uniforms.u_alpha.value = 0;
    }
    this.skyStarForwardDist = 0;
    this.lastStarSceneTime = 0;

    // Hyperraum-Warp-Strecke zurücksetzen
    this.warpDist = 0;
    this.lastSceneTime = 0;
    if (this.liquidMaterial) {
      this.liquidMaterial.uniforms.u_warpDist.value = 0;
      this.liquidMaterial.uniforms.u_warpSpeed.value = 0;
      this.liquidMaterial.uniforms.u_hyperspace.value = 0;
      this.liquidMaterial.uniforms.u_jitter.value = 0;
      this.liquidMaterial.uniforms.u_blackout.value = 0;
    }

    if (this.sciFiTunnel) this.sciFiTunnel.reset();
    if (this.glassCubeShowcase) this.glassCubeShowcase.reset();
    if (this.outroSynthekLogo) this.outroSynthekLogo.reset();
  }

  public setLanguage(lang: 'de' | 'en'): void {
    this.lang = lang;

    // 1. Hero logo texture (DemoLogoIch.png vs DemoLogoIch_E.png)
    const targetHeroTex = (lang === 'en' && this.heroTitleTexEN) ? this.heroTitleTexEN : this.heroTitleTexDE;
    if (targetHeroTex) {
      this.heroTitleTex = targetHeroTex;
      if (this.heroTitleMat) {
        this.heroTitleMat.uniforms.u_texture.value = targetHeroTex;
      }
      for (const mat of this.shardMaterials) {
        if (mat) {
          mat.uniforms.u_texture.value = targetHeroTex;
        }
      }
    }

    // 2. Continuous loader phrase
    this.buildLoaderPhrase(lang === 'en' ? "WHERE CREATIVITY MEETS TECHNOLOGY" : "WO KREATIVITÄT AUF TECHNOLOGIE TRIFFT");

    // 3. Cinematic in-flight typography texts
    this.textTextures = lang === 'en' ? this.textTexturesEN : this.textTexturesDE;
    for (let i = 0; i < this.textMaterials.length; i++) {
      if (this.textTextures[i]) {
        this.textMaterials[i].uniforms.u_texture.value = this.textTextures[i];
      }
    }

    // 4. End Sky Tributes
    this.tributeHeaderTex = lang === 'en' ? (this.tributeHeaderTexEN || this.tributeHeaderTexDE) : this.tributeHeaderTexDE;
    if (this.tributeHeaderMat && this.tributeHeaderTex) {
      this.tributeHeaderMat.uniforms.u_texture.value = this.tributeHeaderTex;
    }

    this.tributeGroupTextures = lang === 'en' ? this.tributeGroupTexturesEN : this.tributeGroupTexturesDE;
    this.tributeFinalTexture = lang === 'en' ? (this.tributeFinalTextureEN || this.tributeFinalTextureDE) : this.tributeFinalTextureDE;

    // 5. Sci-Fi Corridor tunnel greetings
    if (this.sciFiTunnel) {
      this.sciFiTunnel.setLanguage(lang);
    }

    // 6. 3D GLTF Text Scroller (German Scroller_D.gltf vs English Scroller_E.gltf)
    if (this.gltfPivot) {
      this.gltfPivot.visible = false;
    }
    if (this.gltfReflectionPivot) {
      this.gltfReflectionPivot.visible = false;
    }

    if (lang === 'en' && this.gltfPivotEN) {
      this.gltfPivot = this.gltfPivotEN;
      this.gltfTextGroup = this.gltfTextGroupEN;
      this.gltfLetterMeshes = this.gltfLetterMeshesEN;
      this.gltfLetterInitY = this.gltfLetterInitYEN;
      this.gltfReflectionPivot = this.gltfReflectionPivotEN;
      this.gltfReflectionLetterMeshes = this.gltfReflectionLetterMeshesEN;
    } else {
      this.gltfPivot = this.gltfPivotDE || this.gltfPivotEN;
      this.gltfTextGroup = this.gltfTextGroupDE || this.gltfTextGroupEN;
      this.gltfLetterMeshes = this.gltfLetterMeshesDE.length > 0 ? this.gltfLetterMeshesDE : this.gltfLetterMeshesEN;
      this.gltfLetterInitY = this.gltfLetterInitYDE.length > 0 ? this.gltfLetterInitYDE : this.gltfLetterInitYEN;
      this.gltfReflectionPivot = this.gltfReflectionPivotDE || this.gltfReflectionPivotEN;
      this.gltfReflectionLetterMeshes = this.gltfReflectionLetterMeshesDE.length > 0 ? this.gltfReflectionLetterMeshesDE : this.gltfReflectionLetterMeshesEN;
    }
  }

  public dispose(): void {
    if (this.boingBallMesh) {
      this.boingBallMesh.geometry.dispose();
      this.boingBallMat?.dispose();
    }
    if (this.boingBallReflectionMesh) {
      this.boingBallReflectionMat?.dispose();
    }
    if (this.boingSplashMesh) {
      this.boingSplashMesh.geometry.dispose();
      this.boingSplashMat?.dispose();
    }
    if (this.boingSprayMesh) {
      this.boingSprayMesh.geometry.dispose();
      this.boingSprayMat?.dispose();
      this.scene.remove(this.boingSprayMesh);
    }
    if (this.cubeWaterSplashMesh) {
      this.cubeWaterSplashMesh.geometry.dispose();
      this.cubeWaterSplashMat?.dispose();
      this.scene.remove(this.cubeWaterSplashMesh);
    }
    if (this.cubeWaterSprayMesh) {
      this.cubeWaterSprayMesh.geometry.dispose();
      this.cubeWaterSprayMat?.dispose();
      this.scene.remove(this.cubeWaterSprayMesh);
    }
    if (this.twisterMesh) {
      this.twisterMesh.geometry.dispose();
      this.twisterMaterial?.dispose();
      this.scene.remove(this.twisterMesh);
    }
    if (this.bgMesh) {
      this.bgMesh.geometry.dispose();
      if (this.bgMaterial) this.bgMaterial.dispose();
      this.scene.remove(this.bgMesh);
    }

    if (this.topBarMesh) {
      this.topBarMesh.geometry.dispose();
      if (this.glassMaterialTop) this.glassMaterialTop.dispose();
      this.camera.remove(this.topBarMesh);
    }

    if (this.bottomBarMesh) {
      this.bottomBarMesh.geometry.dispose();
      if (this.glassMaterialBottom) this.glassMaterialBottom.dispose();
      this.camera.remove(this.bottomBarMesh);
    }

    if (this.topShadowMesh) {
      this.topShadowMesh.geometry.dispose();
      if (this.topShadowMat) this.topShadowMat.dispose();
      this.camera.remove(this.topShadowMesh);
    }

    if (this.bottomShadowMesh) {
      this.bottomShadowMesh.geometry.dispose();
      if (this.bottomShadowMat) this.bottomShadowMat.dispose();
      this.camera.remove(this.bottomShadowMesh);
    }

    if (this.logoMesh) {
      this.logoMesh.geometry.dispose();
      if (this.logoMaterial) this.logoMaterial.dispose();
      if (this.logoMesh.parent) {
        this.logoMesh.parent.remove(this.logoMesh);
      } else {
        this.scene.remove(this.logoMesh);
      }
    }

    if (this.squareGeo) this.squareGeo.dispose();
    if (this.squareMat) this.squareMat.dispose();
    if (this.letterGeo) this.letterGeo.dispose();

    for (const item of this.items) {
      this.loaderGroup?.remove(item.squareMesh);
      if (item.letterMesh) {
        const letMat = item.letterMesh.material as THREE.Material;
        letMat.dispose();
        this.loaderGroup?.remove(item.letterMesh);
      }
    }

    for (const tex of this.letterTextures) {
      tex.dispose();
    }
    this.letterTextures = [];
    this.items = [];

    if (this.loaderGroup) {
      this.scene.remove(this.loaderGroup);
    }

    if (this.particlesMesh) {
      this.particlesMesh.geometry.dispose();
      (this.particlesMesh.material as THREE.Material).dispose();
      this.scene.remove(this.particlesMesh);
    }

    if (this.logoTexture1) {
      this.logoTexture1.dispose();
    }
    if (this.logoTexture2) {
      this.logoTexture2.dispose();
    }

    if (this.warpRingsGroup) {
      this.scene.remove(this.warpRingsGroup);
    }
    if (this.coreGroup) {
      this.scene.remove(this.coreGroup);
    }
    for (const geo of this.coreGeometries) {
      geo.dispose();
    }
    this.coreGeometries = [];
    for (const mat of this.coreMaterials) {
      mat.dispose();
    }
    this.coreMaterials = [];

    for (const mesh of this.textMeshes) {
      this.scene.remove(mesh);
    }
    this.textMeshes = [];
    for (const tex of this.textTextures) {
      tex.dispose();
    }
    this.textTextures = [];
    for (const mat of this.textMaterials) {
      mat.dispose();
    }
    this.textMaterials = [];

    if (this.heroTitleMesh) {
      this.scene.remove(this.heroTitleMesh);
      this.heroTitleMesh = null;
    }
    if (this.heroTitleTex) {
      this.heroTitleTex.dispose();
      this.heroTitleTex = null;
    }
    if (this.heroTitleMat) {
      this.heroTitleMat.dispose();
      this.heroTitleMat = null;
    }

    if (this.sciFiTunnel) {
      this.sciFiTunnel.dispose();
      this.sciFiTunnel = null;
    }

    if (this.glassCubeShowcase) {
      this.glassCubeShowcase.dispose();
      this.glassCubeShowcase = null;
    }

    if (this.outroSynthekLogo) {
      this.outroSynthekLogo.dispose();
      this.outroSynthekLogo = null;
    }
  }
}
