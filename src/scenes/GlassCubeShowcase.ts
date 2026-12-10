import * as THREE from 'three';

/**
 * GlassCubeShowcase - Demoscene 3D Picture Showcase with Snare-Synchronized Camera Rotation
 * 
 * At 154.5s (after text, equalizer, and copperbars fade out):
 * - Viewer floats in deep cosmic space.
 * - The 6 artwork textures (1.png to 6.png, 16:9 widescreen) float in 3D space in the 6 directions.
 *   (The "cube" was a metaphor for the 6 cardinal directions - no visible cube wireframe, edges, or walls).
 * - Viewer turns in sync with the prominent snare drum beats (~1x per second):
 *     Beat 0 (154.50s): Looking at empty space
 *     Beat 1 (155.35s): Lands on Face 1 (1.png)
 *     Beat 2 (156.68s): Lands on Face 2 (2.png)
 *     Beat 3 (158.01s): Lands on Face 3 (3.png)
 *     Beat 4 (159.35s): Lands on Face 4 (4.png)
 *     Beat 5 (160.68s): Lands on Face 5 (5.png - Ceiling)
 *     Beat 6 (162.01s): Lands on Face 6 (6.png - Floor)
 *     Beat 7 (163.35s): Holds on Face 6 for exactly 1 full beat
 *     Beat 8 (164.68s): Turns away to empty space, all pictures fade out completely!
 * 
 * After Beat 8 (>= 164.68s):
 * - Absolutely NOTHING remains except the stars in cosmic space! ("gar nichts mehr, nur die Sterne wieder")
 * - Camera smoothly realigns to cruise forward into the starry expanse.
 */
export class GlassCubeShowcase {
  private scene: THREE.Scene;
  private showcaseGroup: THREE.Group;
  private isVisible: boolean = false;

  // Materials & Geometries for disposal
  private textures: THREE.Texture[] = [];
  private materials: THREE.Material[] = [];
  private geometries: THREE.BufferGeometry[] = [];

  // Picture meshes (6 faces)
  private picturePlanes: THREE.Mesh[] = [];
  private pictureMats: THREE.ShaderMaterial[] = [];
  private faceDirections: THREE.Vector3[] = [];

  // Snare drum timestamps: Each picture stays for exactly 1 beat (~1.33s)!
  private readonly snareTimestamps = [
    154.50, // 0: Start looking at empty space
    155.35, // 1: Snare 1 -> Face 1 (1.jpg)
    156.68, // 2: Snare 2 -> Face 2 (2.jpg)
    158.01, // 3: Snare 3 -> Face 3 (3.jpg)
    159.35, // 4: Snare 4 -> Face 4 (4.jpg)
    160.68, // 5: Snare 5 -> Face 5 (5.jpg - Ceiling)
    162.01, // 6: Snare 6 -> Face 6 (6.jpg - Floor)
    163.35, // 7: Snare 7 -> Swivel back to empty space, images vanish (Face 6 stays for exactly 1 beat!)
  ];

  // Target camera quaternions for each step
  private targetQuats: THREE.Quaternion[] = [];

  // Distance from center to pictures
  private readonly pictureDist = 3.2;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.showcaseGroup = new THREE.Group();
    this.showcaseGroup.visible = false;
    this.scene.add(this.showcaseGroup);

