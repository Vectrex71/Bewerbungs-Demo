import * as THREE from 'three';

/**
 * SciFiTunnel - Authentic, High-Detail 3D Sci-Fi / Industrial Corridor
 * With Crystal-Clear Panoramic Space Windows & High-Intensity Outer Cosmic Starfield!
 * 
 * - The left and right walls ("das was schwarz links und rechts am Tunnel ist")
 *   are large panoramic space-glass observation windows!
 * - 1,000 3D Warp Stars continuously stream past OUTSIDE the windows at high warp speed.
 * - Each star has a glowing streak (LineSegments) + a radiant bloom point (Points) with GLOW.
 * - frustumCulled = false and fog = false ensure the stars are 100% visible, never culled or dimmed!
 * - renderOrder: Stars render FIRST (order 10), then the transparent window glass renders ON TOP (order 500),
 *   guaranteeing crystal-clear visibility through the glass!
 * - Real-time soft shadow mapping: overhead lights + rotating black cube with white edges.
 */
export class SciFiTunnel {
  private scene: THREE.Scene;
  private tunnelGroup: THREE.Group;
  private cosmicGroup: THREE.Group;
  private cubesGroup: THREE.Group;
  private lightsGroup: THREE.Group;

  // Tunnel configuration (32 segments = ~186 meters of truly endless corridor!)
  private readonly numSegments = 32;
  private readonly segmentLength = 5.8; // Total depth = ~185.6 units
  private segmentGroups: THREE.Group[] = [];
  private spotLights: THREE.SpotLight[] = [];

  // Outer Cosmic Starfield (1,000 long, fast, glowing warp streaks + glow points!)
  private outerStarsMesh: THREE.LineSegments | null = null;
  private outerStarsGeo: THREE.BufferGeometry | null = null;
  private outerStarPointsMesh: THREE.Points | null = null;
  private outerStarPointsGeo: THREE.BufferGeometry | null = null;
  private outerStarPointsMat: THREE.ShaderMaterial | null = null;
  private starLineMat: THREE.LineBasicMaterial | null = null;

  private readonly outerStarCount = 1800;
  private outerStarPositions: Float32Array = new Float32Array(0);
  private outerStarColors: Float32Array = new Float32Array(0);
  private outerStarHeadPositions: Float32Array = new Float32Array(0);
  private outerStarHeadColors: Float32Array = new Float32Array(0);
  private outerStarScales: Float32Array = new Float32Array(0);
  private outerStarBaseCoords: Float32Array = new Float32Array(0);
  private outerStarInitialX: Float32Array = new Float32Array(0);
  private outerStarInitialY: Float32Array = new Float32Array(0);
  private outerStarInitialZ: Float32Array = new Float32Array(0);
  private outerStarSpeeds: Float32Array = new Float32Array(0);
  private lastUpdateTime = 0;

  // Cosmic Space Background Sky Dome (Soft Aurora & Deep Starry Space)
  private cosmicSkyMesh: THREE.Mesh | null = null;
  private cosmicSkyMat: THREE.ShaderMaterial | null = null;

  // 3D Sci-Fi Hero Objects: Solid Glowing Red Cube + Orbiting Blue & Green Energy Light Orbs
  private heroCubeGroup: THREE.Group | null = null;
  private heroCubeMesh: THREE.Mesh | null = null;
  private heroCubeMat: THREE.ShaderMaterial | null = null;
  private cubePointLight: THREE.PointLight | null = null;

  // Orbiting Energy Light Orbs (Blue & Green)
  private blueSphereMesh: THREE.Mesh | null = null;
  private blueSphereMat: THREE.ShaderMaterial | null = null;
  private blueCoronaMesh: THREE.Mesh | null = null;
  private blueCoronaMat: THREE.ShaderMaterial | null = null;
  private bluePointLight: THREE.PointLight | null = null;

  private greenSphereMesh: THREE.Mesh | null = null;
  private greenSphereMat: THREE.ShaderMaterial | null = null;
  private greenCoronaMesh: THREE.Mesh | null = null;
  private greenCoronaMat: THREE.ShaderMaterial | null = null;
  private greenPointLight: THREE.PointLight | null = null;

  // Orbiting Reflective Gold / Yellow Energy Orb (Neuer dritter Orb mit spiegelnder Oberfläche!)
  private yellowSphereMesh: THREE.Mesh | null = null;
  private yellowSphereMat: THREE.ShaderMaterial | null = null;
  private yellowCoronaMesh: THREE.Mesh | null = null;
  private yellowCoronaMat: THREE.ShaderMaterial | null = null;
  private yellowPointLight: THREE.PointLight | null = null;
  private windowMat: THREE.ShaderMaterial | null = null;

  // 3D Tunnel Greetings Sequence ("GREETINGS TO CHAINSAW, CHEFKOCH, COMPILER, ROBOCOP, UNLOCK, THANK YOU FOR ALL")
  private greetingsGroup: THREE.Group | null = null;
  private greetingCards: THREE.Mesh[] = [];
  private greetingCardMats: THREE.ShaderMaterial[] = [];
  private greetingCardTextures: THREE.CanvasTexture[] = [];
  private greetingCardTexturesDE: THREE.CanvasTexture[] = [];
  private greetingCardTexturesEN: THREE.CanvasTexture[] = [];
  private greetingsLight: THREE.PointLight | null = null;

  // Tunnel Exit Portal & Open Space Transition
  private exitPortalGroup: THREE.Group | null = null;
  private exitFlashMesh: THREE.Mesh | null = null;
  private exitFlashMat: THREE.ShaderMaterial | null = null;
  private exitZ: number = -116.0;

  // Textures and Materials
  private textures: THREE.Texture[] = [];
  private materials: THREE.Material[] = [];
  private geometries: THREE.BufferGeometry[] = [];

  private isVisible = false;
  private cameraZ = 0;
  private tunnelFog: THREE.Fog = new THREE.Fog(0x010308, 90.0, 180.0);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.tunnelGroup = new THREE.Group();
    this.cosmicGroup = new THREE.Group();
    this.cubesGroup = new THREE.Group();
    this.lightsGroup = new THREE.Group();

    this.tunnelGroup.name = "SciFiTunnel_Group";
    this.tunnelGroup.visible = false;
    this.scene.add(this.tunnelGroup);
    this.tunnelGroup.add(this.lightsGroup);
    this.tunnelGroup.add(this.cubesGroup);

