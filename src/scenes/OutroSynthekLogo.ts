import * as THREE from 'three';

interface DiskLetter {
  char: string;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  targetX: number;
  targetY: number;
  slamTime: number;
}

/**
 * OutroSynthekLogo - Demoscene Finale with Synthek Logo, Amiga Floppy (InsertDisc2.png) & Kinetic Tilt Departure
 * 
 * Timeline:
 * - 165.00s (GENAU 2 Min 45 Sek): Das grosse SynthekLogo.png blendet explosionsartig ein und wabbelt/federt
 *   wie weiches Gummi (Squash & Stretch Damped Harmonic Oscillator + elastische Vertex-Wellen).
 * - 165.00s - 167.80s: Steht still, majestätisch und perfekt lesbar im Raum.
 * - 167.80s - 169.80s: Blendet langsam und geschmeidig wieder aus ("langsam wieder ausblenden").
 * - 169.80s - 170.65s: Der Screen ist komplett frei für den finalen Knalleffekt ("Screen frei für die Diskette")!
 * - 170.65s (Der finale Schlag des Songs):
 *   Die originale Amiga-Diskette (/textures/InsertDisc2.png) schlägt in 100% farbechter Originalhelligkeit ein,
 *   mit hellem Flash und dem authentischen Gummi-Wobble / Squash & Stretch Bounce!
 * - 170.82s - 171.85s: Der Schriftzug "PLEASE INSERT DISK 2" schlägt kinetisch Buchstabe für Buchstabe
 *   auf den weissen Bereich der Diskette ein (Zeile 1: "PLEASE INSERT", Zeile 2: "DISK 2").
 * - 171.85s - 173.80s: Gut 2 Sekunden lang bleiben Diskette und Text VOLLSTÄNDIG OPAK und lesbar im Raum stehen!
 * - 173.80s - 174.30s: Der Text auf der Diskette fadet sanft aus.
 * - 174.10s - 175.90s: Die Diskette selbst stellt sich halbschräg in den 3D-Raum (wie "Worlds First AI Demo"
 *   mit ca. 48° Neigung) und verschwindet nach hinten in die endlose kosmische Tiefe, während sie solide bleibt!
 * - Ab 175.90s: Der Bildschirm ist vollständig schwarz, AUSSER die Cinemascope-Balken (DIE BLEIBEN!).
 */
export class OutroSynthekLogo {
  private camera: THREE.Camera;

  // 1. Synthek Logo (erscheint genau bei 2 Min 45 Sek = 165.00s)
  private logoMesh: THREE.Mesh | null = null;
  private logoMaterial: THREE.ShaderMaterial | null = null;
  private logoTexture: THREE.Texture | null = null;
  private logoGeometry: THREE.PlaneGeometry | null = null;

  // 2. Amiga Floppy Disk / InsertDisc2.png (erscheint auf dem finalen Schlag = 170.65s)
  private discMesh: THREE.Mesh | null = null;
  private discMaterial: THREE.ShaderMaterial | null = null;
  private discTexture: THREE.Texture | null = null;
  private discGeometry: THREE.PlaneGeometry | null = null;

  // 3. Kinetischer Schriftzug "PLEASE INSERT DISK 2" auf dem weissen Bereich der Diskette
  private labelGroup: THREE.Group | null = null;
  private diskLetters: DiskLetter[] = [];
  private letterGeometries: THREE.BufferGeometry[] = [];
  private letterMaterials: THREE.Material[] = [];
  private letterTextures: THREE.Texture[] = [];

  // Abmessungen vor der Kamera bei z = -4.8 (hinter den Cinemascope-Balken [renderOrder 9999])
  // 1024 x 295 -> Aspect 3.471
  private readonly logoWidth = 3.6;
  private readonly logoHeight = 3.6 / (1024 / 295);

  private readonly discSize = 2.30; // 1024x1024 quadratisch

