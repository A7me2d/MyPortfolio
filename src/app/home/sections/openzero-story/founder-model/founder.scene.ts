import {
  AdditiveBlending, AmbientLight, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight,
  DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PointLight, Scene, Shape, ShapeGeometry,
  SphereGeometry, Sprite, SpriteMaterial, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer
} from 'three';

const chapterColors = [0x286dff, 0x8a38ff, 0x28b9ff, 0x7a53ff, 0x345dff, 0xd759ff];

// One pose per step. The turns stay small so the eyes are always in view.
const founderShots = [
  { yaw: -0.4, pitch: 0.12, roll: -0.12, distance: 5.35 },
  { yaw: 0.12, pitch: -0.12, roll: 0.05, distance: 5.05 },
  { yaw: 0.42, pitch: 0.14, roll: 0.12, distance: 5.3 },
  { yaw: -0.3, pitch: -0.12, roll: -0.08, distance: 5.1 },
  { yaw: 0.32, pitch: 0.1, roll: 0.1, distance: 5.25 },
  { yaw: 0, pitch: 0, roll: 0, distance: 5 }
];

const bandCount = 6;
const shardCount = 46;

interface Shard {
  angle: number;
  radius: number;
  depth: number;
  size: number;
  speed: number;
  phase: number;
}