    this.initCameraTargets();
    this.buildPictureShowcase();
  }

  /**
   * Defines camera orientations for the 7 views (Faces 1-6 + Empty space).
   */
  private initCameraTargets(): void {
    const makeQuat = (lookDir: THREE.Vector3, upDir: THREE.Vector3 = new THREE.Vector3(0, 1, 0)) => {
      const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), lookDir, upDir);
      return new THREE.Quaternion().setFromRotationMatrix(m);
    };

    // 0: Empty view (looking diagonally into open starry space: Yaw ~ -45°, Pitch ~ 26°)
    const qEmpty = makeQuat(new THREE.Vector3(0.72, 0.42, -0.72).normalize());

    // 1: Face 1 (Front, along -Z)
    const q1 = makeQuat(new THREE.Vector3(0, 0, -1));

    // 2: Face 2 (Right, along +X)
    const q2 = makeQuat(new THREE.Vector3(1, 0, 0));

    // 3: Face 3 (Back, along +Z)
    const q3 = makeQuat(new THREE.Vector3(0, 0, 1));

    // 4: Face 4 (Left, along -X)
    const q4 = makeQuat(new THREE.Vector3(-1, 0, 0));

    // 5: Face 5 (Top, along +Y): Up is +Z so camera Right is +X matching Face 5 mesh
    const q5 = makeQuat(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));

    // 6: Face 6 (Bottom, along -Y): Up is -Z so camera Right is +X matching Face 6 mesh
    const q6 = makeQuat(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1));

    // Array indexed by stage 0 to 7 (Face 6 stays for exactly 1 beat from 162.01s to 163.35s):
    this.targetQuats = [
      qEmpty, // 0: start in empty starry space
      q1,     // 1: Snare 1 -> Face 1
      q2,     // 2: Snare 2 -> Face 2
      q3,     // 3: Snare 3 -> Face 3
      q4,     // 4: Snare 4 -> Face 4
      q5,     // 5: Snare 5 -> Face 5
      q6,     // 6: Snare 6 -> Face 6 (lands at 162.01s)
      qEmpty, // 7: Snare 7 -> Swivel back to empty space (163.35s)
    ];
  }

  /**
   * Constructs the 6 floating picture planes in 3D space with rounded corners.
   * NO visible cube edges, NO wireframes, NO glass walls.
   * Picture size is halved (~1.22 height, 16:9 aspect ratio).
   */
  private buildPictureShowcase(): void {
    const D = this.pictureDist;

    // Picture dimensions: exactly half size (~1.22 height, 16:9 aspect ratio)
    const picH = 1.22;
    const picW = picH * (16 / 9); // ~2.17
    const picGeo = new THREE.PlaneGeometry(picW, picH);
    this.geometries.push(picGeo);

    const textureLoader = new THREE.TextureLoader();

    // The 6 directions in space:
    const faceConfigs = [
      { id: 1, pos: [0, 0, -D], rot: [0, 0, 0], file: '1.jpg', dir: new THREE.Vector3(0, 0, -1) },            // Front (Face 1)
      { id: 2, pos: [D, 0, 0], rot: [0, -Math.PI / 2, 0], file: '2.jpg', dir: new THREE.Vector3(1, 0, 0) },   // Right (Face 2)
      { id: 3, pos: [0, 0, D], rot: [0, Math.PI, 0], file: '3.jpg', dir: new THREE.Vector3(0, 0, 1) },        // Back (Face 3)
      { id: 4, pos: [-D, 0, 0], rot: [0, Math.PI / 2, 0], file: '4.jpg', dir: new THREE.Vector3(-1, 0, 0) },  // Left (Face 4)
      { id: 5, pos: [0, D, 0], rot: [Math.PI / 2, 0, 0], file: '5.jpg', dir: new THREE.Vector3(0, 1, 0) },    // Ceiling (Face 5)
      { id: 6, pos: [0, -D, 0], rot: [-Math.PI / 2, 0, 0], file: '6.jpg', dir: new THREE.Vector3(0, -1, 0) }, // Floor (Face 6)
    ];

    for (let i = 0; i < faceConfigs.length; i++) {
      const cfg = faceConfigs[i];
      this.faceDirections.push(cfg.dir);

      // Texture loading mit unberührten Originalfarben (kein ACES-Crushing / kein Abdunkeln!)
      const tex = textureLoader.load(`/assets/textures/${cfg.file}`);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      this.textures.push(tex);

      // Bild-Material mit 100% Originalfarben, weisser Outline und Snare-Reaktivität
      const picMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        toneMapped: false, // Verhindert ACES-Filmic Tonemapping-Abdunklung für 100% Originalfarben!
        uniforms: {
          u_texture: { value: tex },
          u_opacity: { value: 0 },
          u_flash: { value: 0 },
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
          uniform float u_opacity;
          uniform float u_flash;

          void main() {
            // Perfekte abgerundete Ecken im 16:9 Format
            vec2 aspect = vec2(16.0 / 9.0, 1.0);
            vec2 halfSize = vec2(0.5) * aspect;
            vec2 p = abs(vUv - 0.5) * aspect;
            float radius = 0.065; // Geschmeidiger Eckenradius
            vec2 d = max(p - (halfSize - vec2(radius)), 0.0);
            float dist = length(d) - radius;
            
            // Antialiasing an der Aussenkante
            float outerAlpha = smoothstep(0.003, -0.003, dist);
            if (outerAlpha <= 0.001) discard;

            // Weisse Outline um die Screenshots (präzise, elegant und leuchtend)
            float borderWidth = 0.024;
            float borderAlpha = smoothstep(0.002, -0.002, dist) - smoothstep(-borderWidth + 0.002, -borderWidth - 0.002, dist);
            borderAlpha = clamp(borderAlpha, 0.0, 1.0);

            // Zarter weisser Glühsaum an der Innenkante der Outline
            float innerGlow = smoothstep(-borderWidth, -borderWidth - 0.040, dist) * 0.18;

            // 100% originale Screenshot-Farbe abrufen
            vec4 texColor = texture2D(u_texture, vUv);

            // Screenshot mit strahlend weisser Outline verschmelzen
            vec3 col = mix(texColor.rgb, vec3(1.0, 1.0, 1.0), borderAlpha);
            col += vec3(1.0, 1.0, 1.0) * innerGlow;

            // Musikalischer Snare-Beat Flash auf Outline und Bild
            col += (vec3(0.40, 0.45, 0.52) * borderAlpha + vec3(0.12, 0.15, 0.18)) * u_flash;

            gl_FragColor = vec4(col, outerAlpha * u_opacity);
          }
        `,
      });
      this.materials.push(picMat);
      this.pictureMats.push(picMat);

      // Picture Plane placed at cardinal distance in space
      const picMesh = new THREE.Mesh(picGeo, picMat);
      picMesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      picMesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      picMesh.renderOrder = 450;
      this.showcaseGroup.add(picMesh);
      this.picturePlanes.push(picMesh);
    }
  }

  /**
   * Updates showcase position and calculates camera rotation in sync with snare drum hits.
   */
  public update(globalTime: number, sceneTime: number, _audioKick: number, camera: THREE.PerspectiveCamera): void {
    const startTime = 154.50;
    const endTime = 163.35; // Beat 7: Face 6 was displayed for exactly 1 beat (162.01 - 163.35) and all images are gone!

    // Before start: completely hidden
    if (sceneTime < startTime) {
      if (this.isVisible) {
        this.showcaseGroup.visible = false;
        this.isVisible = false;
      }
      return;
    }

    // After Beat 7: Images are COMPLETELY GONE, only the stars remain!
    if (sceneTime >= endTime + 1.2) {
      if (this.isVisible) {
        this.showcaseGroup.visible = false;
        this.isVisible = false;
      }
      return;
    }

    // 1. Keep the showcase group centered exactly at the camera's translation in space
    this.showcaseGroup.position.copy(camera.position);

    // 2. Determine current beat interval and camera rotation
    const ts = this.snareTimestamps;
    let fromIdx = 0;
    let toIdx = 1;
    let stageProgress = 0.0;

    if (sceneTime <= ts[0]) {
      fromIdx = 0;
      toIdx = 0;
      stageProgress = 0.0;
    } else if (sceneTime >= ts[ts.length - 1]) {
      fromIdx = ts.length - 1;
      toIdx = ts.length - 1;
      stageProgress = 1.0;
    } else {
      // Find current interval
      for (let i = 0; i < ts.length - 1; i++) {
        if (sceneTime >= ts[i] && sceneTime < ts[i + 1]) {
          fromIdx = i;
          toIdx = i + 1;
          const dt = ts[i + 1] - ts[i];
          stageProgress = (sceneTime - ts[i]) / dt;
          break;
        }
      }
    }

    // Camera rotation interpolation:
    // On the snare hit (t = ts[i]), we land on target.
    // Holds on Face i during the first ~52% of the beat interval,
    // then smoothly swivels during the remaining ~48% to land squarely on Face i+1 at the snare hit!
    let rotT = 0.0;
    if (fromIdx === toIdx) {
      rotT = 0.0;
    } else if (fromIdx === 0) {
      // Initial move from empty (0) to Face 1 (1): smooth acceleration to land on Snare 1
      const p = stageProgress;
      rotT = p * p * (3.0 - 2.0 * p);
    } else {
      // Hold phase: first 52% of the beat interval
      // Swivel phase: remaining 48% with cubic ease
      const holdFraction = 0.52;
      if (stageProgress < holdFraction) {
        rotT = 0.0;
      } else {
        const u = (stageProgress - holdFraction) / (1.0 - holdFraction);
        rotT = u * u * (3.0 - 2.0 * u);
      }
    }

    const qFrom = this.targetQuats[fromIdx];
    const qTo = this.targetQuats[toIdx];
    let currentQuat = new THREE.Quaternion().copy(qFrom).slerp(qTo, rotT);

    // After Beat 7 (from 163.35s to 164.65s):
    // Smoothly blend camera back to forward cruise flight in deep space!
    if (sceneTime >= endTime) {
      const blendT = Math.min(1.0, (sceneTime - endTime) / 1.3);
      const easeBlend = blendT * blendT * (3.0 - 2.0 * blendT);
      const qForwardFlight = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
      currentQuat = currentQuat.slerp(qForwardFlight, easeBlend);
    }

    // Apply rotation directly to camera so the stars sweep across viewport!
    camera.quaternion.copy(currentQuat);

    // 3. Global opacity control:
    // - Smooth fade-in over 0.5s starting at 154.5s
    // - Smooth complete fade-out starting at 162.60s so that at Beat 7 (163.35s) all pictures are 0% opacity!
    const fadeIn = Math.min(1.0, (sceneTime - startTime) / 0.5);
    let fadeOut = 1.0;
    if (sceneTime >= 162.60) {
      fadeOut = Math.max(0.0, 1.0 - (sceneTime - 162.60) / (endTime - 162.60));
    }
    const globalAlpha = fadeIn * fadeOut;

    // If completely faded out, hide showcase group
    if (globalAlpha <= 0.001) {
      if (this.isVisible) {
        this.showcaseGroup.visible = false;
        this.isVisible = false;
      }
      return;
    }

    if (!this.isVisible) {
      this.showcaseGroup.visible = true;
      this.isVisible = true;
    }

    // 4. Calculate snare flash pulse right on each snare hit
    let snareFlash = 0.0;
    for (let i = 1; i < ts.length; i++) {
      const diff = sceneTime - ts[i];
      if (diff >= 0 && diff < 0.32) {
        snareFlash = Math.max(snareFlash, Math.exp(-diff * 9.5));
      }
    }

    // 5. Update individual picture visibility and uniforms:
    // Only pictures that the camera is facing or turning toward are visible.
    // This guarantees that no other pictures or edges ever protrude into the scene!
    const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);

    for (let i = 0; i < 6; i++) {
      const mat = this.pictureMats[i];
      const dir = this.faceDirections[i];
      if (mat && dir) {
        // Dot product between camera forward vector and direction to picture
        const dot = camForward.dot(dir);
        // Fade in when turning towards the picture (above ~30° angle)
        const facingAlpha = THREE.MathUtils.smoothstep(dot, 0.45, 0.82);
        
        const finalAlpha = globalAlpha * facingAlpha;
        mat.uniforms.u_opacity.value = finalAlpha;

        // Is this face the active target of the current beat?
        const isCurrent = (toIdx === i + 1 || (fromIdx === i + 1 && rotT < 0.5));
        mat.uniforms.u_flash.value = isCurrent ? snareFlash : (snareFlash * 0.2);

        // Hide mesh if completely transparent to save GPU rendering
        if (this.picturePlanes[i]) {
          this.picturePlanes[i].visible = (finalAlpha > 0.005);
        }
      }
    }
  }

  public reset(): void {
    this.showcaseGroup.visible = false;
    this.isVisible = false;
  }

  public dispose(): void {
    this.showcaseGroup.clear();
    this.scene.remove(this.showcaseGroup);
    this.geometries.forEach(g => g.dispose());
    this.materials.forEach(m => m.dispose());
    this.textures.forEach(t => t.dispose());
    this.geometries = [];
    this.materials = [];
    this.textures = [];
  }
}