  // Zeitstempel exakt nach Nutzerwunsch
  public static readonly LOGO_START_TIME     = 165.00; // Genau 2 Min 45 Sek
  public static readonly LOGO_FADE_START     = 167.80; // Beginn des langsamen Ausblendens
  public static readonly LOGO_FADE_END       = 169.80; // Screen komplett frei!
  public static readonly DISC_START_TIME     = 170.65; // Finaler Schlag: InsertDisc2.png mit Flash & Wobble!
  public static readonly TEXT_SLAM_START     = 170.82; // Start des kinetischen Buchstabeneinschlags
  public static readonly TEXT_FADE_START     = 175.20; // Text bleibt 4.4s voll stehen und fadet ab 175.20s sanft aus
  public static readonly DISC_DEPART_START   = 176.80; // Diskette kippt & fliegt majestätisch ins Nirvana
  public static readonly DISC_DEPART_END     = 182.50; // Verschwindet nach 5.7s als winziger Punkt im Nirvana
  public static readonly DEMO_END_TIME       = 178.50; // Finale der ersten MP3

  constructor(camera: THREE.Camera) {
    this.camera = camera;
    this.initLogo();
    this.initDisc();
  }

  private initLogo(): void {
    const loader = new THREE.TextureLoader();
    this.logoTexture = loader.load(
      '/assets/textures/HJ-WuethrichLogo.png',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
      },
      undefined,
      () => {
        loader.load('/assets/HJ-WuethrichLogo.png', (fallbackTex) => {
          fallbackTex.colorSpace = THREE.SRGBColorSpace;
          if (this.logoMaterial) this.logoMaterial.uniforms.u_texture.value = fallbackTex;
        });
      }
    );
    this.logoTexture.colorSpace = THREE.SRGBColorSpace;
    this.logoTexture.minFilter = THREE.LinearFilter;
    this.logoTexture.magFilter = THREE.LinearFilter;

    this.logoGeometry = new THREE.PlaneGeometry(this.logoWidth, this.logoHeight, 32, 24);

    this.logoMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture: { value: this.logoTexture },
        u_time: { value: 0 },
        u_opacity: { value: 0 },
        u_flash: { value: 0 },
        u_wobble: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float u_time;
        uniform float u_wobble;