    this.cosmicGroup.name = "SciFiTunnel_CosmicGroup";
    this.cosmicGroup.visible = false;
    this.scene.add(this.cosmicGroup);
  }

  public async init(): Promise<void> {
    // 1. High-Detail PBR Procedural Textures
    const floorTexture = this.createFloorTexture();
    const floorBumpMap = this.createFloorBumpMap();
    const floorRoughnessMap = this.createFloorRoughnessMap();

    const grateTexture = this.createGrateTexture();
    const grateBumpMap = this.createGrateBumpMap();

    // Large Panoramic Space Glass Windows for the Left and Right Walls
    const sideWindowTexture = this.createSideWindowTexture();
    const glassViewportTexture = this.createGlassViewportTexture();

    const ceilingTexture = this.createCeilingTexture();
    const ceilingLightTexture = this.createCeilingLightTexture();
    const archTexture = this.createArchTexture();

    // 2. Realistic PBR Materials with Shadow Support
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTexture,
      bumpMap: floorBumpMap,
      bumpScale: 0.055,
      roughnessMap: floorRoughnessMap,
      roughness: 0.35,
      metalness: 0.45,
    });
    this.materials.push(floorMat);

    const grateMat = new THREE.MeshStandardMaterial({
      map: grateTexture,
      bumpMap: grateBumpMap,
      bumpScale: 0.08,
      roughness: 0.50,
      metalness: 0.85,
    });
    this.materials.push(grateMat);

    // Left and Right Wall Panoramic Observation Windows with Real Reflections of Cube, Orbs, and Greetings!
    this.windowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        u_texture: { value: sideWindowTexture },
        u_time: { value: 0 },
        u_audioKick: { value: 0 },
        u_pulse: { value: 0 },
        u_cubePos: { value: new THREE.Vector3(0, 0, -999) },
        u_cubeIntensity: { value: 0 },
        u_blueOrbPos: { value: new THREE.Vector3(0, 0, -999) },
        u_blueOrbIntensity: { value: 0 },
        u_greenOrbPos: { value: new THREE.Vector3(0, 0, -999) },
        u_greenOrbIntensity: { value: 0 },
        u_yellowOrbPos: { value: new THREE.Vector3(0, 0, -999) },
        u_yellowOrbIntensity: { value: 0 },
        u_greetingsPos: { value: new THREE.Vector3(0, -0.15, -999) },
        u_greetingsAlpha: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D u_texture;
        uniform float u_time;
        uniform float u_audioKick;
        uniform float u_pulse;
        uniform vec3 u_cubePos;
        uniform float u_cubeIntensity;
        uniform vec3 u_blueOrbPos;
        uniform float u_blueOrbIntensity;
        uniform vec3 u_greenOrbPos;
        uniform float u_greenOrbIntensity;
        uniform vec3 u_yellowOrbPos;
        uniform float u_yellowOrbIntensity;
        uniform vec3 u_greetingsPos;
        uniform float u_greetingsAlpha;

        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;

        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewDir);
          float ndv = clamp(dot(n, v), 0.0, 1.0);
          vec4 tex = texture2D(u_texture, vUv);

          // ECHTE GLAS-REFLEXION AN DEN SEITENSCHEIBEN:
          vec3 r = reflect(-v, n);
          float fresnel = 0.22 + 0.78 * pow(1.0 - ndv, 3.2);

          // 1. SPIEGELUNG DES ROTEN CUBES IN DER SCHEIBE:
          vec3 toCube = u_cubePos - vWorldPos;
          float distCube = length(toCube);
          float cubeDot = max(0.0, dot(r, toCube / max(0.001, distCube)));
          float cubeGlint = pow(cubeDot, 28.0) * (1.0 / (1.0 + distCube * 0.22)) * u_cubeIntensity;
          vec3 cubeRefl = vec3(1.0, 0.08, 0.18) * cubeGlint * 4.5;

          // 2. SPIEGELUNG DES BLAUEN LICHT-ORBS:
          vec3 toBlue = u_blueOrbPos - vWorldPos;
          float distBlue = length(toBlue);
          float blueDot = max(0.0, dot(r, toBlue / max(0.001, distBlue)));
          float blueGlint = pow(blueDot, 22.0) * (1.0 / (1.0 + distBlue * 0.30)) * u_blueOrbIntensity;
          vec3 blueRefl = vec3(0.08, 0.88, 1.0) * blueGlint * 4.2;

          // 3. SPIEGELUNG DES GRÜNEN LICHT-ORBS:
          vec3 toGreen = u_greenOrbPos - vWorldPos;
          float distGreen = length(toGreen);
          float greenDot = max(0.0, dot(r, toGreen / max(0.001, distGreen)));
          float greenGlint = pow(greenDot, 22.0) * (1.0 / (1.0 + distGreen * 0.30)) * u_greenOrbIntensity;
          vec3 greenRefl = vec3(0.18, 1.0, 0.40) * greenGlint * 4.2;

          // 4. SPIEGELUNG DES GELBEN LICHT-ORBS:
          vec3 toYellow = u_yellowOrbPos - vWorldPos;
          float distYellow = length(toYellow);
          float yellowDot = max(0.0, dot(r, toYellow / max(0.001, distYellow)));
          float yellowGlint = pow(yellowDot, 22.0) * (1.0 / (1.0 + distYellow * 0.30)) * u_yellowOrbIntensity;
          vec3 yellowRefl = vec3(1.0, 0.88, 0.15) * yellowGlint * 4.2;

          // 5. SPIEGELUNG DER GRÜSSE (Hologramme im Tunnel spiegeln sich in den Scheiben):
          vec3 toGreet = u_greetingsPos - vWorldPos;
          float distGreet = length(toGreet);
          float greetDot = max(0.0, dot(r, toGreet / max(0.001, distGreet)));
          float greetGlint = pow(greetDot, 16.0) * (1.0 / (1.0 + distGreet * 0.25)) * u_greetingsAlpha;
          vec3 greetRefl = vec3(0.05, 0.95, 1.0) * greetGlint * 3.8;

          // Zusammenführen aller Spiegelungen auf der Scheibe:
          vec3 glassReflections = cubeRefl + blueRefl + greenRefl + yellowRefl + greetRefl;
          vec3 baseGlass = tex.rgb * 0.75 + vec3(0.015, 0.05, 0.10) * (0.8 + u_pulse * 0.2);
          vec3 finalColor = baseGlass + glassReflections * fresnel;

          // Transparenz: Mitte der Scheibe lässt Außensterne durch, Spiegelungen & Leuchtstreifen strahlen hell:
          float alpha = mix(0.35, 0.95, tex.a) + clamp(length(glassReflections) * 0.5, 0.0, 0.6);
          gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.98));
        }
      `,
    });
    this.materials.push(this.windowMat);
    const windowMat = this.windowMat;

    const lowerBevelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x1a1c22),
      roughness: 0.32,
      metalness: 0.72,
      side: THREE.DoubleSide,
    });
    this.materials.push(lowerBevelMat);

    // Panoramic Space Glass Viewports for Upper Bevels
    const glassMat = new THREE.MeshStandardMaterial({
      map: glassViewportTexture,
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.materials.push(glassMat);

    const ceilingMat = new THREE.MeshStandardMaterial({
      map: ceilingTexture,
      roughness: 0.52,
      metalness: 0.48,
    });
    this.materials.push(ceilingMat);

    const ceilingLightMat = new THREE.MeshStandardMaterial({
      map: ceilingLightTexture,
      emissiveMap: ceilingLightTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 2.1,
      roughness: 0.18,
      metalness: 0.12,
    });
    this.materials.push(ceilingLightMat);

    const archMat = new THREE.MeshStandardMaterial({
      map: archTexture,
      roughness: 0.28,
      metalness: 0.88,
    });
    this.materials.push(archMat);

    // 3. Build Modular Tunnel Segments
    for (let s = 0; s < this.numSegments; s++) {
      const segGroup = new THREE.Group();
      const zOffset = -s * this.segmentLength;
      segGroup.position.z = zOffset;

      this.buildSegmentGeometry(
        segGroup,
        floorMat,
        grateMat,
        windowMat,     // Left & Right walls are Panoramic Observation Windows!
        lowerBevelMat,
        glassMat,      // Upper Bevels are transparent glass skylights!
        ceilingMat,
        ceilingLightMat,
        archMat
      );

      this.tunnelGroup.add(segGroup);
      this.segmentGroups.push(segGroup);
    }

    // 2 High-Efficiency Overhead SpotLights (Forward corridor + Local ambient)
    // Avoids 9 per-segment spotlights to prevent shader re-compilation and guarantee 60fps!
    const spotFront = new THREE.SpotLight(0xfff6e6, 26.0);
    spotFront.position.set(0, 1.48, 0);
    spotFront.target.position.set(0, -1.45, -16.0);
    spotFront.angle = Math.PI / 2.5;
    spotFront.penumbra = 0.5;
    spotFront.distance = 40.0;
    spotFront.decay = 1.2;
    spotFront.castShadow = false;
    this.tunnelGroup.add(spotFront);
    this.tunnelGroup.add(spotFront.target);
    this.spotLights.push(spotFront);

    const spotNear = new THREE.SpotLight(0xffeedd, 22.0);
    spotNear.position.set(0, 1.48, 6.0);
    spotNear.target.position.set(0, -1.45, -4.0);
    spotNear.angle = Math.PI / 2.2;
    spotNear.penumbra = 0.6;
    spotNear.distance = 28.0;
    spotNear.decay = 1.2;
    spotNear.castShadow = false;
    this.tunnelGroup.add(spotNear);
    this.tunnelGroup.add(spotNear.target);
    this.spotLights.push(spotNear);

    // Atmospheric corridor fill light
    const ambientLight = new THREE.AmbientLight(0x141a26, 0.50);
    this.lightsGroup.add(ambientLight);

    // 4. Build Cosmic Space Sky Dome (Soft Aurora & Deep Starry Space)
    this.buildCosmicSkyDome();

    // 5. Build Outer Cosmic Starfield (1,000 long, fast, glowing warp streaks!)
    this.buildOuterStarfield();

    // 6. Sleek Black Cube with Crisp White Edges
    this.buildBlackWhiteCube();

    // 7. 3D Tunnel Greetings Scroller ("GREETINGS TO CHAINSAW, CHEFKOCH, COMPILER, ROBOCOP, UNLOCK, THANK YOU FOR ALL")
    this.buildGreetingsScroller();

    // 8. Illuminated Sci-Fi Exit Portal Gate into Open Cosmic Space
    this.buildExitPortal();
  }

  /**
   * Builds the 3D tunnel segment with transparent panoramic windows on the left and right sides!
   */
  private buildSegmentGeometry(
    parent: THREE.Group,
    floorMat: THREE.Material,
    grateMat: THREE.Material,
    windowMat: THREE.Material,
    lowerBevelMat: THREE.Material,
    upperGlassMat: THREE.Material,
    ceilingMat: THREE.Material,
    ceilingLightMat: THREE.Material,
    archMat: THREE.Material
  ): void {
    const len = this.segmentLength;
    const halfLen = len * 0.5;

    const floorY = -1.45;
    const centerFloorW = 2.4;
    const grateW = 0.55;

    // A. Center Floor Plate (Diamond-tread steel walkway with hazard caution stripes)
    const centerFloorGeo = new THREE.PlaneGeometry(centerFloorW, len);
    centerFloorGeo.rotateX(-Math.PI / 2);
    const centerFloor = new THREE.Mesh(centerFloorGeo, floorMat);
    centerFloor.position.set(0, floorY, 0);
    centerFloor.receiveShadow = true;
    parent.add(centerFloor);
    this.geometries.push(centerFloorGeo);

    // B. Left & Right Floor Grating Strips
    const leftGrateGeo = new THREE.PlaneGeometry(grateW, len);
    leftGrateGeo.rotateX(-Math.PI / 2);
    const leftGrate = new THREE.Mesh(leftGrateGeo, grateMat);
    leftGrate.position.set(-(centerFloorW * 0.5 + grateW * 0.5), floorY, 0);
    leftGrate.receiveShadow = true;
    parent.add(leftGrate);
    this.geometries.push(leftGrateGeo);

    const rightGrateGeo = new THREE.PlaneGeometry(grateW, len);
    rightGrateGeo.rotateX(-Math.PI / 2);
    const rightGrate = new THREE.Mesh(rightGrateGeo, grateMat);
    rightGrate.position.set(centerFloorW * 0.5 + grateW * 0.5, floorY, 0);
    rightGrate.receiveShadow = true;
    parent.add(rightGrate);
    this.geometries.push(rightGrateGeo);

    // C. Lower 45-degree Bevel Walls (angles upward and outward)
    // Connects (-1.75, -1.45) to (-2.45, -0.75) on left, (+1.75, -1.45) to (+2.45, -0.75) on right
    const bevelHypot = Math.hypot(0.70, 0.70); // ~0.9899
    const lowerBevelGeo = new THREE.PlaneGeometry(bevelHypot, len);
    lowerBevelGeo.rotateX(-Math.PI / 2); // Length len is strictly along Z axis!
    this.geometries.push(lowerBevelGeo);

    const lowerBevelLeft = new THREE.Mesh(lowerBevelGeo, lowerBevelMat);
    lowerBevelLeft.position.set(-2.10, -1.10, 0);
    lowerBevelLeft.rotation.set(0, 0, -Math.PI / 4);
    lowerBevelLeft.receiveShadow = true;
    parent.add(lowerBevelLeft);

    const lowerBevelRight = new THREE.Mesh(lowerBevelGeo, lowerBevelMat);
    lowerBevelRight.position.set(2.10, -1.10, 0);
    lowerBevelRight.rotation.set(0, 0, Math.PI / 4);
    lowerBevelRight.receiveShadow = true;
    parent.add(lowerBevelRight);

    // D. Vertical Side Walls (LARGE PANORAMIC OBSERVATION WINDOWS TO SPACE!)
    // RenderOrder 500 ensures transparent glass renders after the outer stars (order 10)
    const wallH = 1.5;
    const wallGeo = new THREE.PlaneGeometry(len, wallH);
    this.geometries.push(wallGeo);

    const leftWall = new THREE.Mesh(wallGeo, windowMat);
    leftWall.position.set(-2.45, 0.0, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = false;
    leftWall.renderOrder = 500;
    parent.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, windowMat);
    rightWall.position.set(2.45, 0.0, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = false;
    rightWall.renderOrder = 500;
    parent.add(rightWall);

    // E. Upper 45-degree Bevel Walls (matching lower bevels: sleek solid dark titanium hull!)
    // Connects (-2.45, +0.75) to (-1.50, +1.70) on left, (+2.45, +0.75) to (+1.50, +1.70) on right
    const upperBevelHypot = Math.hypot(0.95, 0.95); // ~1.3435
    const upperBevelGeo = new THREE.PlaneGeometry(upperBevelHypot, len);
    upperBevelGeo.rotateX(-Math.PI / 2); // Length len is strictly along Z axis!
    this.geometries.push(upperBevelGeo);

    const upperBevelLeft = new THREE.Mesh(upperBevelGeo, lowerBevelMat);
    upperBevelLeft.position.set(-1.975, 1.225, 0);
    upperBevelLeft.rotation.set(0, 0, -3 * Math.PI / 4);
    upperBevelLeft.receiveShadow = true;
    parent.add(upperBevelLeft);

    const upperBevelRight = new THREE.Mesh(upperBevelGeo, lowerBevelMat);
    upperBevelRight.position.set(1.975, 1.225, 0);
    upperBevelRight.rotation.set(0, 0, 3 * Math.PI / 4);
    upperBevelRight.receiveShadow = true;
    parent.add(upperBevelRight);

    // F. Ceiling Panel (Width = 3.0, Y = +1.70)
    const ceilingW = 3.0;
    const ceilingGeo = new THREE.PlaneGeometry(ceilingW, len);
    ceilingGeo.rotateX(Math.PI / 2);
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.position.set(0, 1.70, 0);
    ceiling.receiveShadow = true;
    parent.add(ceiling);
    this.geometries.push(ceilingGeo);

    // G. Overhead Recessed Light Panel (centered in each segment)
    const lightW = 1.35;
    const lightL = 1.65;
    const lightGeo = new THREE.PlaneGeometry(lightW, lightL);
    lightGeo.rotateX(Math.PI / 2);
    const ceilingLight = new THREE.Mesh(lightGeo, ceilingLightMat);
    ceilingLight.position.set(0, 1.685, 0);
    parent.add(ceilingLight);
    this.geometries.push(lightGeo);

    // H. Heavy Bulkhead Arch / Portal Ring (Schott-Portal)
    const arch = this.createBulkheadArch(archMat);
    arch.position.set(0, 0, halfLen);
    arch.castShadow = true;
    arch.receiveShadow = true;
    parent.add(arch);
  }

  /**
   * Creates the iconic 3D octagonal sci-fi bulkhead portal arch (Schott-Portal).
   * Contoured exactly to the tunnel cross-section so it reinforces the corridor
   * structure with heavy titanium framing, while outer vertices remain flush at X = +/- 2.45.
   */
  private createBulkheadArch(material: THREE.Material): THREE.Group {
    const archGroup = new THREE.Group();
    const archThick = 0.35;

    // Outer contour hugs corridor perimeter exactly (at the window line X = +/- 2.45):
    const shape = new THREE.Shape();
    shape.moveTo(-1.75, -1.45); // Floor bottom left
    shape.lineTo(1.75, -1.45);  // Floor bottom right
    shape.lineTo(2.45, -0.75);  // Lower right bevel (meets window)
    shape.lineTo(2.45, 0.75);   // Right window outer edge (flush with window glass!)
    shape.lineTo(1.50, 1.70);   // Upper right bevel (meets ceiling)
    shape.lineTo(-1.50, 1.70);  // Ceiling top
    shape.lineTo(-2.45, 0.75);  // Upper left bevel (meets window)
    shape.lineTo(-2.45, -0.75); // Left window outer edge (flush with window glass!)
    shape.closePath();

    // Inner opening creates a heavy, high-tech, beveled structural arch rib:
    const hole = new THREE.Path();
    hole.moveTo(-1.63, -1.33);
    hole.lineTo(1.63, -1.33);
    hole.lineTo(2.33, -0.65);
    hole.lineTo(2.33, 0.65);
    hole.lineTo(1.38, 1.58);
    hole.lineTo(-1.38, 1.58);
    hole.lineTo(-2.33, 0.65);
    hole.lineTo(-2.33, -0.65);
    hole.closePath();
    shape.holes.push(hole);

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: archThick,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    };

    const archGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    archGeo.translate(0, 0, -archThick * 0.5);
    this.geometries.push(archGeo);

    const archMesh = new THREE.Mesh(archGeo, material);
    archMesh.castShadow = true;
    archMesh.receiveShadow = true;
    archGroup.add(archMesh);

    return archGroup;
  }

  /**
   * Builds the Celestial Cosmic Background Sphere:
   * Soft glowing emerald/cyan aurora on the left, soft magenta nebula on the right,
   * sparkling celestial stardust, and deep cosmic space midnight blue!
   * Calibrated with gentle brightness so it NEVER blows out to white and is NEVER pitch black.
   */
  private buildCosmicSkyDome(): void {
    const skyGeo = new THREE.SphereGeometry(90, 32, 24);
    this.geometries.push(skyGeo);

    this.cosmicSkyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: true,
      depthFunc: THREE.LessEqualDepth,
      transparent: false,
      fog: false,
      uniforms: {
        u_time: { value: 0 },
        u_audioPulse: { value: 0 },
        u_skyFade: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = position;
          vec4 pos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = pos.xyww; // Far clipping plane (depth = 1.0) so corridor geometry ALWAYS renders in front
        }
      `,
      fragmentShader: `
        varying vec3 vWorldDir;
        uniform float u_time;
        uniform float u_audioPulse;
        uniform float u_skyFade;

        void main() {
          vec3 dir = normalize(vWorldDir);

          // 1. TIEFER KOSMISCHER NACHTHIMMEL (Galaktisches Mitternachtsblau):
          vec3 zenithCol = vec3(0.005, 0.012, 0.035);
          vec3 midSkyCol = vec3(0.010, 0.024, 0.065);
          vec3 botSkyCol = vec3(0.016, 0.038, 0.095);
          float elev = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 sky = mix(botSkyCol, midSkyCol, smoothstep(0.0, 0.45, elev));
          sky = mix(sky, zenithCol, smoothstep(0.40, 0.95, elev));

          // 2. WEICHE, SEIDIGE KOSMISCHE NEBULA-WOLKEN (100% organisch, absolut KEINE Block-Quadrate!):
          // Sanfte Schwingungen im fernen All
          float n1 = sin(dir.x * 2.2 + dir.z * 1.4 + u_time * 0.15) * cos(dir.y * 2.0 - u_time * 0.12);
          float n2 = sin(dir.z * 2.5 - dir.x * 1.8 - u_time * 0.18) * cos(dir.y * 1.8 + u_time * 0.14);
          float nebula1 = clamp(n1 * 0.5 + 0.5, 0.0, 1.0);
          nebula1 = pow(nebula1, 2.2);

          float nebula2 = clamp(n2 * 0.5 + 0.5, 0.0, 1.0);
          nebula2 = pow(nebula2, 2.5);

          // Zarte, elegante Farben: Cyan-Smaragd & tiefes Magenta-Violett
          vec3 cyanGlow = vec3(0.04, 0.65, 0.85);
          vec3 emeraldGlow = vec3(0.08, 0.70, 0.40);
          vec3 magentaGlow = vec3(0.65, 0.10, 0.45);
          vec3 violetGlow = vec3(0.35, 0.08, 0.60);

          vec3 color1 = mix(emeraldGlow, cyanGlow, 0.5 + 0.5 * sin(dir.x * 1.8 + u_time * 0.1));
          vec3 color2 = mix(violetGlow, magentaGlow, 0.5 + 0.5 * cos(dir.z * 1.5 - u_time * 0.1));

          sky += color1 * nebula1 * 0.32;
          sky += color2 * nebula2 * 0.28;

          // 3. ELEGANTE, ZARTE POLARLICHT-BÄNDER (weich fließend am Horizont):
          float wave = sin(dir.x * 2.5 + dir.z * 1.8 + u_time * 0.25) * 0.35;
          float ribbon = exp(-pow(abs(dir.y - wave - 0.05), 2.0) * 14.0);
          sky += cyanGlow * ribbon * 0.30;

          // Audio-Pulsieren
          sky *= (1.0 + u_audioPulse * 0.15);

          // Synchrones Ausfaden ins absolute Schwarz
          sky *= u_skyFade;

          gl_FragColor = vec4(sky, 1.0);
        }
      `
    });
    this.materials.push(this.cosmicSkyMat);

    this.cosmicSkyMesh = new THREE.Mesh(skyGeo, this.cosmicSkyMat);
    this.cosmicSkyMesh.renderOrder = -999;
    this.cosmicSkyMesh.frustumCulled = false;
    this.cosmicSkyMesh.visible = false;
    this.cosmicGroup.add(this.cosmicSkyMesh);
  }

  /**
   * Builds the Outer Cosmic Starfield:
   * 1,000 3D Warp Streaks flying past directly outside the left, right, and top windows!
   * Combines glowing line streaks + luminous star point sprites!
   * frustumCulled = false and fog = false ensure 100% reliable visibility!
   */
  private buildOuterStarfield(): void {
    const count = this.outerStarCount;
    this.outerStarPositions = new Float32Array(count * 6);
    this.outerStarColors = new Float32Array(count * 6);
    this.outerStarHeadPositions = new Float32Array(count * 3);
    this.outerStarHeadColors = new Float32Array(count * 3);
    this.outerStarBaseCoords = new Float32Array(count * 3);
    this.outerStarInitialX = new Float32Array(count);
    this.outerStarInitialY = new Float32Array(count);
    this.outerStarInitialZ = new Float32Array(count);
    this.outerStarSpeeds = new Float32Array(count);
    this.outerStarScales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      const z = 15.0 - Math.random() * 195.0;
      this.outerStarInitialZ[i] = z;

      // Varied star size distribution matching classic demoscene starfields:
      // 65% delicate sparkling stardust (scale 0.45 to 0.85)
      // 25% vibrant medium stars (scale 0.90 to 1.50)
      // 10% brilliant hero pulsar stars (scale 1.80 to 2.80)
      const rScale = Math.random();
      if (rScale < 0.65) {
        this.outerStarScales[i] = 0.45 + Math.random() * 0.40;
      } else if (rScale < 0.90) {
        this.outerStarScales[i] = 0.90 + Math.random() * 0.60;
      } else {
        this.outerStarScales[i] = 1.80 + Math.random() * 1.0;
      }

      // Vollständige, dichte 360°-Verteilung im gesamten Raum (oben, UNTEN, links, rechts):
      // Keine Lücke mehr im unteren Bildschirmbereich!
      // Garantiert strikt AUSSERHALB des Tunnel-Körpers (r >= 2.95m), damit NIEMALS Sterne im Tunnelinneren sind!
      const angle = Math.random() * Math.PI * 2.0;
      const dist = Math.pow(Math.random(), 1.15);
      const radius = 2.95 + dist * 22.0;
      x = Math.cos(angle) * radius * 1.35; // 16:9 Breitbild-Spreizung
      y = Math.sin(angle) * radius;        // Volle Abdeckung nach oben und unten (von -24 bis +24!)

      this.outerStarInitialX[i] = x;
      this.outerStarInitialY[i] = y;

      this.outerStarBaseCoords[i * 3 + 0] = x;
      this.outerStarBaseCoords[i * 3 + 1] = y;
      this.outerStarBaseCoords[i * 3 + 2] = z;
      this.outerStarSpeeds[i] = 0.90 + Math.random() * 0.65;

      // Initial star line segment positions (NOT at 0, 0, 0!)
      this.outerStarPositions[i * 6 + 0] = x;
      this.outerStarPositions[i * 6 + 1] = y;
      this.outerStarPositions[i * 6 + 2] = z;
      this.outerStarPositions[i * 6 + 3] = x;
      this.outerStarPositions[i * 6 + 4] = y;
      this.outerStarPositions[i * 6 + 5] = z - 4.5;

      // Initial star head point position (NOT at 0, 0, 0!)
      this.outerStarHeadPositions[i * 3 + 0] = x;
      this.outerStarHeadPositions[i * 3 + 1] = y;
      this.outerStarHeadPositions[i * 3 + 2] = z;

      // Line Streak Colors:
      // Head: Brilliant incandescent diamond white
      this.outerStarColors[i * 6 + 0] = 1.0;
      this.outerStarColors[i * 6 + 1] = 1.0;
      this.outerStarColors[i * 6 + 2] = 1.0;

      // Tail: Electric neon cyan / azure glow
      this.outerStarColors[i * 6 + 3] = 0.05;
      this.outerStarColors[i * 6 + 4] = 0.85;
      this.outerStarColors[i * 6 + 5] = 1.0;

      // Star Head Point Color: Pure Glowing White/Cyan
      this.outerStarHeadColors[i * 3 + 0] = 1.0;
      this.outerStarHeadColors[i * 3 + 1] = 1.0;
      this.outerStarHeadColors[i * 3 + 2] = 1.0;
    }

    // 1. Line Streaks Mesh
    this.outerStarsGeo = new THREE.BufferGeometry();
    this.outerStarsGeo.setAttribute('position', new THREE.BufferAttribute(this.outerStarPositions, 3));
    this.outerStarsGeo.setAttribute('color', new THREE.BufferAttribute(this.outerStarColors, 3));

    const starLineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false, // Immune to depth fog: always shines with 100% brilliance!
    });
    this.materials.push(starLineMat);
    this.starLineMat = starLineMat;

    this.outerStarsMesh = new THREE.LineSegments(this.outerStarsGeo, starLineMat);
    this.outerStarsMesh.frustumCulled = false; // NEVER culls: dynamically follows camera!
    this.outerStarsMesh.renderOrder = 10;      // Renders BEFORE the transparent glass
    this.outerStarsMesh.visible = false;       // Strictly hidden until tunnel is active!
    this.cosmicGroup.add(this.outerStarsMesh); // Attached to cosmicGroup in true world space!

    // 2. Star Head Glowing Point Sprites (Dynamic multi-size sparkling stars!)
    this.outerStarPointsGeo = new THREE.BufferGeometry();
    this.outerStarPointsGeo.setAttribute('position', new THREE.BufferAttribute(this.outerStarHeadPositions, 3));
    this.outerStarPointsGeo.setAttribute('a_scale', new THREE.BufferAttribute(this.outerStarScales, 1));

    this.outerStarPointsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_time: { value: 0 },
        u_pointSize: { value: 1.25 },
        u_fade: { value: 1.0 },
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
        uniform float u_time;
        uniform float u_fade;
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

          // Dynamic cosmic twinkling and pulsar sparkles (distinct per star position!)
          float seed = sin(vWorldPos.x * 12.7 + vWorldPos.y * 8.3 + vWorldPos.z * 15.1);
          float twinkle = sin(u_time * 4.2 + seed * 6.28) * 0.42 + 0.58;
          float flare = pow(max(0.0, sin(u_time * 2.6 + seed * 9.4)), 6.0) * 0.85;

          vec3 coreCol = vec3(1.0, 1.0, 1.0);
          vec3 neonCyan = vec3(0.20, 0.82, 1.0);
          vec3 col = (coreCol * core * (1.8 + flare) + neonCyan * halo * twinkle) * u_fade;

          float a = (core + halo * 0.9) * (0.80 + twinkle * 0.20 + flare * 0.40) * u_fade;
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }
      `
    });
    this.materials.push(this.outerStarPointsMat);

    this.outerStarPointsMesh = new THREE.Points(this.outerStarPointsGeo, this.outerStarPointsMat);
    this.outerStarPointsMesh.frustumCulled = false;
    this.outerStarPointsMesh.renderOrder = 15;
    this.outerStarPointsMesh.visible = false;       // Strictly hidden until tunnel is active!
    this.cosmicGroup.add(this.outerStarPointsMesh); // Attached to cosmicGroup in true world space!
  }

  /**
   * Instantly re-distributes stars around the camera in true world space.
   * Guarantees 100% reliable visibility outside windows on initial entrance, loops, and seeks!
   */
  public recenterStars(camZ: number): void {
    if (!this.outerStarsGeo || this.outerStarInitialZ.length === 0) return;
    const posArray = this.outerStarsGeo.attributes.position.array as Float32Array;
    const headArray = this.outerStarPointsGeo ? (this.outerStarPointsGeo.attributes.position.array as Float32Array) : null;
    const streakLen = 5.5;

    for (let i = 0; i < this.outerStarCount; i++) {
      const sx = this.outerStarInitialX[i];
      const sy = this.outerStarInitialY[i];
      const sz = camZ + 15.0 - Math.random() * 195.0;
      this.outerStarBaseCoords[i * 3 + 0] = sx;
      this.outerStarBaseCoords[i * 3 + 1] = sy;
      this.outerStarBaseCoords[i * 3 + 2] = sz;

      posArray[i * 6 + 0] = sx;
      posArray[i * 6 + 1] = sy;
      posArray[i * 6 + 2] = sz;
      posArray[i * 6 + 3] = sx;
      posArray[i * 6 + 4] = sy;
      posArray[i * 6 + 5] = sz - streakLen;

      if (headArray) {
        headArray[i * 3 + 0] = sx;
        headArray[i * 3 + 1] = sy;
        headArray[i * 3 + 2] = sz;
      }
    }
    this.outerStarsGeo.attributes.position.needsUpdate = true;
    if (this.outerStarPointsGeo) {
      this.outerStarPointsGeo.attributes.position.needsUpdate = true;
    }
  }

  /**
   * Creates a smooth radial glow texture for the star head points
   */
  private createStarGlowPointTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.20, '#ffffff');
    grad.addColorStop(0.45, '#c0f6ff');
    grad.addColorStop(0.75, 'rgba(0, 200, 255, 0.60)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Builds the Solid Glowing Red Sci-Fi Hero Cube (OHNE Transparenz!)
   * along with two satellite glowing spheres (Cyan-Blue & Emerald-Green)
   * that orbit the cube in 3D without colliding with the tunnel walls!
   */
  private buildBlackWhiteCube(): void {
    this.heroCubeGroup = new THREE.Group();
    // Keep visible in scene graph with zero scale so the GPU pipeline is permanently cached
    this.heroCubeGroup.visible = true;
    this.heroCubeGroup.scale.set(0.0001, 0.0001, 0.0001);
    this.cubesGroup.add(this.heroCubeGroup);

    // 1. SOLID GLOWING RED HERO CUBE (1.15 x 1.15 x 1.15, OHNE Transparenz & mit echtem SHINE!)
    const cubeSize = 1.15;
    const heroGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
    this.geometries.push(heroGeo);

    this.heroCubeMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: true,
      depthWrite: true,
      uniforms: {
        u_time: { value: 0 },
        u_audioKick: { value: 0 },
        u_pulse: { value: 0 },
        u_blueOrbPos: { value: new THREE.Vector3(0, 0, 0) },
        u_greenOrbPos: { value: new THREE.Vector3(0, 0, 0) },
        u_yellowOrbPos: { value: new THREE.Vector3(0, 0, 0) },
        u_blueOrbIntensity: { value: 0 },
        u_greenOrbIntensity: { value: 0 },
        u_yellowOrbIntensity: { value: 0 },
        u_greetingsPos: { value: new THREE.Vector3(0, -0.15, -999) },
        u_greetingsAlpha: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          vUv = uv;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_audioKick;
        uniform float u_pulse;
        uniform vec3 u_blueOrbPos;
        uniform vec3 u_greenOrbPos;
        uniform vec3 u_yellowOrbPos;
        uniform float u_blueOrbIntensity;
        uniform float u_greenOrbIntensity;
        uniform float u_yellowOrbIntensity;
        uniform vec3 u_greetingsPos;
        uniform float u_greetingsAlpha;

        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewDir);

          // 1. KLAR DIFFERENZIERTE 3D-LICHTQUELLEN FÜR ALLE 6 SEITEN:
          // Key-Light (oben-vorne-rechts) -> Oberseite & Vorderseite hell erleuchtet
          vec3 l1 = normalize(vec3(0.65, 0.85, 0.45));
          float diff1 = max(dot(n, l1), 0.0);

          // Fill-Light (unten-links-hinten) -> Seitenkanten und Schattenbereiche plastisch
          vec3 l2 = normalize(vec3(-0.75, -0.35, -0.55));
          float diff2 = max(dot(n, l2), 0.0) * 0.40;

          // Hemisphärischer Helligkeitsverlauf (Oben vs. Unten sofort unterscheidbar!)
          float hemi = n.y * 0.45 + 0.55;

          // Knackiger Glanzpunkt (Specular Highlight) auf der jeweils dem Licht zugewandten Seite:
          vec3 r1 = reflect(-l1, n);
          float spec1 = pow(max(dot(r1, v), 0.0), 36.0) * 1.6;

          // Feiner roter Fresnel-Glanz an flachen Blickwinkeln
          float ndv = clamp(dot(n, v), 0.0, 1.0);
          float fresnel = pow(1.0 - ndv, 2.5) * 0.55;

          // 2. KLAR DEFINIERTE 3D-KANTEN & FACETTEN (Keine weißen Linien, aber deutliche Kantenfuge!):
          vec2 fUv = abs(vUv - 0.5) * 2.0;
          float border = max(fUv.x, fUv.y);
          // Leicht abgedunkelte Fuge an den Würfelkanten, damit sich die 6 Flächen gestochen scharf voneinander abheben:
          float edgeGroove = 1.0 - smoothstep(0.92, 0.995, border) * 0.45;
          // Zarte Facetten-Vertiefung in der Mitte jeder Seite:
          float panelDepth = 0.92 + (1.0 - border) * 0.12;

          // 3. FARBPALETTE MIT ECHTEM KONTRAST ZWISCHEN DEN 6 SEITEN:
          // Schattenflächen: Tiefes, edles Karmin/Dunkelrot
          vec3 redShadow = vec3(0.28, 0.01, 0.04);
          // Mitteltonflächen: Sattes, warmes Rubinrot
          vec3 redMid    = vec3(0.85, 0.04, 0.14);
          // Highlight-Flächen: Strahlendes, leuchtendes Scharlachrot
          vec3 redBright = vec3(1.0, 0.12, 0.22);
          // Spekularer Glanz: Reines Rubinrot (kein Weiß!)
          vec3 redSpec   = vec3(1.0, 0.25, 0.35);

          // Berechnung der Gesamthelligkeit für jede Seite (starke Unterscheidbarkeit!):
          float totalLit = diff1 * 0.75 + diff2 + hemi * 0.20;
          vec3 col = mix(redShadow, redMid, clamp(totalLit * 1.2, 0.0, 1.0));
          col = mix(col, redBright, clamp(diff1 * 0.65, 0.0, 1.0));

          // Kantenfuge & Panel-Tiefe anwenden:
          col *= edgeGroove * panelDepth;

          // Audio-Beat Pulsieren & Glanz:
          col += redBright * (u_audioKick * 0.35 + u_pulse * 0.20) * (diff1 * 0.6 + 0.4);
          col += redSpec * spec1 + redBright * fresnel;

          // ----------------------------------------------------
          // 4. ECHTE DYNAMISCHE LICHT-EINWIRKUNG DER ORBS:
          // (Beleuchtet gezielt nur die Seite, an der der Orb gerade vorbeifliegt!)
          // ----------------------------------------------------
          // A. Licht des BLAUEN Energy-Orbs:
          vec3 toBlue = u_blueOrbPos - vWorldPos;
          float distBlue = length(toBlue);
          vec3 lBlue = toBlue / max(distBlue, 0.001);
          float diffBlue = max(dot(n, lBlue), 0.0);
          vec3 rBlue = reflect(-lBlue, n);
          float specBlue = pow(max(dot(rBlue, v), 0.0), 20.0);
          float attenBlue = 1.0 / (1.0 + distBlue * distBlue * 1.1);
          vec3 blueLight = vec3(0.08, 0.88, 1.0) * (diffBlue * 2.8 + specBlue * 4.0) * attenBlue * u_blueOrbIntensity;

          // B. Licht des GRÜNEN Energy-Orbs:
          vec3 toGreen = u_greenOrbPos - vWorldPos;
          float distGreen = length(toGreen);
          vec3 lGreen = toGreen / max(distGreen, 0.001);
          float diffGreen = max(dot(n, lGreen), 0.0);
          vec3 rGreen = reflect(-lGreen, n);
          float specGreen = pow(max(dot(rGreen, v), 0.0), 20.0);
          float attenGreen = 1.0 / (1.0 + distGreen * distGreen * 1.1);
          vec3 greenLight = vec3(0.18, 1.0, 0.40) * (diffGreen * 2.8 + specGreen * 4.0) * attenGreen * u_greenOrbIntensity;

          // C. Licht des GELBEN spiegelnden Energy-Orbs:
          vec3 toYellow = u_yellowOrbPos - vWorldPos;
          float distYellow = length(toYellow);
          vec3 lYellow = toYellow / max(distYellow, 0.001);
          float diffYellow = max(dot(n, lYellow), 0.0);
          vec3 rYellow = reflect(-lYellow, n);
          float specYellow = pow(max(dot(rYellow, v), 0.0), 24.0);
          float attenYellow = 1.0 / (1.0 + distYellow * distYellow * 1.1);
          vec3 yellowLight = vec3(1.0, 0.88, 0.12) * (diffYellow * 2.8 + specYellow * 4.0) * attenYellow * u_yellowOrbIntensity;

          // Verschmelzen aller 3 Orb-Lichtquellen auf dem Cube:
          col += blueLight + greenLight + yellowLight;

          // ----------------------------------------------------
          // 5. ECHTE REFLEKTIERENDE OBERFLÄCHE (Spiegelung von Orbs, Tunnel & Grüssen):
          // ----------------------------------------------------
          vec3 r = reflect(-v, n);
          float cubeFresnel = 0.22 + 0.78 * pow(1.0 - ndv, 3.2);

          // A. Spiegelung der 3 Orbs direkt auf den 6 Flächen:
          float orbReflBlue = pow(max(dot(r, lBlue), 0.0), 28.0) * u_blueOrbIntensity;
          float orbReflGreen = pow(max(dot(r, lGreen), 0.0), 28.0) * u_greenOrbIntensity;
          float orbReflYellow = pow(max(dot(r, lYellow), 0.0), 28.0) * u_yellowOrbIntensity;
          vec3 orbReflCol = vec3(0.08, 0.88, 1.0) * orbReflBlue * 3.5
                          + vec3(0.18, 1.0, 0.40) * orbReflGreen * 3.5
                          + vec3(1.0, 0.88, 0.15) * orbReflYellow * 3.5;

          // B. Spiegelung der Tunnel-Neonröhren & Scheiben:
          float tunnelNeon = pow(max(0.0, r.y), 18.0) * 1.4;
          float sideStripes = pow(max(0.0, abs(r.x)), 14.0) * pow(max(0.0, cos(r.z * 16.0 + u_time * 2.5)), 6.0) * 1.1;
          vec3 tunnelRefl = vec3(0.8, 0.9, 1.0) * tunnelNeon + vec3(0.0, 0.6, 1.0) * sideStripes;

          // C. Spiegelung der Grüsse auf den Würfelflächen:
          vec3 toGreetCube = u_greetingsPos - vWorldPos;
          float distGreetCube = length(toGreetCube);
          float greetDotCube = max(0.0, dot(r, toGreetCube / max(0.001, distGreetCube)));
          float greetReflCube = pow(greetDotCube, 22.0) * (1.0 / (1.0 + distGreetCube * 0.25)) * u_greetingsAlpha;
          vec3 greetReflCol = vec3(0.05, 0.95, 1.0) * greetReflCube * 3.6;

          // Veredeln des Cubes mit echter Spiegelung:
          vec3 totalReflection = orbReflCol + tunnelRefl + greetReflCol;
          col += totalReflection * cubeFresnel;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.materials.push(this.heroCubeMat);

    this.heroCubeMesh = new THREE.Mesh(heroGeo, this.heroCubeMat);
    this.heroCubeMesh.castShadow = false;
    this.heroCubeMesh.receiveShadow = false;
    this.heroCubeMesh.renderOrder = 600;
    this.heroCubeGroup.add(this.heroCubeMesh);

    // Dynamic Radiant Red Point Light
    this.cubePointLight = new THREE.PointLight(0xff1133, 0.0, 24.0, 1.3);
    this.cubePointLight.castShadow = false;
    this.lightsGroup.add(this.cubePointLight);

    // ----------------------------------------------------
    // 2. ORBITING BLUE ENERGY LIGHT ORB (Kompakter Plasma-Kern + Volumetrische Leucht-Korona!)
    // ----------------------------------------------------
    const blueGeo = new THREE.SphereGeometry(0.18, 32, 24);
    this.geometries.push(blueGeo);

    this.blueSphereMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: true,
      depthWrite: true,
      uniforms: {
        u_time: { value: 0 },
        u_audioKick: { value: 0 },
        u_pulse: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_audioKick;
        uniform float u_pulse;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewDir);
          float ndv = clamp(dot(n, v), 0.0, 1.0);

          // Echter 3D-Licht-Orb: Schmelzender weiß-heißer Fusionskern + dynamische Plasmawirbel
          float plasma = sin(vWorldPos.y * 12.0 + u_time * 7.0 + vWorldPos.x * 10.0) * 0.15 + 0.85;
          float core = pow(ndv, 1.8) * plasma;
          float halo = pow(1.0 - ndv, 2.2);

          vec3 blueCyan  = vec3(0.08, 0.84, 1.0);
          vec3 whiteHot  = vec3(1.0, 1.0, 1.0);
          vec3 blueDeep  = vec3(0.01, 0.32, 0.95);

          vec3 col = mix(blueDeep, blueCyan, ndv);
          col += whiteHot * (core * (1.8 + u_audioKick * 0.8));
          col += blueCyan * (halo * 2.0 + u_pulse * 0.5);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.materials.push(this.blueSphereMat);

    this.blueSphereMesh = new THREE.Mesh(blueGeo, this.blueSphereMat);
    this.blueSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    this.blueSphereMesh.renderOrder = 630;
    this.cubesGroup.add(this.blueSphereMesh);

    // Volumetrische strahlende Korona / Light Bloom Sprite um den blauen Orb:
    const coronaGeo = new THREE.PlaneGeometry(1.4, 1.4);
    this.geometries.push(coronaGeo);

    this.blueCoronaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_intensity: { value: 0 },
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
        uniform float u_intensity;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;
          float core = exp(-r * 4.8);
          float halo = pow(max(0.0, 1.0 - r), 2.2);
          vec3 col = mix(vec3(0.05, 0.82, 1.0), vec3(1.0, 1.0, 1.0), core * 0.85);
          float a = (core * 1.8 + halo * 0.9) * u_intensity;
          gl_FragColor = vec4(col * a, a);
        }
      `,
    });
    this.materials.push(this.blueCoronaMat);
    this.blueCoronaMesh = new THREE.Mesh(coronaGeo, this.blueCoronaMat);
    this.blueCoronaMesh.renderOrder = 635;
    this.cubesGroup.add(this.blueCoronaMesh);

    this.bluePointLight = new THREE.PointLight(0x00c8ff, 0.0, 16.0, 1.3);
    this.bluePointLight.castShadow = false;
    this.lightsGroup.add(this.bluePointLight);

    // ----------------------------------------------------
    // 3. ORBITING GREEN ENERGY LIGHT ORB (Kompakter Plasma-Kern + Volumetrische Leucht-Korona!)
    // ----------------------------------------------------
    const greenGeo = new THREE.SphereGeometry(0.15, 32, 24);
    this.geometries.push(greenGeo);

    this.greenSphereMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: true,
      depthWrite: true,
      uniforms: {
        u_time: { value: 0 },
        u_audioKick: { value: 0 },
        u_pulse: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_audioKick;
        uniform float u_pulse;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewDir);
          float ndv = clamp(dot(n, v), 0.0, 1.0);

          // Echter 3D-Licht-Orb: Schmelzender weiß-heißer Fusionskern + dynamische Plasmawirbel
          float plasma = sin(vWorldPos.y * 12.0 + u_time * 7.0 + vWorldPos.x * 10.0) * 0.15 + 0.85;
          float core = pow(ndv, 1.8) * plasma;
          float halo = pow(1.0 - ndv, 2.2);

          vec3 greenLime = vec3(0.18, 1.0, 0.38);
          vec3 whiteHot  = vec3(1.0, 1.0, 1.0);
          vec3 greenDeep = vec3(0.01, 0.44, 0.10);

          vec3 col = mix(greenDeep, greenLime, ndv);
          col += whiteHot * (core * (1.8 + u_audioKick * 0.8));
          col += greenLime * (halo * 2.0 + u_pulse * 0.5);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.materials.push(this.greenSphereMat);

    this.greenSphereMesh = new THREE.Mesh(greenGeo, this.greenSphereMat);
    this.greenSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    this.greenSphereMesh.renderOrder = 630;
    this.cubesGroup.add(this.greenSphereMesh);

    // Volumetrische strahlende Korona / Light Bloom Sprite um den grünen Orb:
    this.greenCoronaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_intensity: { value: 0 },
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
        uniform float u_intensity;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;
          float core = exp(-r * 4.8);
          float halo = pow(max(0.0, 1.0 - r), 2.2);
          vec3 col = mix(vec3(0.15, 1.0, 0.38), vec3(1.0, 1.0, 1.0), core * 0.85);
          float a = (core * 1.8 + halo * 0.9) * u_intensity;
          gl_FragColor = vec4(col * a, a);
        }
      `,
    });
    this.materials.push(this.greenCoronaMat);
    this.greenCoronaMesh = new THREE.Mesh(coronaGeo, this.greenCoronaMat);
    this.greenCoronaMesh.renderOrder = 635;
    this.cubesGroup.add(this.greenCoronaMesh);

    this.greenPointLight = new THREE.PointLight(0x00ff66, 0.0, 15.0, 1.3);
    this.greenPointLight.castShadow = false;
    this.lightsGroup.add(this.greenPointLight);

    // ----------------------------------------------------
    // 4. ORBITING YELLOW / GOLD ENERGY LIGHT ORB (Kompakter Plasma-Kern + Volumetrische Leucht-Korona!)
    // ----------------------------------------------------
    const yellowGeo = new THREE.SphereGeometry(0.15, 32, 24);
    this.geometries.push(yellowGeo);

    this.yellowSphereMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: true,
      depthWrite: true,
      uniforms: {
        u_time: { value: 0 },
        u_audioKick: { value: 0 },
        u_pulse: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float u_time;
        uniform float u_audioKick;
        uniform float u_pulse;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vWorldPos;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewDir);
          float ndv = clamp(dot(n, v), 0.0, 1.0);

          // Echter 3D-Licht-Orb: Schmelzender weiß-heißer Fusionskern + dynamische Plasmawirbel
          float plasma = sin(vWorldPos.y * 12.0 + u_time * 7.0 + vWorldPos.x * 10.0) * 0.15 + 0.85;
          float core = pow(ndv, 1.8) * plasma;
          float halo = pow(1.0 - ndv, 2.2);

          vec3 yellowGold = vec3(1.0, 0.85, 0.15);
          vec3 whiteHot   = vec3(1.0, 1.0, 1.0);
          vec3 yellowDeep = vec3(0.55, 0.30, 0.02);

          vec3 col = mix(yellowDeep, yellowGold, ndv);
          col += whiteHot * (core * (1.8 + u_audioKick * 0.8));
          col += yellowGold * (halo * 2.0 + u_pulse * 0.5);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.materials.push(this.yellowSphereMat);

    this.yellowSphereMesh = new THREE.Mesh(yellowGeo, this.yellowSphereMat);
    this.yellowSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    this.yellowSphereMesh.renderOrder = 630;
    this.cubesGroup.add(this.yellowSphereMesh);

    // Volumetrische strahlende Korona / Gold Light Bloom Sprite:
    this.yellowCoronaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        u_intensity: { value: 0 },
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
        uniform float u_intensity;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          if (r > 1.0) discard;
          float core = exp(-r * 4.8);
          float halo = pow(max(0.0, 1.0 - r), 2.2);
          vec3 col = mix(vec3(1.0, 0.82, 0.12), vec3(1.0, 1.0, 0.85), core * 0.85);
          float a = (core * 1.8 + halo * 0.9) * u_intensity;
          gl_FragColor = vec4(col * a, a);
        }
      `,
    });
    this.materials.push(this.yellowCoronaMat);
    this.yellowCoronaMesh = new THREE.Mesh(coronaGeo, this.yellowCoronaMat);
    this.yellowCoronaMesh.renderOrder = 635;
    this.cubesGroup.add(this.yellowCoronaMesh);

    this.yellowPointLight = new THREE.PointLight(0xffcc00, 0.0, 15.0, 1.3);
    this.yellowPointLight.castShadow = false;
    this.lightsGroup.add(this.yellowPointLight);
  }

  /**
   * Generates a luminous, glowing vector text texture:
   * "GREETINGS TO CHAINSAW, CHEFKOCH, COMPILER, ROBOCOP, UNLOCK, THANK YOU FOR ALL"
   * KEIN HINTERGRUND (100% transparent), pure strahlend-glühende Typografie!
   */
  private createGreetingsCardTexture(text: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    // 100% TRANSPARENTER HINTERGRUND: Kein Kasten, keine Bezel, kein Weiß!
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const fontFamilies = "'Orbitron', 'Space Grotesk', 'Inter', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
    let fontSize = 115;
    ctx.font = `900 ${fontSize}px ${fontFamilies}`;
    const measuredW = ctx.measureText(text).width;
    const maxSafeW = 1750;
    if (measuredW > maxSafeW) {
      fontSize = Math.floor(fontSize * (maxSafeW / measuredW));
      ctx.font = `900 ${fontSize}px ${fontFamilies}`;
    }
    ctx.textBaseline = 'middle';

    const hasHeart = text.includes('❤️') || text.includes('❤');
    if (hasHeart) {
      // Zerlege Text: Text vor Herz, Herz-Emoji, Text nach Herz
      const parts = text.split(/(❤️|❤)/g).filter(Boolean);
      const widths = parts.map(p => ctx.measureText(p).width);
      const totalW = widths.reduce((a, b) => a + b, 0);
      let curX = cx - totalW / 2;

      ctx.textAlign = 'left';

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const isHeart = p === '❤️' || p === '❤';
        const pW = widths[i];

        if (isHeart) {
          // Warmes, leuchtendes Neon-Rot/Pink-Glühen für das Herz
          ctx.shadowColor = 'rgba(255, 30, 85, 0.95)';
          ctx.shadowBlur = 48;
          ctx.fillStyle = '#ff1e55';
          ctx.fillText(p, curX, cy);

          ctx.shadowColor = 'rgba(255, 75, 120, 0.90)';
          ctx.shadowBlur = 24;
          ctx.fillStyle = '#ff4b78';
          ctx.fillText(p, curX, cy);

          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ff80a0';
          ctx.fillText(p, curX, cy);

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(p, curX, cy);
        } else {
          // Kühles High-Tech Neon-Cyan Glühen für die Buchstaben
          ctx.shadowColor = 'rgba(0, 240, 255, 0.95)';
          ctx.shadowBlur = 48;
          ctx.fillStyle = '#00e5ff';
          ctx.fillText(p, curX, cy);

          ctx.shadowColor = 'rgba(0, 255, 230, 0.90)';
          ctx.shadowBlur = 24;
          ctx.fillStyle = '#80faff';
          ctx.fillText(p, curX, cy);

          ctx.shadowBlur = 12;
          ctx.fillStyle = '#c0fdff';
          ctx.fillText(p, curX, cy);

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(p, curX, cy);
        }

        curX += pW;
      }
    } else {
      ctx.textAlign = 'center';
      // 1. Zarte, weit ausstrahlende Neon-Cyan Glüh-Korona
      ctx.shadowColor = 'rgba(0, 240, 255, 0.95)';
      ctx.shadowBlur = 48;
      ctx.fillStyle = '#00e5ff';
      ctx.fillText(text, cx, cy);

      // 2. Zweite, intensivere Glüh-Schicht für satteste Leuchtkraft
      ctx.shadowColor = 'rgba(0, 255, 230, 0.90)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#80faff';
      ctx.fillText(text, cx, cy);

      // 3. Dritte Glüh-Schicht
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#c0fdff';
      ctx.fillText(text, cx, cy);

      // 4. Strahlender, weiß-glühender Kern für 100% Schärfe und Lesbarkeit
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, cx, cy);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    return tex;
  }

  /**
   * 3D TUNNEL GREETINGS SEQUENCE: FREI SCHWEBENDE GLÜHENDE TYPOGRAFIE
   * 100% transparenter Hintergrund, strahlendes Neon-Glühen,
   * zügiger und dynamischer Flug aus der Tiefe direkt auf die Kamera zu!
   */
  private buildGreetingsScroller(): void {
    this.greetingsGroup = new THREE.Group();
    this.greetingsGroup.visible = true;

    const namesDE = [
      "HOHE KREATIVITÄT",
      "TECH-ENTHUSIAST",
      "CLEAN & FOKUSSIERT",
      "UNKOMPLIZIERTE TEAMARBEIT",
      "LIEBE ZUM DETAIL",
      "PRAGMATISCH & AGIL",
      "IMMER MIT ❤️ DABEI"
    ];

    const namesEN = [
      "HIGH CREATIVITY",
      "TECH ENTHUSIAST",
      "CLEAN & FOCUSED",
      "EFFORTLESS TEAMWORK",
      "LOVE FOR DETAIL",
      "PRAGMATIC & AGILE",
      "ALWAYS WITH ❤️ PASSION"
    ];

    const cardWidth = 3.8;
    const cardHeight = 0.95;
    const cardGeo = new THREE.PlaneGeometry(cardWidth, cardHeight);
    this.geometries.push(cardGeo);

    this.greetingCards = [];
    this.greetingCardMats = [];
    this.greetingCardTextures = [];
    this.greetingCardTexturesDE = [];
    this.greetingCardTexturesEN = [];

    for (let i = 0; i < namesDE.length; i++) {
      const texDE = this.createGreetingsCardTexture(namesDE[i]);
      const texEN = this.createGreetingsCardTexture(namesEN[i]);
      this.textures.push(texDE, texEN);
      this.greetingCardTexturesDE.push(texDE);
      this.greetingCardTexturesEN.push(texEN);
      this.greetingCardTextures.push(texDE);

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending, // Reines, schwebendes Laser-/Neon-Glühen!
        side: THREE.DoubleSide,
        uniforms: {
          u_texture: { value: texDE },
          u_alpha: { value: 0 },
          u_distFog: { value: 1 },
          u_audioKick: { value: 0 },
          u_pulse: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D u_texture;
          uniform float u_alpha;
          uniform float u_distFog;
          uniform float u_audioKick;
          uniform float u_pulse;
          varying vec2 vUv;

          void main() {
            vec4 texCol = texture2D(u_texture, vUv);
            if (texCol.a < 0.005) discard;
            // Pulsierendes Beat-Glühen:
            vec3 glowCol = texCol.rgb * (1.10 + u_audioKick * 0.40 + u_pulse * 0.20);
            gl_FragColor = vec4(glowCol, texCol.a * u_alpha * u_distFog);
          }
        `,
      });
      this.materials.push(mat);
      this.greetingCardMats.push(mat);

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.renderOrder = 750;
      mesh.visible = false;
      this.greetingsGroup.add(mesh);
      this.greetingCards.push(mesh);
    }

    this.cubesGroup.add(this.greetingsGroup);

    this.greetingsLight = new THREE.PointLight(0x00f0ff, 0.0, 12.0, 1.5);
    this.greetingsLight.castShadow = false;
    this.lightsGroup.add(this.greetingsLight);
  }

  /**
   * Builds the illuminated Sci-Fi Exit Portal Gate into open cosmic space at exitZ (-107.5m).
   */
  private buildExitPortal(): void {
    this.exitPortalGroup = new THREE.Group();
    this.exitPortalGroup.position.set(0, 0, this.exitZ);

    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x181b22),
      roughness: 0.35,
      metalness: 0.85,
    });
    this.materials.push(frameMat);

    // Glowing Neon Cyan Rim around the exit aperture
    const rimMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
    });
    this.materials.push(rimMat);

    // Outer Gate Beacons (Amber navigation lights marking the gateway to space)
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
    });
    this.materials.push(beaconMat);

    // Arch Pillars Left & Right
    const pillarGeo = new THREE.BoxGeometry(0.35, 3.4, 0.6);
    this.geometries.push(pillarGeo);
    const leftPillar = new THREE.Mesh(pillarGeo, frameMat);
    leftPillar.position.set(-2.55, 0.05, 0);
    this.exitPortalGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, frameMat);
    rightPillar.position.set(2.55, 0.05, 0);
    this.exitPortalGroup.add(rightPillar);

    // Arch Top Beam
    const topGeo = new THREE.BoxGeometry(5.4, 0.4, 0.6);
    this.geometries.push(topGeo);
    const topBeam = new THREE.Mesh(topGeo, frameMat);
    topBeam.position.set(0, 1.75, 0);
    this.exitPortalGroup.add(topBeam);

    // Arch Bottom Threshold
    const bottomGeo = new THREE.BoxGeometry(5.4, 0.3, 0.6);
    this.geometries.push(bottomGeo);
    const bottomBeam = new THREE.Mesh(bottomGeo, frameMat);
    bottomBeam.position.set(0, -1.55, 0);
    this.exitPortalGroup.add(bottomBeam);

    // Glowing Neon Portal Contour Lines
    const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.3, 0.08), rimMat);
    rimLeft.position.set(-2.38, 0.05, 0.28);
    this.exitPortalGroup.add(rimLeft);

    const rimRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.3, 0.08), rimMat);
    rimRight.position.set(2.38, 0.05, 0.28);
    this.exitPortalGroup.add(rimRight);

    const rimTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 0.08), rimMat);
    rimTop.position.set(0, 1.58, 0.28);
    this.exitPortalGroup.add(rimTop);

    const rimBottom = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 0.08), rimMat);
    rimBottom.position.set(0, -1.42, 0.28);
    this.exitPortalGroup.add(rimBottom);

    // Blinking Space Gate Navigation Beacons (4 corners)
    const beaconGeo = new THREE.SphereGeometry(0.12, 12, 12);
    this.geometries.push(beaconGeo);
    const b1 = new THREE.Mesh(beaconGeo, beaconMat);
    b1.position.set(-2.55, 1.85, 0.32);
    this.exitPortalGroup.add(b1);
    const b2 = new THREE.Mesh(beaconGeo, beaconMat);
    b2.position.set(2.55, 1.85, 0.32);
    this.exitPortalGroup.add(b2);
    const b3 = new THREE.Mesh(beaconGeo, beaconMat);
    b3.position.set(-2.55, -1.55, 0.32);
    this.exitPortalGroup.add(b3);
    const b4 = new THREE.Mesh(beaconGeo, beaconMat);
    b4.position.set(2.55, -1.55, 0.32);
    this.exitPortalGroup.add(b4);

    this.tunnelGroup.add(this.exitPortalGroup);

    // Fullscreen Exit Flash Flare when bursting out into open space
    const flashGeo = new THREE.PlaneGeometry(8, 5);
    this.geometries.push(flashGeo);
    this.exitFlashMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        u_alpha: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform float u_alpha;
        varying vec2 vUv;
        void main() {
          vec2 center = vUv - vec2(0.5);
          float dist = length(center);
          float glow = exp(-dist * 2.2);
          vec3 col = mix(vec3(0.0, 0.9, 1.0), vec3(1.0, 1.0, 1.0), glow);
          gl_FragColor = vec4(col, u_alpha * glow);
        }
      `,
    });
    this.materials.push(this.exitFlashMat);
    this.exitFlashMesh = new THREE.Mesh(flashGeo, this.exitFlashMat);
    this.exitFlashMesh.renderOrder = 26000;
    this.exitFlashMesh.visible = false;
    this.tunnelGroup.add(this.exitFlashMesh);
  }

  /**
   * Post-flash update (117.0s onwards):
   * Continuous warp flight through the corridor, with outer cosmic stars
   * long, glowing, and fast, visible through the panoramic left and right side windows!
   */
  public update(
    globalTime: number,
    dtFromFlash: number,
    pulse: number,
    audioKick: number,
    camera: THREE.PerspectiveCamera
  ): void {
    if (!this.isVisible) this.setVisible(true);

    // Calculate camera position & flight speed:
    // Ab 2Min 19Sek (139.0s, dtFromFlash = 22.0s) über 3.0s sanft abbremsen,
    // so dass alles beim Verlassen des Tunnels in den offenen Sternenhimmel majestätisch langsamer gleitet!
    const vInitial = 5.2; // Standard-Tunnel-Geschwindigkeit
    const vSlow = 1.05;   // Ruhige, friedliche Sternendrift im Weltraum
    const tBrakeStart = 22.0; // 2 Min 19 Sek
    const brakeDuration = 3.0; // Über 3 Sekunden lang abbremsen
    const tBrakeEnd = tBrakeStart + brakeDuration; // 25.0s

    let currentSpeed = vInitial;
    if (dtFromFlash < tBrakeStart) {
      this.cameraZ = -dtFromFlash * vInitial;
      currentSpeed = vInitial;
    } else if (dtFromFlash < tBrakeEnd) {
      const u = (dtFromFlash - tBrakeStart) / brakeDuration;
      // Hermite Smoothstep Geschwindigkeitsabfall: v(u) = vInitial + (vSlow - vInitial)*(3u² - 2u³)
      currentSpeed = vInitial + (vSlow - vInitial) * (3.0 * u * u - 2.0 * u * u * u);
      // Analytisches Integral: dist(u) = brakeDuration * [ vInitial*u + (vSlow - vInitial)*(u³ - 0.5*u⁴) ]
      const dist = brakeDuration * (vInitial * u + (vSlow - vInitial) * (u * u * u - 0.5 * u * u * u * u));
      this.cameraZ = -(tBrakeStart * vInitial + dist);
    } else {
      currentSpeed = vSlow;
      // dist(1) = 3.0 * 0.5 * (5.2 + 1.05) = 9.375
      const totalDecelDist = brakeDuration * 0.5 * (vInitial + vSlow);
      this.cameraZ = -(tBrakeStart * vInitial + totalDecelDist + (dtFromFlash - tBrakeEnd) * vSlow);
    }

    // Detect loop restart or seek: immediately re-seed stars around camera so they are never missing!
    if (dtFromFlash < this.lastUpdateTime || Math.abs(dtFromFlash - this.lastUpdateTime) > 0.5 || dtFromFlash < 0.05) {
      this.recenterStars(this.cameraZ);
    }

    const dt = Math.max(0.001, Math.min(0.05, dtFromFlash - this.lastUpdateTime));
    this.lastUpdateTime = dtFromFlash;

    // 1. Dynamic Tunnel Entrance (Explosive C3 cubic ease out from the flash)
    const introDuration = 1.4;
    if (dtFromFlash < introDuration) {
      const tIntro = dtFromFlash / introDuration;
      const easeIntro = 1.0 - Math.pow(1.0 - tIntro, 3.0);
      const startScale = 0.35;
      const currentScale = startScale + (1.0 - startScale) * easeIntro;
      this.tunnelGroup.scale.set(currentScale, currentScale, currentScale);

      const startZ = -22.0;
      this.tunnelGroup.position.set(0, 0, startZ * (1.0 - easeIntro));
    } else {
      this.tunnelGroup.scale.set(1.0, 1.0, 1.0);
      this.tunnelGroup.position.set(0, 0, 0);
    }

    // 2. Continuous forward cruise flight from the moment of the flash!

    // Dämpfung des Kameraschwingens beim Verlangsamen für ruhige Weltraumfahrt
    const speedRatio = currentSpeed / vInitial;
    const bobDamp = 0.35 + 0.65 * speedRatio;
    const camBobX = Math.sin(dtFromFlash * (0.8 + 0.3 * speedRatio)) * 0.16 * bobDamp;
    const camBobY = -0.05 + Math.cos(dtFromFlash * (0.9 + 0.5 * speedRatio)) * 0.10 * bobDamp;
    const camRoll = -Math.sin(dtFromFlash * (0.8 + 0.3 * speedRatio)) * 0.04 * bobDamp;

    camera.position.set(camBobX, camBobY, this.cameraZ);
    camera.rotation.set(0, 0, camRoll);
    camera.lookAt(camBobX * 0.4, camBobY * 0.5, this.cameraZ - 10.0);

    // Finale (ab dtFromFlash = 53.65s / sceneTime 170.65s):
    // Sterne laufen aus (kein Nachproduzieren von hinten) und der Screen fadet ins absolute Schwarz
    let skyFade = 1.0;
    if (dtFromFlash >= 53.65) {
      skyFade = Math.max(0.0, 1.0 - (dtFromFlash - 53.65) / 2.20);
    }

    // Update Cosmic Sky Dome position to follow camera exactly
    if (this.cosmicSkyMesh) {
      this.cosmicSkyMesh.position.copy(camera.position);
      this.cosmicSkyMesh.visible = skyFade > 0.001;
    }
    if (this.cosmicSkyMat) {
      this.cosmicSkyMat.uniforms.u_time.value = globalTime;
      this.cosmicSkyMat.uniforms.u_audioPulse.value = pulse;
      this.cosmicSkyMat.uniforms.u_skyFade.value = skyFade;
    }
    if (this.starLineMat) {
      this.starLineMat.opacity = skyFade;
    }
    if (this.outerStarPointsMat) {
      this.outerStarPointsMat.uniforms.u_fade.value = skyFade;
    }

    // 3. Update Outer Cosmic Stars: Sanftes Abbremsen über 3.5s!
    // Die Streifen verkürzen sich kontinuierlich auf 0, sodass im Tunnel nur noch normale, runde Sterne schweben.
    const decelDuration = 3.5;
    const tDecel = Math.min(dtFromFlash / decelDuration, 1.0);
    const easeDecel = 0.5 - 0.5 * Math.cos(tDecel * Math.PI);

    // Geschwindigkeit bremst von Warp (48.0) sanft auf eine ruhige Flugdrift von 0.6 Einheiten/s ab
    const warpSpeed = 48.0 - easeDecel * (48.0 - 0.6);

    // Streifenlänge schrumpft von 5.5 auf exakt 0.0 (keine Längsverzerrung mehr im Tunnel!)
    const streakLen = Math.max(0.0, 5.5 * (1.0 - easeDecel));

    const isDraining = (dtFromFlash >= 53.65);
    const drainFactor = isDraining ? Math.min(1.0, (dtFromFlash - 53.65) / 1.50) : 0.0;

    if (this.outerStarsMesh) {
      this.outerStarsMesh.visible = (streakLen > 0.005) && (skyFade > 0.001);
    }
    if (this.outerStarPointsMesh) {
      this.outerStarPointsMesh.visible = skyFade > 0.001;
    }

    if (this.outerStarsGeo) {
      const posArray = this.outerStarsGeo.attributes.position.array as Float32Array;
      const headArray = this.outerStarPointsGeo ? (this.outerStarPointsGeo.attributes.position.array as Float32Array) : null;

      for (let i = 0; i < this.outerStarCount; i++) {
        const speedMul = this.outerStarSpeeds[i];
        let starSpeed = warpSpeed * speedMul;
        if (isDraining) {
          starSpeed += drainFactor * 32.0; // Restliche Sterne gleiten zügig vorbei und laufen aus
        }
        this.outerStarBaseCoords[i * 3 + 2] += dt * starSpeed;

        // Wrap around relative to camera forward flight
        const relZ = this.outerStarBaseCoords[i * 3 + 2] - this.cameraZ;
        if (relZ > 15.0) {
          if (!isDraining) {
            this.outerStarBaseCoords[i * 3 + 2] = this.cameraZ - 180.0;
          } else {
            // "Wärenddessen die sterne nicht mehr von hinten her nachproduziert werden und sozusagen auslaufen"
            this.outerStarBaseCoords[i * 3 + 2] = this.cameraZ + 999.0;
          }
        } else if (relZ < -195.0 && !isDraining) {
          this.outerStarBaseCoords[i * 3 + 2] = this.cameraZ + 15.0;
        }

        const isRetired = (this.outerStarBaseCoords[i * 3 + 2] - this.cameraZ > 20.0);
        const sx = isRetired ? 0.0 : this.outerStarBaseCoords[i * 3 + 0];
        const sy = isRetired ? 0.0 : this.outerStarBaseCoords[i * 3 + 1];
        const sz = isRetired ? (this.cameraZ - 9999.0) : this.outerStarBaseCoords[i * 3 + 2];

        // Line Head (front of streak)
        posArray[i * 6 + 0] = sx;
        posArray[i * 6 + 1] = sy;
        posArray[i * 6 + 2] = sz;

        // Line Tail (trailing streak)
        posArray[i * 6 + 3] = sx;
        posArray[i * 6 + 4] = sy;
        posArray[i * 6 + 5] = sz - streakLen * speedMul;

        // Point Sprite Head
        if (headArray) {
          headArray[i * 3 + 0] = sx;
          headArray[i * 3 + 1] = sy;
          headArray[i * 3 + 2] = sz;
        }
      }

      this.outerStarsGeo.attributes.position.needsUpdate = true;
      if (this.outerStarPointsGeo) {
        this.outerStarPointsGeo.attributes.position.needsUpdate = true;
      }
      if (this.outerStarPointsMat) {
        this.outerStarPointsMat.uniforms.u_time.value = globalTime;
      }
    }

    // 4. Modular Tunnel Segments: Fixed station corridor terminating at exitZ (-107.5m)!
    // Segments only exist from 0 to exitZ. The exit portal approaches ahead in the distance!
    for (let s = 0; s < this.numSegments; s++) {
      const seg = this.segmentGroups[s];
      if (seg.position.z > this.cameraZ + 18.0) {
        seg.visible = false;
      } else if (seg.position.z < this.exitZ - 2.0) {
        seg.visible = false;
      } else {
        seg.visible = true;
      }
    }

    // 5. Audio-Reactive Overhead Light Pulse & Forward Light Following
    // Blendet ab 20.8s sanft aus, sobald man sich dem Ausgang nähert
    const lightPulseIntensity = 20.0 + audioKick * 16.0 + pulse * 6.0;
    let spotIntensity = 0.0;
    if (dtFromFlash < 20.8) {
      spotIntensity = lightPulseIntensity;
    } else if (dtFromFlash < 22.3) {
      const fade = Math.max(0.0, 1.0 - (dtFromFlash - 20.8) / 1.5);
      spotIntensity = lightPulseIntensity * fade;
    } else {
      spotIntensity = 0.0;
    }

    for (let i = 0; i < this.spotLights.length; i++) {
      this.spotLights[i].intensity = spotIntensity;
    }
    if (this.spotLights.length >= 2 && spotIntensity > 0.01) {
      this.spotLights[0].position.set(0, 1.48, this.cameraZ);
      this.spotLights[0].target.position.set(0, -1.45, this.cameraZ - 28.0);
      this.spotLights[1].position.set(0, 1.48, this.cameraZ - 18.0);
      this.spotLights[1].target.position.set(0, -1.45, this.cameraZ - 48.0);
    }

    // Tunnel Exit & Open Cosmic Space Fog Transition:
    // Der Nebel öffnet sich zur Unendlichkeit, sobald man aus dem Tunnel schießt!
    // Nutzt dieselbe Fog-Instanz für 0 Shader-Recompilations und absolut flüssige 60/120fps!
    if (this.scene.fog !== this.tunnelFog) {
      this.scene.fog = this.tunnelFog;
    }
    if (dtFromFlash < 19.5) {
      this.tunnelFog.near = 90.0;
      this.tunnelFog.far = 180.0;
    } else if (dtFromFlash < 22.3) {
      const fogOpen = (dtFromFlash - 19.5) / (22.3 - 19.5);
      this.tunnelFog.near = 90.0 + fogOpen * 200.0;
      this.tunnelFog.far = 180.0 + fogOpen * 800.0;
    } else {
      this.tunnelFog.near = 99999.0;
      this.tunnelFog.far = 999999.0;
    }

    // Radiant Exit Flash Flare (Burst out of the tunnel gate into space at 22.3s!)
    if (this.exitFlashMesh && this.exitFlashMat) {
      if (dtFromFlash >= 21.95 && dtFromFlash <= 23.05) {
        const pExit = (dtFromFlash - 21.95) / 1.10;
        const flashAlpha = Math.sin(pExit * Math.PI) * 0.92;
        this.exitFlashMesh.visible = true;
        this.exitFlashMat.uniforms.u_alpha.value = flashAlpha;
      } else {
        this.exitFlashMesh.visible = false;
        this.exitFlashMat.uniforms.u_alpha.value = 0.0;
      }
    }

    // 6. Solid Glowing Red Hero Cube + Orbiting Blue, Green & Yellow Spheres
    const cubeAppearDelay = 1.2;
    const cubeFlyDuration = 1.8;

    // Tracking positions for real-time glass window and cube reflections:
    let hoverX = 0.0;
    let hoverY = 0.20;
    let currentCubeZ = -999.0;
    let cubeScale = 0.0;
    let isCubeActive = false;

    let bx = 0.0, by = 0.0, bz = -999.0, blueIntensity = 0.0;
    let gx = 0.0, gy = 0.0, gz = -999.0, greenIntensity = 0.0;
    let yx = 0.0, yy = 0.0, yz = -999.0, yellowIntensity = 0.0;

    let activeGreetingZ = -999.0;
    let activeGreetingAlpha = 0.0;

    if (this.heroCubeGroup && this.heroCubeMesh) {
      if (dtFromFlash >= cubeAppearDelay) {
        isCubeActive = true;
        const tCube = Math.min((dtFromFlash - cubeAppearDelay) / cubeFlyDuration, 1.0);
        const easeCube = 1.0 - Math.pow(1.0 - tCube, 3.0);

        // Continuous forward-and-backward depth hovering along the tunnel:
        // Once arrived, the Red Cube glides deeper into the tunnel and back toward the camera!
        const hoverT = Math.max(0.0, dtFromFlash - cubeAppearDelay - cubeFlyDuration);
        const cycle1Duration = 7.6; // Exakt 1x Hin und Zurück (von hoverT = 0s bis 7.6s)

        cubeScale = (0.25 + 0.75 * easeCube);
        let isFourthWall = false;

        if (hoverT < cycle1Duration) {
          // ==========================================
          // PHASE 1: GENAU 1x HIN UND ZURÜCK IM TUNNEL
          // (Z gleitet zuerst in die Tiefe Z = -13.0, dann nah zur Linse Z = -4.6, dann zurück zur Mitte Z = -8.8)
          // ==========================================
          const phase = (hoverT / cycle1Duration) * Math.PI * 2.0;
          const depthOscillation = -Math.sin(phase) * 4.2;
          const targetHoverZ = this.cameraZ - 8.8 + depthOscillation;
          const spawnZ = this.cameraZ - 28.0;
          currentCubeZ = spawnZ + (targetHoverZ - spawnZ) * easeCube;

          // Harmonische Schwebekoordinaten im Tunnel (vollkommen kollisionsfrei!)
          hoverY = 0.20 + Math.sin(dtFromFlash * 1.6) * 0.12;
          hoverX = Math.sin(dtFromFlash * 0.95) * 0.30;
        } else {
          // ==========================================
          // PHASE 2: ZUR KAMERA KOMMEN & 4. WAND DURCHBRECHEN!
          // (Zügig, dynamisch, ohne Clipping-Fehler über den Cinemascope-Balken & das Synthek-Logo!)
          // ==========================================
          const tFlyby = hoverT - cycle1Duration;
          const flybyDuration = 2.0; // Schnelle, dynamische Bewegung wie gewünscht!
          const pFly = Math.min(tFlyby / flybyDuration, 1.0);
          // Knackige, sportliche Vorwärtsbeschleunigung
          const easeFly = Math.pow(pFly, 2.2);

          // Z-Achse: Schießt von cameraZ - 8.8 rasant auf die Kamera zu und nach hinten weg
          currentCubeZ = this.cameraZ - 8.8 + easeFly * 25.0;

          // Pfad zieht schwungvoll nach unten links direkt über den Cinemascope-Streifen und das Synthek-Logo:
          const startX = Math.sin(dtFromFlash * 0.95) * 0.30;
          const startY = 0.20 + Math.sin(dtFromFlash * 1.6) * 0.12;
          const exitX = -3.20;
          const exitY = -2.05;

          hoverX = startX + (exitX - startX) * easeFly;
          hoverY = startY + (exitY - startY) * easeFly;

          // Kontrollierter Größenzuwachs für cineastische Wirkung:
          const grow = 1.0 + easeFly * 1.5;
          cubeScale *= grow;

          // 4th Wall Layer aktivieren:
          const relZ = currentCubeZ - this.cameraZ;
          if (relZ >= -5.2) {
            isFourthWall = true;
          }

          // Anti-Clipping: Sobald der Cube die Kante der Kamera passiert (relZ >= -0.8),
          // blendet er sanft aus, so dass KEINE Polygone in die Near-Plane der Kamera schneiden!
          if (relZ >= -0.8) {
            const fade = Math.max(0.0, 1.0 - (relZ + 0.8) / 2.2);
            cubeScale *= fade;
          }
        }

        this.heroCubeGroup.scale.set(cubeScale, cubeScale, cubeScale);
        this.heroCubeGroup.position.set(hoverX, hoverY, currentCubeZ);

        // 4TH-WALL LAYER SYSTEM (OHNE Clipping-Fehler!):
        // renderOrder 25000 zeichnet den Cube & die Orbs ÜBER dem Cinemascope-Balken (9999)
        // und ÜBER dem Synthek-Logo (20000)!
        // depthTest bleibt TRUE, damit die 6 Seiten des Cubes sich niemals gegenseitig clippen!
        const layerOrder = isFourthWall ? 25000 : 600;
        const sphereOrder = isFourthWall ? 25010 : 630;
        const coronaOrder = isFourthWall ? 25015 : 635;

        if (this.heroCubeMesh) {
          this.heroCubeMesh.renderOrder = layerOrder;
          if (this.heroCubeMat) {
            this.heroCubeMat.depthTest = true;
            this.heroCubeMat.depthWrite = true;
          }
        }
        if (this.blueSphereMesh) {
          this.blueSphereMesh.renderOrder = sphereOrder;
          if (this.blueSphereMat) this.blueSphereMat.depthTest = true;
        }
        if (this.blueCoronaMesh) {
          this.blueCoronaMesh.renderOrder = coronaOrder;
        }
        if (this.greenSphereMesh) {
          this.greenSphereMesh.renderOrder = sphereOrder;
          if (this.greenSphereMat) this.greenSphereMat.depthTest = true;
        }
        if (this.greenCoronaMesh) {
          this.greenCoronaMesh.renderOrder = coronaOrder;
        }
        if (this.yellowSphereMesh) {
          this.yellowSphereMesh.renderOrder = sphereOrder;
          if (this.yellowSphereMat) this.yellowSphereMat.depthTest = true;
        }
        if (this.yellowCoronaMesh) {
          this.yellowCoronaMesh.renderOrder = coronaOrder;
        }

        // Audio-reactive pulsing on the radiant red point light (follows the cube in depth)
        if (this.cubePointLight) {
          this.cubePointLight.position.set(hoverX, hoverY, currentCubeZ);
          this.cubePointLight.intensity = (15.0 + audioKick * 8.0 + pulse * 4.0) * easeCube;
        }

        if (this.heroCubeMat) {
          this.heroCubeMat.uniforms.u_time.value = globalTime;
          this.heroCubeMat.uniforms.u_audioKick.value = audioKick;
          this.heroCubeMat.uniforms.u_pulse.value = pulse;
        }

        this.heroCubeMesh.rotation.x = dtFromFlash * 1.35;
        this.heroCubeMesh.rotation.y = dtFromFlash * 1.85;
        this.heroCubeMesh.rotation.z = dtFromFlash * 0.95;

        // ----------------------------------------------------
        // 7. ORBITING BLUE ENERGY LIGHT ORB (Spawns at dtFromFlash >= 4.0, ~121.0s)
        // ----------------------------------------------------
        let blueIntensity = 0.0;
        if (this.blueSphereMesh && this.blueSphereMat && this.bluePointLight && this.blueCoronaMesh && this.blueCoronaMat) {
          if (dtFromFlash >= 4.0) {
            const tBlue = Math.min((dtFromFlash - 4.0) / 1.2, 1.0);
            const scaleBlue = tBlue * tBlue * (3.0 - 2.0 * tBlue);
            blueIntensity = scaleBlue;
            this.blueSphereMesh.scale.set(scaleBlue, scaleBlue, scaleBlue);

            // Inclined 3D orbit around the moving red cube:
            // Radius 1.52: comfortably clears the cube corners (0.99) with >50cm clearance and stays well inside walls (X max 1.82 < 2.45)
            const orbitAngleBlue = (dtFromFlash - 4.0) * 2.1;
            bx = hoverX + Math.cos(orbitAngleBlue) * 1.52;
            by = hoverY + Math.sin(orbitAngleBlue) * 0.68;
            bz = currentCubeZ + Math.sin(orbitAngleBlue) * 1.10;

            this.blueSphereMesh.position.set(bx, by, bz);
            this.bluePointLight.position.set(bx, by, bz);
            this.bluePointLight.intensity = (15.0 + audioKick * 7.5 + pulse * 3.5) * scaleBlue;

            // Corona billboard flare oriented to camera:
            this.blueCoronaMesh.position.set(bx, by, bz);
            this.blueCoronaMesh.quaternion.copy(camera.quaternion);
            this.blueCoronaMesh.scale.set(scaleBlue, scaleBlue, scaleBlue);
            this.blueCoronaMat.uniforms.u_intensity.value = scaleBlue * (1.0 + audioKick * 0.45);

            this.blueSphereMat.uniforms.u_time.value = globalTime;
            this.blueSphereMat.uniforms.u_audioKick.value = audioKick;
            this.blueSphereMat.uniforms.u_pulse.value = pulse;

            // Beleuchtet den Cube in Echtzeit:
            if (this.heroCubeMat) {
              this.heroCubeMat.uniforms.u_blueOrbPos.value.set(bx, by, bz);
              this.heroCubeMat.uniforms.u_blueOrbIntensity.value = blueIntensity;
            }
          } else {
            this.blueSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.blueCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.bluePointLight.intensity = 0.0;
            if (this.heroCubeMat) this.heroCubeMat.uniforms.u_blueOrbIntensity.value = 0.0;
          }
        }

        // ----------------------------------------------------
        // 8. ORBITING GREEN ENERGY LIGHT ORB (Spawns at dtFromFlash >= 7.2, ~124.2s)
        // ----------------------------------------------------
        if (this.greenSphereMesh && this.greenSphereMat && this.greenPointLight && this.greenCoronaMesh && this.greenCoronaMat) {
          if (dtFromFlash >= 7.2) {
            const tGreen = Math.min((dtFromFlash - 7.2) / 1.2, 1.0);
            const scaleGreen = tGreen * tGreen * (3.0 - 2.0 * tGreen);
            greenIntensity = scaleGreen;
            this.greenSphereMesh.scale.set(scaleGreen, scaleGreen, scaleGreen);

            // Counter-inclined 3D orbit around the moving red cube:
            // Radius 1.56: generous distance from cube and ample safety clearance to tunnel walls (X max 1.86 < 2.45) and floor
            const orbitAngleGreen = (dtFromFlash - 7.2) * -1.85 + 1.6;
            gx = hoverX + Math.cos(orbitAngleGreen) * 1.56;
            gy = hoverY + Math.sin(orbitAngleGreen + 0.8) * 0.70;
            gz = currentCubeZ + Math.sin(orbitAngleGreen) * -1.15;

            this.greenSphereMesh.position.set(gx, gy, gz);
            this.greenPointLight.position.set(gx, gy, gz);
            this.greenPointLight.intensity = (14.0 + audioKick * 7.0 + pulse * 3.5) * scaleGreen;

            // Corona billboard flare oriented to camera:
            this.greenCoronaMesh.position.set(gx, gy, gz);
            this.greenCoronaMesh.quaternion.copy(camera.quaternion);
            this.greenCoronaMesh.scale.set(scaleGreen, scaleGreen, scaleGreen);
            this.greenCoronaMat.uniforms.u_intensity.value = scaleGreen * (1.0 + audioKick * 0.45);

            this.greenSphereMat.uniforms.u_time.value = globalTime;
            this.greenSphereMat.uniforms.u_audioKick.value = audioKick;
            this.greenSphereMat.uniforms.u_pulse.value = pulse;

            // Beleuchtet den Cube in Echtzeit:
            if (this.heroCubeMat) {
              this.heroCubeMat.uniforms.u_greenOrbPos.value.set(gx, gy, gz);
              this.heroCubeMat.uniforms.u_greenOrbIntensity.value = greenIntensity;
            }
          } else {
            this.greenSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.greenCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.greenPointLight.intensity = 0.0;
            if (this.heroCubeMat) this.heroCubeMat.uniforms.u_greenOrbIntensity.value = 0.0;
          }
        }

        // ----------------------------------------------------
        // 8b. ORBITING YELLOW / GOLD ENERGY LIGHT ORB (Spawns at dtFromFlash >= 5.5, ~122.5s)
        // Dritter leuchtender Plasma-Orb!
        // ----------------------------------------------------
        if (this.yellowSphereMesh && this.yellowSphereMat && this.yellowPointLight && this.yellowCoronaMesh && this.yellowCoronaMat) {
          if (dtFromFlash >= 5.5) {
            const tYellow = Math.min((dtFromFlash - 5.5) / 1.2, 1.0);
            const scaleYellow = tYellow * tYellow * (3.0 - 2.0 * tYellow);
            yellowIntensity = scaleYellow;
            this.yellowSphereMesh.scale.set(scaleYellow, scaleYellow, scaleYellow);

            // Gyroscopic 3D orbit around the moving red cube:
            // Radius 1.54: optimaler Abstand zu Würfel und Wänden
            const orbitAngleYellow = (dtFromFlash - 5.5) * 2.35 + 2.4;
            yx = hoverX + Math.sin(orbitAngleYellow) * 1.54;
            yy = hoverY + Math.cos(orbitAngleYellow) * 0.72;
            yz = currentCubeZ + Math.sin(orbitAngleYellow * 1.5) * 1.12;

            this.yellowSphereMesh.position.set(yx, yy, yz);
            this.yellowPointLight.position.set(yx, yy, yz);
            this.yellowPointLight.intensity = (15.0 + audioKick * 7.5 + pulse * 3.5) * scaleYellow;

            // Corona billboard flare oriented to camera:
            this.yellowCoronaMesh.position.set(yx, yy, yz);
            this.yellowCoronaMesh.quaternion.copy(camera.quaternion);
            this.yellowCoronaMesh.scale.set(scaleYellow, scaleYellow, scaleYellow);
            this.yellowCoronaMat.uniforms.u_intensity.value = scaleYellow * (1.0 + audioKick * 0.45);

            this.yellowSphereMat.uniforms.u_time.value = globalTime;
            this.yellowSphereMat.uniforms.u_audioKick.value = audioKick;
            this.yellowSphereMat.uniforms.u_pulse.value = pulse;

            // Beleuchtet den Cube mit warmem Gold-Licht in Echtzeit:
            if (this.heroCubeMat) {
              this.heroCubeMat.uniforms.u_yellowOrbPos.value.set(yx, yy, yz);
              this.heroCubeMat.uniforms.u_yellowOrbIntensity.value = yellowIntensity;
            }
          } else {
            this.yellowSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.yellowCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
            this.yellowPointLight.intensity = 0.0;
            if (this.heroCubeMat) this.heroCubeMat.uniforms.u_yellowOrbIntensity.value = 0.0;
          }
        }
      } else {
        // Kept continuously alive in the render pipeline with micro-scale (zero draw cost, 0 recompilation)
        this.heroCubeGroup.scale.set(0.0001, 0.0001, 0.0001);
        this.heroCubeGroup.position.set(0, 0, this.cameraZ - 35.0);
        if (this.cubePointLight) this.cubePointLight.intensity = 0.0;
        if (this.blueSphereMesh) this.blueSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.blueCoronaMesh) this.blueCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.bluePointLight) this.bluePointLight.intensity = 0.0;
        if (this.greenSphereMesh) this.greenSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.greenCoronaMesh) this.greenCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.greenPointLight) this.greenPointLight.intensity = 0.0;
        if (this.yellowSphereMesh) this.yellowSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.yellowCoronaMesh) this.yellowCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
        if (this.yellowPointLight) this.yellowPointLight.intensity = 0.0;
        if (this.heroCubeMat) {
          this.heroCubeMat.uniforms.u_blueOrbIntensity.value = 0.0;
          this.heroCubeMat.uniforms.u_greenOrbIntensity.value = 0.0;
          this.heroCubeMat.uniforms.u_yellowOrbIntensity.value = 0.0;
        }
      }
    }

    // ====================================================
    // 9. 3D TUNNEL GREETINGS: SNARE-DRUM SYNCHRONISIERTES VORBEIFLITZEN!
    // Sample-akkurate Snaredrum-Timestamps der Synthek-Audio-Spur nach dem 117.0s-Drop:
    // Jeder Name gleitet majestätisch heran, steht im Fokus, und schießt
    // EXAKT AUF DEN SNARE-DRUM-SCHLAG am Betrachter vorbei in die Kamera!
    // ====================================================
    if (this.greetingsGroup && this.greetingCards.length > 0 && this.greetingCardMats.length > 0) {
      const tunnelSnareTimestamps = [
        12.684, // Card 0: "GREETINGS TO" - Genau 3/4s nach Cube-Flyby
        14.017, // Card 1: "CHAINSAW"
        15.351, // Card 2: "CHEFKOCH"
        16.684, // Card 3: "COMPILER"
        18.017, // Card 4: "ROBOCOP"
        19.351, // Card 5: "UNLOCK"
        20.684  // Card 6: "THANK YOU FOR ALL"
      ];

      const firstSpawn = tunnelSnareTimestamps[0] - 1.8;
      const lastExit = tunnelSnareTimestamps[tunnelSnareTimestamps.length - 1] + 0.35;

      if (dtFromFlash >= firstSpawn && dtFromFlash <= lastExit) {
        this.greetingsGroup.visible = true;

        let maxSnareFlare = 0.0;

        for (let i = 0; i < this.greetingCards.length; i++) {
          const card = this.greetingCards[i];
          const mat = this.greetingCardMats[i];
          const hitTime = tunnelSnareTimestamps[i];

          const approachStart = hitTime - 1.8;
          const flybyEnd = hitTime + 0.35;

          if (dtFromFlash >= approachStart && dtFromFlash <= flybyEnd) {
            card.visible = true;

            let currentZ: number;
            let alpha = 1.0;
            let flare = 0.0;
            let scaleMult = 1.0;

            if (dtFromFlash < hitTime) {
              // --- PHASE 1: HERANGLEITEN & IM FOKUS SCHWEBEN ---
              // Von Z = cameraZ - 45.0 bis Z = cameraZ - 3.5m vor die Kamera
              const tApproach = (dtFromFlash - approachStart) / 1.55;
              const easeApproach = 1.0 - Math.pow(1.0 - Math.min(1.0, Math.max(0.0, tApproach)), 3.0);
              currentZ = (this.cameraZ - 45.0) + 41.5 * easeApproach;

              alpha = Math.min(1.0, (dtFromFlash - approachStart) / 0.40);
              scaleMult = 1.0 + Math.sin((dtFromFlash - approachStart) * 3.0) * 0.03;
            } else {
              // --- PHASE 2: EXACT SNARE HIT! VORBEIFLITZEN AM ZUSCHAUER! ---
              // Genau auf den Snaredrum-Schlag beschleunigt das Wort explosionsartig
              // an der Kamera vorbei nach hinten!
              const tFlyby = (dtFromFlash - hitTime) / 0.32;
              const easeFlyby = Math.pow(Math.min(1.0, Math.max(0.0, tFlyby)), 2.2);

              currentZ = (this.cameraZ - 3.5) + easeFlyby * 15.5;

              // Optischer Flare-Blitz direkt auf dem Snaredrum-Hit:
              flare = Math.exp(-tFlyby * 5.0) * 1.85;
              scaleMult = 1.0 + easeFlyby * 1.8;
              alpha = Math.max(0.0, 1.0 - Math.pow(tFlyby, 1.8));

              maxSnareFlare = Math.max(maxSnareFlare, flare);
            }

            // Organisches Schweben im Zentrum:
            const currentY = -0.15 + Math.sin(globalTime * 2.5 + i) * 0.03;
            const currentX = Math.sin(globalTime * 1.5 + i * 0.7) * 0.04;
            card.position.set(currentX, currentY, currentZ);
            card.scale.set(scaleMult, scaleMult, 1.0);

            if (alpha > activeGreetingAlpha) {
              activeGreetingAlpha = alpha;
              activeGreetingZ = currentZ;
            }

            mat.uniforms.u_alpha.value = alpha;
            mat.uniforms.u_distFog.value = 1.0;
            mat.uniforms.u_audioKick.value = audioKick + flare * 0.8;
            mat.uniforms.u_pulse.value = pulse + flare * 0.5;
          } else {
            card.visible = false;
            mat.uniforms.u_alpha.value = 0.0;
          }
        }

        if (this.greetingsLight) {
          this.greetingsLight.position.set(0, 0, this.cameraZ - 4.0);
          this.greetingsLight.intensity = 6.0 + audioKick * 6.0 + maxSnareFlare * 18.0;
        }
      } else {
        this.greetingsGroup.visible = false;
        for (const mat of this.greetingCardMats) {
          mat.uniforms.u_alpha.value = 0.0;
        }
        if (this.greetingsLight) this.greetingsLight.intensity = 0.0;
      }
    }

    // Update real-time reflections on panoramic glass observation windows:
    if (this.windowMat) {
      this.windowMat.uniforms.u_time.value = globalTime;
      this.windowMat.uniforms.u_audioKick.value = audioKick;
      this.windowMat.uniforms.u_pulse.value = pulse;
      this.windowMat.uniforms.u_cubePos.value.set(hoverX, hoverY, currentCubeZ);
      this.windowMat.uniforms.u_cubeIntensity.value = (isCubeActive && cubeScale > 0.05) ? 1.0 : 0.0;
      this.windowMat.uniforms.u_blueOrbPos.value.set(bx, by, bz);
      this.windowMat.uniforms.u_blueOrbIntensity.value = blueIntensity;
      this.windowMat.uniforms.u_greenOrbPos.value.set(gx, gy, gz);
      this.windowMat.uniforms.u_greenOrbIntensity.value = greenIntensity;
      this.windowMat.uniforms.u_yellowOrbPos.value.set(yx, yy, yz);
      this.windowMat.uniforms.u_yellowOrbIntensity.value = yellowIntensity;
      this.windowMat.uniforms.u_greetingsPos.value.set(0.0, -0.15, activeGreetingZ);
      this.windowMat.uniforms.u_greetingsAlpha.value = activeGreetingAlpha;
    }
    if (this.heroCubeMat) {
      this.heroCubeMat.uniforms.u_greetingsPos.value.set(0.0, -0.15, activeGreetingZ);
      this.heroCubeMat.uniforms.u_greetingsAlpha.value = activeGreetingAlpha;
    }
  }

  public prepareWarmup(): void {
    this.setVisible(true);
    if (this.heroCubeGroup) {
      this.heroCubeGroup.visible = true;
      this.heroCubeGroup.scale.set(1.0, 1.0, 1.0);
      this.heroCubeGroup.position.set(0, 0, -22.0);
    }
    if (this.heroCubeMesh) {
      this.heroCubeMesh.visible = true;
    }
    if (this.cubePointLight) {
      this.cubePointLight.intensity = 15.0;
      this.cubePointLight.position.set(0, 0, -22.0);
    }
    if (this.blueSphereMesh) {
      this.blueSphereMesh.visible = true;
      this.blueSphereMesh.scale.set(1.0, 1.0, 1.0);
    }
    if (this.greenSphereMesh) {
      this.greenSphereMesh.visible = true;
      this.greenSphereMesh.scale.set(1.0, 1.0, 1.0);
    }
    if (this.greetingsGroup) this.greetingsGroup.visible = true;
    for (let i = 0; i < this.greetingCards.length; i++) {
      this.greetingCards[i].visible = true;
      this.greetingCards[i].position.set(0, -0.15, -25.0 - i * 15.0);
    }
    for (const mat of this.greetingCardMats) {
      mat.uniforms.u_alpha.value = 1.0;
      mat.uniforms.u_distFog.value = 1.0;
    }
    if (this.cosmicSkyMesh) this.cosmicSkyMesh.visible = true;
    if (this.outerStarsMesh) this.outerStarsMesh.visible = true;
    if (this.outerStarPointsMesh) this.outerStarPointsMesh.visible = true;
  }

  public setLanguage(lang: 'de' | 'en'): void {
    const list = lang === 'en' ? this.greetingCardTexturesEN : this.greetingCardTexturesDE;
    for (let i = 0; i < this.greetingCardMats.length; i++) {
      if (list[i]) {
        this.greetingCardMats[i].uniforms.u_texture.value = list[i];
      }
    }
  }

  public setVisible(visible: boolean): void {
    if (this.isVisible === visible) return;
    this.isVisible = visible;
    this.tunnelGroup.visible = visible;
    this.cosmicGroup.visible = visible;
    if (this.cosmicSkyMesh) this.cosmicSkyMesh.visible = visible;
    if (this.outerStarsMesh) this.outerStarsMesh.visible = visible;
    if (this.outerStarPointsMesh) this.outerStarPointsMesh.visible = visible;
    if (this.heroCubeGroup) this.heroCubeGroup.visible = true;

    // Atmospheric depth fog: seamlessly dissolves the far end of the corridor into deep cosmic space!
    // No more visible cut-off or abrupt hole at the end of the tunnel!
    if (visible) {
      this.scene.fog = new THREE.Fog(0x010308, 90.0, 180.0);
    } else {
      this.scene.fog = null;
    }
  }

  public reset(): void {
    this.setVisible(false);
    this.cosmicGroup.visible = false;
    this.tunnelFog.near = 90.0;
    this.tunnelFog.far = 180.0;
    this.scene.fog = null;
    this.cameraZ = 0;
    this.lastUpdateTime = 0;
    this.tunnelGroup.scale.set(1.0, 1.0, 1.0);
    this.tunnelGroup.position.set(0, 0, 0);
    if (this.cosmicSkyMesh) this.cosmicSkyMesh.visible = false;
    if (this.heroCubeGroup) {
      this.heroCubeGroup.visible = true;
      this.heroCubeGroup.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.cubePointLight) {
      this.cubePointLight.intensity = 0.0;
    }
    if (this.blueSphereMesh) {
      this.blueSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.blueCoronaMesh) {
      this.blueCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.bluePointLight) {
      this.bluePointLight.intensity = 0.0;
    }
    if (this.greenSphereMesh) {
      this.greenSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.greenCoronaMesh) {
      this.greenCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.greenPointLight) {
      this.greenPointLight.intensity = 0.0;
    }
    if (this.yellowSphereMesh) {
      this.yellowSphereMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.yellowCoronaMesh) {
      this.yellowCoronaMesh.scale.set(0.0001, 0.0001, 0.0001);
    }
    if (this.yellowPointLight) {
      this.yellowPointLight.intensity = 0.0;
    }
    if (this.heroCubeMat) {
      this.heroCubeMat.uniforms.u_blueOrbIntensity.value = 0.0;
      this.heroCubeMat.uniforms.u_greenOrbIntensity.value = 0.0;
      this.heroCubeMat.uniforms.u_yellowOrbIntensity.value = 0.0;
      this.heroCubeMat.uniforms.u_greetingsAlpha.value = 0.0;
      this.heroCubeMat.depthTest = true;
    }
    if (this.windowMat) {
      this.windowMat.uniforms.u_cubeIntensity.value = 0.0;
      this.windowMat.uniforms.u_blueOrbIntensity.value = 0.0;
      this.windowMat.uniforms.u_greenOrbIntensity.value = 0.0;
      this.windowMat.uniforms.u_yellowOrbIntensity.value = 0.0;
      this.windowMat.uniforms.u_greetingsAlpha.value = 0.0;
    }
    if (this.heroCubeMesh) this.heroCubeMesh.renderOrder = 600;
    if (this.blueSphereMat) this.blueSphereMat.depthTest = true;
    if (this.blueCoronaMat) this.blueCoronaMat.depthTest = true;
    if (this.blueSphereMesh) this.blueSphereMesh.renderOrder = 630;
    if (this.blueCoronaMesh) this.blueCoronaMesh.renderOrder = 635;
    if (this.greenSphereMat) this.greenSphereMat.depthTest = true;
    if (this.greenCoronaMat) this.greenCoronaMat.depthTest = true;
    if (this.greenSphereMesh) this.greenSphereMesh.renderOrder = 630;
    if (this.greenCoronaMesh) this.greenCoronaMesh.renderOrder = 635;
    if (this.yellowSphereMat) this.yellowSphereMat.depthTest = true;
    if (this.yellowCoronaMat) this.yellowCoronaMat.depthTest = true;
    if (this.yellowSphereMesh) this.yellowSphereMesh.renderOrder = 630;
    if (this.yellowCoronaMesh) this.yellowCoronaMesh.renderOrder = 635;
    if (this.greetingsGroup) this.greetingsGroup.visible = false;
    for (const card of this.greetingCards) card.visible = false;
    for (const mat of this.greetingCardMats) mat.uniforms.u_alpha.value = 0.0;
    if (this.greetingsLight) this.greetingsLight.intensity = 0.0;
    for (let s = 0; s < this.numSegments; s++) {
      this.segmentGroups[s].position.z = -s * this.segmentLength;
      this.segmentGroups[s].visible = true;
    }
    if (this.exitPortalGroup) this.exitPortalGroup.visible = true;
    if (this.exitFlashMesh) this.exitFlashMesh.visible = false;
    if (this.exitFlashMat) this.exitFlashMat.uniforms.u_alpha.value = 0.0;

    // Reset outer cosmic stars immediately around camera
    this.recenterStars(0);
    if (this.outerStarsMesh) this.outerStarsMesh.visible = true;
    if (this.outerStarPointsMesh) this.outerStarPointsMesh.visible = true;
    if (this.cosmicSkyMat) this.cosmicSkyMat.uniforms.u_skyFade.value = 1.0;
    if (this.outerStarPointsMat) this.outerStarPointsMat.uniforms.u_fade.value = 1.0;
    if (this.starLineMat) this.starLineMat.opacity = 1.0;
  }

  public dispose(): void {
    this.setVisible(false);
    this.scene.fog = null;
    if (this.cosmicSkyMesh) {
      this.cosmicGroup.remove(this.cosmicSkyMesh);
      this.cosmicSkyMesh.geometry.dispose();
      this.cosmicSkyMat?.dispose();
    }
    if (this.outerStarsMesh) {
      this.cosmicGroup.remove(this.outerStarsMesh);
      this.outerStarsGeo?.dispose();
    }
    if (this.outerStarPointsMesh) {
      this.cosmicGroup.remove(this.outerStarPointsMesh);
      this.outerStarPointsGeo?.dispose();
      this.outerStarPointsMat?.dispose();
    }
    if (this.cubePointLight) {
      this.heroCubeGroup?.remove(this.cubePointLight);
      this.cubePointLight.dispose();
    }
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const tex of this.textures) tex.dispose();
    this.geometries = [];
    this.materials = [];
    this.textures = [];
    this.scene.remove(this.cosmicGroup);
    this.scene.remove(this.tunnelGroup);
  }

  // =========================================================================
  // High-Resolution Procedural PBR Texture Generators
  // =========================================================================

  /**
   * Panoramic Space Window Texture for Left & Right Walls (1024x1024):
   * 100% continuous and seamless horizontally across all segments ("durchgehend")!
   * Crystal-clear smoked space glass with continuous horizontal glowing neon light rails,
   * top/bottom structural mounting sills, and crisp architectural glass glares.
   */
  private createSideWindowTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // 1. Crystal-clear transparent glass base with subtle azure space tint
    ctx.clearRect(0, 0, 1024, 1024);
    ctx.fillStyle = 'rgba(6, 16, 32, 0.04)';
    ctx.fillRect(0, 0, 1024, 1024);

    // 2. Top and Bottom Structural Mounting Rails (horizontal sills holding the glass)
    // Spans 0 to 1024 horizontally - NO vertical borders on left or right!
    ctx.fillStyle = '#161c26';
    ctx.fillRect(0, 0, 1024, 26);
    ctx.fillRect(0, 998, 1024, 26);

    ctx.strokeStyle = '#4e627d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(1024, 26);
    ctx.moveTo(0, 998);
    ctx.lineTo(1024, 998);
    ctx.stroke();

    // 3. Subtle vertical structural dividing mullions inside the pane
    const dividers = [341, 682];
    for (const dx of dividers) {
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#1b222c';
      ctx.beginPath();
      ctx.moveTo(dx, 26);
      ctx.lineTo(dx, 998);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#627999';
      ctx.beginPath();
      ctx.moveTo(dx, 26);
      ctx.lineTo(dx, 998);
      ctx.stroke();
    }

    // 4. Continuous Glowing White Light Strips across the glass:
    // Runs seamlessly from X = 0 to X = 1024 so they never break between segments!
    const rails = [440, 512, 584];
    for (const ry of rails) {
      // Dark support rail frame
      ctx.fillStyle = '#101318';
      ctx.fillRect(0, ry - 4, 1024, 34);

      // Radiant White Bloom aura
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(0, ry - 1, 1024, 28);

      // Intense Pure White Glowing Core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, ry + 2, 1024, 22);
    }

    // 5. Crisp diagonal glass glare streaks
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(-200, 1200);
    ctx.lineTo(800, -200);
    ctx.moveTo(200, 1400);
    ctx.lineTo(1200, 400);
    ctx.stroke();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.textures.push(tex);
    return tex;
  }

  /**
   * Panoramic Smoked Space Glass Viewport Texture for Upper Bevels (512x512)
   */
  private createGlassViewportTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Ultra-transparent tinted glass base
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(8, 18, 34, 0.08)';
    ctx.fillRect(0, 0, 512, 512);

    // Top and bottom mounting sills (horizontal only, continuous in Z)
    ctx.fillStyle = '#1e2634';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 496, 512, 16);

    ctx.strokeStyle = '#4e627d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(512, 16);
    ctx.moveTo(0, 496);
    ctx.lineTo(512, 496);
    ctx.stroke();

    // Central cross-truss divider inside the viewport
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#222a36';
    ctx.beginPath();
    ctx.moveTo(256, 16);
    ctx.lineTo(256, 496);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Realistic Industrial Steel Walkway Floor (1024x1024)
   */
  private createFloorTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#8e96a2';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 24000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const val = Math.floor(110 + Math.random() * 65);
      ctx.fillStyle = `rgba(${val}, ${val}, ${val}, 0.12)`;
      ctx.fillRect(x, y, Math.random() * 8 + 1, 1.5);
    }

    ctx.save();
    ctx.strokeStyle = '#5a626e';
    ctx.fillStyle = '#b0b8c4';
    ctx.lineWidth = 2.5;

    const treadSpacing = 32;
    for (let y = 32; y < 1024; y += treadSpacing) {
      for (let x = 140; x < 884; x += treadSpacing) {
        const offset = ((y / treadSpacing) % 2) * (treadSpacing * 0.5);
        const px = x + offset;
        if (px >= 140 && px <= 880) {
          ctx.beginPath();
          ctx.ellipse(px, y, 7, 3, Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(px + 10, y + 10, 7, 3, -Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // Hazard caution stripes
    const stripeW = 48;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 120, 1024);
    ctx.clip();
    for (let y = -200; y < 1200; y += stripeW * 2) {
      ctx.fillStyle = '#e6a100';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(120, y + 120);
      ctx.lineTo(120, y + 120 + stripeW);
      ctx.lineTo(0, y + stripeW);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1c1e22';
      ctx.beginPath();
      ctx.moveTo(0, y + stripeW);
      ctx.lineTo(120, y + 120 + stripeW);
      ctx.lineTo(120, y + 120 + stripeW * 2);
      ctx.lineTo(0, y + stripeW * 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(904, 0, 120, 1024);
    ctx.clip();
    for (let y = -200; y < 1200; y += stripeW * 2) {
      ctx.fillStyle = '#e6a100';
      ctx.beginPath();
      ctx.moveTo(904, y);
      ctx.lineTo(1024, y - 120);
      ctx.lineTo(1024, y - 120 + stripeW);
      ctx.lineTo(904, y + stripeW);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1c1e22';
      ctx.beginPath();
      ctx.moveTo(904, y + stripeW);
      ctx.lineTo(1024, y - 120 + stripeW);
      ctx.lineTo(1024, y - 120 + stripeW * 2);
      ctx.lineTo(904, y + stripeW * 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = '#22262c';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 1000, 1000);
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(1024, 512);
    ctx.stroke();

    ctx.strokeStyle = '#c5cdd8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 515);
    ctx.lineTo(1024, 515);
    ctx.stroke();

    const boltRows = [48, 480, 544, 976];
    for (const by of boltRows) {
      for (let bx = 135; bx < 900; bx += 180) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.beginPath();
        ctx.arc(bx + 2, by + 2, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5c6470';
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#dbe2ec';
        ctx.beginPath();
        ctx.arc(bx - 1.5, by - 1.5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const aoGrad = ctx.createLinearGradient(0, 0, 1024, 0);
    aoGrad.addColorStop(0, 'rgba(10, 12, 16, 0.7)');
    aoGrad.addColorStop(0.14, 'rgba(0, 0, 0, 0)');
    aoGrad.addColorStop(0.86, 'rgba(0, 0, 0, 0)');
    aoGrad.addColorStop(1, 'rgba(10, 12, 16, 0.7)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Floor Bump Map (1024x1024)
   */
  private createFloorBumpMap(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = '#ffffff';
    const treadSpacing = 32;
    for (let y = 32; y < 1024; y += treadSpacing) {
      for (let x = 140; x < 884; x += treadSpacing) {
        const offset = ((y / treadSpacing) % 2) * (treadSpacing * 0.5);
        const px = x + offset;
        if (px >= 140 && px <= 880) {
          ctx.beginPath();
          ctx.ellipse(px, y, 7, 3, Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.ellipse(px + 10, y + 10, 7, 3, -Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.strokeStyle = '#101010';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(1024, 512);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    const boltRows = [48, 480, 544, 976];
    for (const by of boltRows) {
      for (let bx = 135; bx < 900; bx += 180) {
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Floor Roughness Map (1024x1024)
   */
  private createFloorRoughnessMap(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = '#aaaaaa';
    ctx.fillRect(0, 0, 120, 1024);
    ctx.fillRect(904, 0, 120, 1024);

    ctx.strokeStyle = '#bbbbbb';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 1000, 1000);
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(1024, 512);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Heavy Cast-Iron Drainage Grate (512x1024)
   */
  private createGrateTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#181a1e';
    ctx.fillRect(0, 0, 512, 1024);

    const slotCount = 36;
    const slotH = 1024 / slotCount;
    for (let s = 0; s < slotCount; s++) {
      const y = s * slotH;

      ctx.fillStyle = '#040507';
      ctx.fillRect(36, y + 6, 440, slotH - 12);

      ctx.fillStyle = '#6a7280';
      ctx.fillRect(36, y, 440, 6);

      ctx.fillStyle = '#c0c8d4';
      ctx.fillRect(36, y + 1, 440, 2);

      ctx.fillStyle = '#0e1014';
      ctx.fillRect(36, y + 6, 440, 3);
    }

    ctx.fillStyle = '#2d323b';
    ctx.fillRect(0, 0, 32, 1024);
    ctx.fillRect(480, 0, 32, 1024);

    for (let y = 64; y < 1024; y += 128) {
      ctx.fillStyle = '#7a8494';
      ctx.beginPath();
      ctx.arc(16, y, 5, 0, Math.PI * 2);
      ctx.arc(496, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Grate Bump Map (512x1024)
   */
  private createGrateBumpMap(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#606060';
    ctx.fillRect(0, 0, 512, 1024);

    const slotCount = 36;
    const slotH = 1024 / slotCount;
    for (let s = 0; s < slotCount; s++) {
      const y = s * slotH;
      ctx.fillStyle = '#000000';
      ctx.fillRect(36, y + 6, 440, slotH - 12);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36, y, 440, 6);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Ceiling dark steel composite texture.
   */
  private createCeilingTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#16191f';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#0b0d10';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 492);

    ctx.strokeStyle = '#2d333d';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 472, 472);

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Overhead recessed industrial light fixture.
   */
  private createCeilingLightTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#22262e';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#0d0f12';
    ctx.fillRect(24, 24, 464, 464);

    const radGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 220);
    radGrad.addColorStop(0, '#ffffff');
    radGrad.addColorStop(0.5, '#fff6e4');
    radGrad.addColorStop(0.85, '#e4eef8');
    radGrad.addColorStop(1, '#98b0c8');
    ctx.fillStyle = radGrad;
    ctx.fillRect(36, 36, 440, 440);

    ctx.fillStyle = 'rgba(50, 60, 75, 0.25)';
    for (let x = 40; x < 470; x += 24) {
      ctx.fillRect(x, 36, 6, 440);
    }

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Bulkhead arch portal texture with bright beveled rim highlights.
   */
  private createArchTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1c2026';
    ctx.fillRect(0, 0, 512, 512);

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.18, '#b0bccb');
    grad.addColorStop(0.45, '#3b434e');
    grad.addColorStop(0.82, '#1c2026');
    grad.addColorStop(1, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fillRect(16, 16, 480, 480);

    ctx.fillStyle = '#22252a';
    const bolts = [[40, 40], [472, 40], [40, 472], [472, 472]];
    for (const [bx, by] of bolts) {
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Iconic Demoscene Red Cube Chassis Texture (512x512)
   */
  private createBlackCubeTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Rich, deep demoscene ruby red radial gradient
    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 320);
    grad.addColorStop(0, '#ff1f45');
    grad.addColorStop(0.60, '#d8002b');
    grad.addColorStop(1, '#7a0016');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle brushed metallic highlights
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = 'rgba(255, 140, 170, 0.14)';
      ctx.fillRect(x, y, Math.random() * 12 + 2, 1);
    }

    // Glowing inset bevel border
    ctx.strokeStyle = 'rgba(255, 180, 205, 0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.fillStyle = '#b50022';
    ctx.fillRect(24, 24, 464, 464);

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }

  /**
   * Black Cube Bump Map (512x512)
   */
  private createBlackCubeBumpMap(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(10, 10, 492, 492);

    ctx.fillStyle = '#404040';
    ctx.fillRect(24, 24, 464, 464);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 476, 476);

    const tex = new THREE.CanvasTexture(canvas);
    this.textures.push(tex);
    return tex;
  }
}