/** Owns the WebGL scene and its resources for a single Openzero story. */
export class OpenzeroFounderScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(34, 1, 0.1, 30);
  private readonly bot = new Group();
  private readonly head = new Group();
  private readonly wraps = new Group();
  private readonly eyes = new Group();
  private readonly shards: InstancedMesh;
  private readonly shardData: Shard[] = [];
  private readonly shardPose = new Object3D();
  private readonly glowTexture = this.createGlowTexture();
  private readonly rim: PointLight;
  /** Follows the colour of the current step. */
  private readonly accent = new MeshBasicMaterial({ color: chapterColors[0] });
  private readonly accentGlow = this.glowMaterial(chapterColors[0]);
  private readonly lightTarget = new Color();

  private shownProgress: number | null = null;
  private lastTime = 0;
  private lookX = 0;
  private lookY = 0;
  private targetLookX = 0;
  private targetLookY = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.buildHead();
    this.buildWraps();
    this.shards = this.buildShards();
    this.bot.add(this.head, this.wraps);
    this.scene.add(this.bot, this.shards, new AmbientLight(0x8f9dff, 0.9));

    const key = new DirectionalLight(0xdfe8ff, 2.6);
    key.position.set(-1.5, 4, 4);
    const blue = new PointLight(0x2f7bff, 26, 9, 2);
    blue.position.set(-2.4, -0.6, 1.8);
    this.rim = new PointLight(chapterColors[0], 26, 9, 2);
    this.rim.position.set(2.4, 0.6, 1.6);
    this.scene.add(key, blue, this.rim);
  }

  /** Points the face toward the cursor; both values run from -1 to 1. */
  lookToward(x: number, y: number): void {
    this.targetLookX = MathUtils.clamp(x, -1, 1);
    this.targetLookY = MathUtils.clamp(y, -1, 1);
  }

  render(progress: number, time = performance.now()): boolean {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width || !height) return false;

    const ratio = this.renderer.getPixelRatio();
    if (this.canvas.width !== Math.floor(width * ratio) || this.canvas.height !== Math.floor(height * ratio)) {
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }

    // Ease toward the scroll position and cursor, at the same speed on any refresh rate.
    const delta = Math.min(0.1, Math.max(0, (time - this.lastTime) / 1000));
    this.lastTime = time;
    this.shownProgress = this.shownProgress === null ? progress : MathUtils.damp(this.shownProgress, progress, 7, delta);
    this.lookX = MathUtils.damp(this.lookX, this.targetLookX, 5, delta);
    this.lookY = MathUtils.damp(this.lookY, this.targetLookY, 5, delta);
    const shown = this.shownProgress;
    const seconds = time / 1000;

    // Center each pose in its matching chapter and ease between chapter centers.
    const shotPosition = MathUtils.clamp(shown * founderShots.length - 0.5, 0, founderShots.length - 1);
    const shotIndex = Math.floor(shotPosition);
    const current = founderShots[shotIndex];
    const next = founderShots[Math.min(shotIndex + 1, founderShots.length - 1)];
    const blend = MathUtils.smootherstep(shotPosition - shotIndex, 0, 1);
    const betweenShots = Math.sin(blend * Math.PI);
    const frame = (key: keyof typeof current) => MathUtils.lerp(current[key], next[key], blend);

    this.camera.position.set(0, 0, frame('distance'));
    this.bot.rotation.set(
      frame('pitch') + this.lookY * 0.16 + Math.sin(seconds * 0.9) * 0.025,
      frame('yaw') + this.lookX * 0.24 + Math.sin(seconds * 0.6) * 0.05,
      frame('roll')
    );
    this.bot.position.y = Math.sin(seconds * 1.3) * 0.035;
    // The face turns a little further than the armour around it.
    this.head.rotation.set(this.lookY * 0.12, this.lookX * 0.16, 0);

    // The bands wind around the face like a shutter as the story moves on.
    this.wraps.rotation.z = -seconds * 0.07 - shown * Math.PI * 1.4;
    this.wraps.scale.setScalar(1 + betweenShots * 0.05);

    this.updateShards(seconds, shown, betweenShots);

    // A quick blink every few seconds.
    const blink = seconds % 4.6;
    this.eyes.scale.y = blink < 0.18 ? Math.max(0.08, Math.abs(blink - 0.09) / 0.09) : 1;

    this.lightTarget.setHex(chapterColors[Math.min(shotIndex + 1, chapterColors.length - 1)]);
    this.accent.color.setHex(chapterColors[shotIndex]).lerp(this.lightTarget, blend);
    this.accentGlow.color.copy(this.accent.color);
    this.accentGlow.opacity = 0.3 + Math.sin(seconds * 1.8) * 0.06 + betweenShots * 0.15;
    this.rim.color.copy(this.accent.color);
    this.rim.intensity = 26 + betweenShots * 12;

    this.renderer.render(this.scene, this.camera);
    return true;
  }

  dispose(): void {
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<{ dispose(): void }>([this.accent, this.accentGlow]);
    this.scene.traverse(object => {
      if (object instanceof Mesh) {
        geometries.add(object.geometry);
        materials.add(object.material);
      } else if (object instanceof Sprite) {
        materials.add(object.material);
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    this.shards.dispose();
    this.glowTexture.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private buildHead(): void {
    const graphite = new MeshStandardMaterial({ color: 0x171a2c, metalness: 0.3, roughness: 0.45 });
    const cloth = new MeshStandardMaterial({ color: 0x4a4d63, metalness: 0.25, roughness: 0.6, side: DoubleSide });
    const visor = new MeshStandardMaterial({
      color: 0x02040d, metalness: 0.2, roughness: 0.3, emissive: 0x040a24, emissiveIntensity: 0.6
    });
    const eyeLight = new MeshBasicMaterial({ color: 0xc9f4ff, side: DoubleSide });

    const skull = new Mesh(new SphereGeometry(0.74, 36, 26), graphite);
    skull.scale.set(1, 0.95, 0.8);
    const face = new Mesh(new SphereGeometry(0.58, 32, 24), visor);
    face.scale.set(1, 0.78, 0.35);
    face.position.set(0, -0.06, 0.48);

    // Hood pulled down to the brow.
    const hood = new Mesh(new SphereGeometry(0.8, 40, 18, 0, Math.PI * 2, 0, 1.16), cloth);
    hood.rotation.x = 0.16;
    hood.scale.z = 0.95;
    this.head.add(skull, face, hood);

    const eye = new Shape();
    eye.moveTo(-0.33, 0.13);
    eye.quadraticCurveTo(-0.17, 0.09, -0.06, -0.05);
    eye.quadraticCurveTo(-0.23, -0.1, -0.33, 0.13);
    const eyeGeometry = new ShapeGeometry(eye, 16);
    for (const side of [-1, 1]) {
      const light = new Mesh(eyeGeometry, eyeLight);
      light.scale.x = side;
      const glow = this.glowSprite(0x2f8dff, 0.62, 0.85);
      glow.position.set(-side * 0.19, 0, 0.03);
      this.eyes.add(light, glow);
    }
    this.eyes.position.set(0.05, -0.05, 0.7);
    this.head.add(this.eyes);

    // The single headphone from the artwork.
    const ear = new Group();
    const cup = new Mesh(new TorusGeometry(0.17, 0.05, 12, 36), graphite);
    const ring = new Mesh(new TorusGeometry(0.125, 0.02, 10, 36), new MeshBasicMaterial({ color: 0x38b6ff }));
    ring.position.z = 0.045;
    const earGlow = this.glowSprite(0x2f7bff, 0.6, 0.7);
    ear.add(cup, ring, earGlow);
    ear.position.set(-0.54, 0.08, 0.6);
    ear.rotation.y = -0.65;
    this.head.add(ear);
  }

  /** Overlapping armour bands that spiral out from around the face, each with a neon inner edge. */
  private buildWraps(): void {
    const armor = [0x2a2c3f, 0x3b3e55, 0x20223a].map(color =>
      new MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.42, side: DoubleSide }));
    const violet = new MeshBasicMaterial({ color: 0xb04dff });
    const violetGlow = this.glowMaterial(0x9a35ff);

    // Closes the ball behind the bands, open at the front for the face.
    const shell = new Mesh(new SphereGeometry(0.97, 40, 24, 0, Math.PI * 2, 0.8, Math.PI - 0.8), armor[2]);
    shell.rotation.x = Math.PI / 2;
    this.bot.add(shell);

    for (let band = 0; band < bandCount; band++) {
      const { surface, edge } = this.bandGeometry(band);
      const useAccent = band % 2 === 0;
      this.wraps.add(
        new Mesh(surface, armor[band % 2]),
        new Mesh(new TubeGeometry(edge, 48, 0.014, 6), useAccent ? this.accent : violet),
        new Mesh(new TubeGeometry(edge, 48, 0.045, 8), useAccent ? this.accentGlow : violetGlow)
      );
    }
  }

  private bandGeometry(band: number): { surface: BufferGeometry; edge: CatmullRomCurve3 } {
    const steps = 48;
    const across = 5;
    const start = band * Math.PI * 2 / bandCount;
    const sweep = 2.5 + (band % 3) * 0.2;
    const positions: number[] = [];
    const indices: number[] = [];
    const edgePoints: Vector3[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = start + t * sweep;
      const inner = MathUtils.lerp(0.58 + (band % 2) * 0.05, 1.62, Math.pow(t, 1.35));
      const bandWidth = 0.08 + 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)), 0.8);
      // Each band rises over the next one, so its neon edge swirls outward across the armour.
      const radius = MathUtils.lerp(1.0, 1.17, t);
      for (let j = 0; j <= across; j++) {
        const polar = inner + bandWidth * j / across;
        const lift = radius + Math.sin(Math.PI * j / across) * 0.03;
        const point = new Vector3(
          Math.sin(polar) * Math.cos(angle) * lift, Math.sin(polar) * Math.sin(angle) * lift, Math.cos(polar) * lift
        );
        positions.push(point.x, point.y, point.z);
        if (j === 0) edgePoints.push(point);
        if (i < steps && j < across) {
          const a = i * (across + 1) + j;
          const b = a + across + 1;
          indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }

    const surface = new BufferGeometry();
    surface.setAttribute('position', new Float32BufferAttribute(positions, 3));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    return { surface, edge: new CatmullRomCurve3(edgePoints) };
  }

  private buildShards(): InstancedMesh {
    const rock = new MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.5, flatShading: true });
    const shards = new InstancedMesh(new IcosahedronGeometry(1, 0), rock, shardCount);
    const colors = [0x34364f, 0x45486a, 0x34364f, 0x6a35ff, 0x45486a, 0x34364f, 0x2f6bff];
    const color = new Color();
    for (let i = 0; i < shardCount; i++) {
      // Fixed spread instead of random numbers, so the mascot looks the same on every visit.
      const spread = (i * 0.618034) % 1;
      const variety = (i * 0.754877) % 1;
      this.shardData.push({
        angle: spread * Math.PI * 2,
        radius: 1.17 + variety * 0.2,
        depth: ((i * 0.569841) % 1 - 0.5) * 0.7,
        size: 0.025 + Math.pow((i * 0.343) % 1, 2) * 0.075,
        speed: 0.06 + variety * 0.05,
        phase: i * 1.7
      });
      shards.setColorAt(i, color.setHex(colors[i % colors.length]));
    }
    shards.frustumCulled = false;
    return shards;
  }

  private updateShards(seconds: number, progress: number, burst: number): void {
    this.shardData.forEach((shard, index) => {
      const angle = shard.angle + seconds * shard.speed + progress * 1.6;
      const radius = shard.radius + Math.sin(seconds * 0.8 + shard.phase) * 0.025 + burst * 0.06;
      this.shardPose.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, shard.depth);
      this.shardPose.rotation.set(seconds * 0.4 + shard.phase, seconds * 0.3 + shard.phase, 0);
      this.shardPose.scale.set(shard.size, shard.size * 1.6, shard.size * 0.8);
      this.shardPose.updateMatrix();
      this.shards.setMatrixAt(index, this.shardPose.matrix);
    });
    this.shards.instanceMatrix.needsUpdate = true;
  }

  private glowMaterial(color: number): MeshBasicMaterial {
    return new MeshBasicMaterial({
      color, transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false
    });
  }

  private glowSprite(color: number, size: number, opacity: number): Sprite {
    const sprite = new Sprite(new SpriteMaterial({
      map: this.glowTexture, color, opacity, transparent: true, blending: AdditiveBlending, depthWrite: false
    }));
    sprite.scale.setScalar(size);
    return sprite;
  }

  private createGlowTexture(): CanvasTexture {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (context) {
      const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.35)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
    }
    return new CanvasTexture(canvas);
  }
}