        void main() {
          vUv = uv;
          vec3 pos = position;

          // Authentischer Demoscene "Gummi / Jelly" Vertex Ripple
          if (abs(u_wobble) > 0.001) {
            float waveY = sin(uv.x * 6.28318 + u_time * 16.0) * sin(uv.y * 3.14159);
            float waveX = cos(uv.y * 6.28318 + u_time * 14.0) * sin(uv.x * 3.14159);
            pos.y += waveY * u_wobble * 0.16;
            pos.x += waveX * u_wobble * 0.10;
          }

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D u_texture;
        uniform float u_opacity;
        uniform float u_flash;

        void main() {
          vec4 tex = texture2D(u_texture, vUv);
          if (tex.a < 0.01) discard;

          vec3 col = tex.rgb;

          // Aufblitz-Puls beim Einblenden
          if (u_flash > 0.001) {
            vec3 flashCol = vec3(0.40, 0.48, 0.60);
            col += flashCol * u_flash;
          }

          gl_FragColor = vec4(col, tex.a * u_opacity);
        }
      `,
    });

    this.logoMesh = new THREE.Mesh(this.logoGeometry, this.logoMaterial);
    this.logoMesh.position.set(0, 0, -4.8);
    this.logoMesh.renderOrder = 9500;
    this.logoMesh.visible = false;

    this.camera.add(this.logoMesh);
  }

  private initDisc(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    this.discTexture = new THREE.CanvasTexture(canvas);
    this.discGeometry = new THREE.PlaneGeometry(this.discSize, this.discSize, 4, 4);

    this.discMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      blending: THREE.NormalBlending,
      uniforms: {
        u_texture: { value: this.discTexture },
        u_time: { value: 0 },
        u_opacity: { value: 0 },
        u_flash: { value: 0 },
        u_wobble: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float u_time;
        uniform float u_wobble;

        void main() {
          vUv = uv;
          vec3 pos = position;

          // Authentischer Demoscene "Gummi / Jelly" Vertex Ripple
          if (abs(u_wobble) > 0.001) {
            float waveY = sin(uv.x * 6.28318 + u_time * 16.0) * sin(uv.y * 3.14159);
            float waveX = cos(uv.y * 6.28318 + u_time * 14.0) * sin(uv.x * 3.14159);
            pos.y += waveY * u_wobble * 0.16;
            pos.x += waveX * u_wobble * 0.10;
          }

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform sampler2D u_texture;
        uniform float u_opacity;
        uniform float u_flash;

        void main() {
          vec4 tex = texture2D(u_texture, vUv);
          if (tex.a < 0.02) discard;

          vec3 col = tex.rgb;

          // Strahlender Glanz & Aufblitz-Puls beim finalen Paukenschlag
          if (u_flash > 0.001) {
            vec3 flashCol = vec3(0.55, 0.65, 0.85);
            col += flashCol * u_flash;
          }

          gl_FragColor = vec4(col, tex.a * u_opacity);
        }
      `,
    });

    this.discMesh = new THREE.Mesh(this.discGeometry, this.discMaterial);
    this.discMesh.position.set(0, 0, -4.8);
    this.discMesh.renderOrder = 9501;
    this.discMesh.visible = false;

    this.camera.add(this.discMesh);

    // Kinetischen Schriftzug "PLEASE INSERT DISK 2" als Child der Diskette aufbauen
    this.initDiskLetters();
  }

  /**
   * Erzeugt den 2-zeiligen kinetischen Schriftzug:
   * Zeile 1: "PLEASE INSERT"
   * Zeile 2: "DISK 2"
   * Platziert exakt auf dem weissen Bereich der Diskette (Mitte Y = -0.32 relativ zum Diskettenzentrum)
   */
  private initDiskLetters(): void {
    if (!this.discMesh) return;

    this.labelGroup = new THREE.Group();
    this.labelGroup.position.set(0, -0.32, 0.02);
    this.discMesh.add(this.labelGroup);

    const textureCache = new Map<string, THREE.CanvasTexture>();

    const getCharTexture = (char: string): THREE.CanvasTexture => {
      if (textureCache.has(char)) {
        return textureCache.get(char)!;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, 128, 128);

      if (char !== ' ') {
        ctx.font = '900 96px "Arial Black", "Impact", "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Dezent plastische Tiefe
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.fillText(char, 65, 68);

        // Satte, tiefblaue/schwarze Demoscene-Retro-Tinte
        ctx.fillStyle = '#080d1a';
        ctx.fillText(char, 64, 66);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      this.letterTextures.push(tex);
      textureCache.set(char, tex);
      return tex;
    };

    const line1 = 'PLEASE INSERT';
    const line2 = 'DISK 2';

    const charDelay = 0.052; // 52ms pro Buchstabe für staccatoartiges Hineinwerfen

    // -------------------------------------------------------------
    // Zeile 1: "PLEASE INSERT" (13 Zeichen, obere Hälfte des Labels)
    // -------------------------------------------------------------
    const l1Width = 1.18;
    const l1Count = line1.length;
    const l1Step = l1Width / (l1Count - 1);
    const l1StartX = -l1Width / 2;
    const l1Y = 0.13;
    const l1CharSize = 0.125;

    const geoL1 = new THREE.PlaneGeometry(l1CharSize, l1CharSize);
    this.letterGeometries.push(geoL1);

    for (let i = 0; i < l1Count; i++) {
      const char = line1[i];
      const tex = getCharTexture(char);

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
        blending: THREE.NormalBlending,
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
            vec4 tex = texture2D(u_texture, vUv);
            if (tex.a < 0.05) discard;

            vec3 col = tex.rgb;
            if (u_flash > 0.001) {
              col = mix(col, vec3(1.0, 1.0, 1.0), u_flash);
            }

            gl_FragColor = vec4(col, tex.a * u_opacity);
          }
        `,
      });
      this.letterMaterials.push(mat);

      const mesh = new THREE.Mesh(geoL1, mat);
      const targetX = l1StartX + i * l1Step;
      mesh.position.set(targetX, l1Y, 0.02);
      mesh.renderOrder = 9502;
      mesh.visible = false;
      this.labelGroup.add(mesh);

      const slamTime = OutroSynthekLogo.TEXT_SLAM_START + i * charDelay;

      this.diskLetters.push({
        char,
        mesh,
        material: mat,
        targetX,
        targetY: l1Y,
        slamTime,
      });
    }

    // -------------------------------------------------------------
    // Zeile 2: "DISK 2" (6 Zeichen, kräftiger, untere Hälfte des Labels)
    // -------------------------------------------------------------
    const l2Width = 0.72;
    const l2Count = line2.length;
    const l2Step = l2Width / (l2Count - 1);
    const l2StartX = -l2Width / 2;
    const l2Y = -0.13;
    const l2CharSize = 0.165;

    const geoL2 = new THREE.PlaneGeometry(l2CharSize, l2CharSize);
    this.letterGeometries.push(geoL2);

    const l2StartTime = OutroSynthekLogo.TEXT_SLAM_START + l1Count * charDelay + 0.09;

    for (let i = 0; i < l2Count; i++) {
      const char = line2[i];
      const tex = getCharTexture(char);

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
        blending: THREE.NormalBlending,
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
            vec4 tex = texture2D(u_texture, vUv);
            if (tex.a < 0.05) discard;

            vec3 col = tex.rgb;
            if (u_flash > 0.001) {
              col = mix(col, vec3(1.0, 1.0, 1.0), u_flash);
            }

            gl_FragColor = vec4(col, tex.a * u_opacity);
          }
        `,
      });
      this.letterMaterials.push(mat);

      const mesh = new THREE.Mesh(geoL2, mat);
      const targetX = l2StartX + i * l2Step;
      mesh.position.set(targetX, l2Y, 0.02);
      mesh.renderOrder = 9502;
      mesh.visible = false;
      this.labelGroup.add(mesh);

      const slamTime = l2StartTime + i * charDelay;

      this.diskLetters.push({
        char,
        mesh,
        material: mat,
        targetX,
        targetY: l2Y,
        slamTime,
      });
    }
  }

  public update(globalTime: number, sceneTime: number, _audioKick: number): void {
    const tLogoStart = OutroSynthekLogo.LOGO_START_TIME;
    const tLogoFadeStart = OutroSynthekLogo.LOGO_FADE_START;
    const tLogoFadeEnd = OutroSynthekLogo.LOGO_FADE_END;
    const tEnd = OutroSynthekLogo.DEMO_END_TIME;

    // Vor 2:45 (165.00s) oder nach Demo-Ende: Alles unsichtbar
    if (sceneTime < tLogoStart || sceneTime >= tEnd) {
      if (this.logoMesh) this.logoMesh.visible = false;
      if (this.discMesh) this.discMesh.visible = false;
      if (this.labelGroup) this.labelGroup.visible = false;
      if (this.logoMaterial) this.logoMaterial.uniforms.u_opacity.value = 0;
      if (this.discMaterial) this.discMaterial.uniforms.u_opacity.value = 0;
      return;
    }

    // Phase 1: Synthek Logo erscheint GENAU bei 2:45 (165.00s) und blendet bis 169.80s langsam aus
    if (sceneTime >= tLogoStart && sceneTime < tLogoFadeEnd) {
      if (this.discMesh) this.discMesh.visible = false;
      if (this.labelGroup) this.labelGroup.visible = false;
      if (!this.logoMesh || !this.logoMaterial) return;

      const dt1 = sceneTime - tLogoStart;

      // Entrance Pop (0 -> 1 in 60ms)
      const entrance = Math.min(1.0, dt1 / 0.06);

      // Gummi-Wabbeln (Squash & Stretch Damped Harmonic Oscillator)
      const decay = Math.exp(-2.8 * dt1);
      const wobbleFreq = 14.8;
      const wobble = Math.sin(dt1 * wobbleFreq) * decay * 0.42;

      const scaleX = (1.0 + wobble) * entrance;
      const scaleY = (1.0 - wobble * 0.85) * entrance;
      this.logoMesh.scale.set(scaleX, scaleY, 1.0);

      // Start-Flash
      let flash = 0.0;
      if (dt1 < 0.28) {
        flash = Math.exp(-dt1 * 10.0) * 0.7;
      }

      // Langsames, weiches Ausblenden zwischen 167.80s und 169.80s
      let opacity = entrance;
      if (sceneTime >= tLogoFadeStart) {
        opacity = entrance * Math.max(0.0, 1.0 - (sceneTime - tLogoFadeStart) / (tLogoFadeEnd - tLogoFadeStart));
      }

      this.logoMesh.visible = opacity > 0.005;
      this.logoMaterial.uniforms.u_time.value = globalTime;
      this.logoMaterial.uniforms.u_opacity.value = opacity;
      this.logoMaterial.uniforms.u_flash.value = flash;
      this.logoMaterial.uniforms.u_wobble.value = wobble;
      return;
    }

    // Phase 2 & 3: Screen ist ab 169.80s frei vom Synthek-Logo.
    // Ab 170.65s (finaler Schlag der ersten MP3):
    // Keine Diskette mehr ("INSERT DISK 2 Sache nicht mehr").
    // Der Screen ist frei für den zentrierten anklickbaren Link www.HJ-Wuethrich.ch!
    if (this.logoMesh) this.logoMesh.visible = false;
    if (this.discMesh) this.discMesh.visible = false;
    if (this.labelGroup) this.labelGroup.visible = false;
    if (this.logoMaterial) this.logoMaterial.uniforms.u_opacity.value = 0;
    if (this.discMaterial) this.discMaterial.uniforms.u_opacity.value = 0;
  }

  public reset(): void {
    if (this.logoMesh) {
      this.logoMesh.visible = false;
      this.logoMesh.scale.set(1, 1, 1);
    }
    if (this.discMesh) {
      this.discMesh.visible = false;
      this.discMesh.scale.set(1, 1, 1);
      this.discMesh.position.set(0, 0, -4.8);
      this.discMesh.rotation.set(0, 0, 0);
    }
    if (this.labelGroup) {
      this.labelGroup.visible = false;
    }
    if (this.logoMaterial) {
      this.logoMaterial.uniforms.u_opacity.value = 0;
      this.logoMaterial.uniforms.u_flash.value = 0;
      this.logoMaterial.uniforms.u_wobble.value = 0;
    }
    if (this.discMaterial) {
      this.discMaterial.uniforms.u_opacity.value = 0;
      this.discMaterial.uniforms.u_flash.value = 0;
      this.discMaterial.uniforms.u_wobble.value = 0;
    }

    for (const item of this.diskLetters) {
      item.mesh.visible = false;
      item.mesh.position.set(item.targetX, item.targetY, 0.02);
      item.mesh.scale.set(1, 1, 1);
      item.mesh.rotation.z = 0;
      item.material.uniforms.u_opacity.value = 0;
      item.material.uniforms.u_flash.value = 0;
    }
  }

  public dispose(): void {
    if (this.logoMesh) {
      this.camera.remove(this.logoMesh);
      this.logoMesh = null;
    }
    if (this.discMesh) {
      this.camera.remove(this.discMesh);
      this.discMesh = null;
    }
    this.labelGroup = null;

    this.logoGeometry?.dispose();
    this.logoMaterial?.dispose();
    this.logoTexture?.dispose();
    this.logoGeometry = null;
    this.logoMaterial = null;
    this.logoTexture = null;

    this.discGeometry?.dispose();
    this.discMaterial?.dispose();
    this.discTexture?.dispose();
    this.discGeometry = null;
    this.discMaterial = null;
    this.discTexture = null;

    for (const geo of this.letterGeometries) {
      geo.dispose();
    }
    this.letterGeometries = [];

    for (const mat of this.letterMaterials) {
      mat.dispose();
    }
    this.letterMaterials = [];

    for (const tex of this.letterTextures) {
      tex.dispose();
    }
    this.letterTextures = [];
    this.diskLetters = [];
  }
}
