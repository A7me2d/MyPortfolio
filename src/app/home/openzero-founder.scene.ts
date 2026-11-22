import {
  AmbientLight, Color, DirectionalLight, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PointLight, Scene, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, WebGLRenderer
} from 'three';

const chapterColors = [0x286dff, 0x8a38ff, 0x28b9ff, 0x7a53ff, 0x345dff, 0xd759ff];
const founderShots = [
  { yaw: -1.08, pitch: 0.26, roll: -0.22, cameraX: -0.65, cameraY: 0.65, distance: 6.7 },
  { yaw: -0.18, pitch: -0.16, roll: 0.06, cameraX: 0.42, cameraY: 0.25, distance: 4.65 },
  { yaw: 0.95, pitch: 0.31, roll: 0.24, cameraX: -0.4, cameraY: -0.35, distance: 5.8 },
  { yaw: -0.72, pitch: -0.22, roll: -0.16, cameraX: 0.5, cameraY: 0.44, distance: 4.85 },
  { yaw: 0.66, pitch: 0.18, roll: 0.19, cameraX: -0.35, cameraY: 0.58, distance: 5.6 },
  { yaw: 0.04, pitch: -0.06, roll: 0, cameraX: 0, cameraY: 0.12, distance: 5.05 }
];

export class OpenzeroFounderScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(34, 1, 0.1, 30);
  private readonly bot = new Group();
  private readonly halo = new Group();
  private readonly rim: PointLight;
  private readonly energy: MeshBasicMaterial;
  private readonly lightTarget = new Color();

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.camera.position.set(0, 0.12, 6.2);
    this.camera.lookAt(0, 0, 0);

    const graphite = new MeshStandardMaterial({ color: 0x161a2d, metalness: 0.35, roughness: 0.38 });
    const armor = new MeshStandardMaterial({ color: 0x526b9c, metalness: 0.32, roughness: 0.34 });
    const glass = new MeshStandardMaterial({
      color: 0x030819, metalness: 0.2, roughness: 0.22, emissive: 0x05163d, emissiveIntensity: 0.55
    });
    this.energy = new MeshBasicMaterial({ color: chapterColors[0] });
    const whiteBlue = new MeshBasicMaterial({ color: 0xa8eeff, side: DoubleSide });

    const helmet = new Mesh(new SphereGeometry(0.76, 40, 28), graphite);
    helmet.scale.set(1, 0.91, 0.8);
    this.bot.add(helmet);

    const visor = new Mesh(new SphereGeometry(0.56, 32, 24), glass);
    visor.scale.set(1, 0.67, 0.35);
    visor.position.set(0, -0.06, 0.48);
    this.bot.add(visor);

    const eye = new Shape();
    eye.moveTo(-0.28, 0.11);
    eye.quadraticCurveTo(-0.16, 0.08, -0.06, -0.035);
    eye.quadraticCurveTo(-0.21, -0.12, -0.28, 0.11);
    const eyes = new ShapeGeometry(eye, 16);
    for (const side of [-1, 1]) {
      const light = new Mesh(eyes, whiteBlue);
      light.position.set(0, -0.03, 0.676);
      light.scale.x = side;
      this.bot.add(light);

      const hinge = new Mesh(new TorusGeometry(0.16, 0.034, 10, 40), this.energy);
      hinge.rotation.y = side * Math.PI / 2;
      hinge.position.set(side * 0.71, -0.05, 0.03);
      this.bot.add(hinge);
    }

    this.addRim(0.93, 0.055, 0.49, 0.55, armor);
    this.addRim(1.04, 0.026, -0.65, -0.45, this.energy);
    this.addRim(1.14, 0.043, 0.92, -0.43, graphite, Math.PI * 1.64);
    this.addRim(1.16, 0.015, 0.92, -0.43, this.energy, Math.PI * 1.4);
    this.scene.add(this.bot, this.halo, new AmbientLight(0x9db3ff, 1.4));

    const key = new DirectionalLight(0xc6e8ff, 3.3);
    key.position.set(-3, 4, 3);
    this.scene.add(key);
    this.rim = new PointLight(chapterColors[0], 19, 6, 2);
    this.rim.position.set(1, 0.5, 1.2);
    this.scene.add(this.rim);
  }

  private addRim(
    radius: number, tube: number, tilt: number, turn: number,
    material: MeshStandardMaterial | MeshBasicMaterial, arc = Math.PI * 2
  ): void {
    const rim = new Mesh(new TorusGeometry(radius, tube, 12, 72, arc), material);
    rim.rotation.set(tilt, turn, -0.45);
    this.halo.add(rim);
  }

  render(progress: number, chapter: number): boolean {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width || !height) return false;

    const ratio = this.renderer.getPixelRatio();
    if (this.canvas.width !== Math.floor(width * ratio) || this.canvas.height !== Math.floor(height * ratio)) {
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }

    // Center each camera pose in its matching chapter and ease between chapter centers.
    const shotPosition = MathUtils.clamp(progress * founderShots.length - 0.5, 0, founderShots.length - 1);
    const shotIndex = Math.floor(shotPosition);
    const current = founderShots[shotIndex];
    const next = founderShots[Math.min(shotIndex + 1, founderShots.length - 1)];
    const blend = MathUtils.smootherstep(shotPosition - shotIndex, 0, 1);
    const betweenShots = Math.sin(blend * Math.PI);
    const frame = (key: keyof typeof current) => MathUtils.lerp(current[key], next[key], blend);

    this.camera.position.set(frame('cameraX'), frame('cameraY'), frame('distance') - betweenShots * 0.34);
    this.camera.lookAt(0, 0, 0);
    this.bot.rotation.set(frame('pitch'), frame('yaw'), frame('roll'));
    this.bot.position.y = Math.sin(progress * Math.PI * 3) * 0.12;

    this.halo.rotation.set(
      0.2 + Math.sin(progress * Math.PI * 2) * 0.46,
      -0.42 + progress * 1.15,
      progress * Math.PI * 2.6
    );
    this.halo.scale.setScalar(1 + betweenShots * 0.12);

    this.lightTarget.setHex(chapterColors[Math.min(shotIndex + 1, chapterColors.length - 1)]);
    this.energy.color.setHex(chapterColors[shotIndex] ?? chapterColors[chapter] ?? chapterColors[0])
      .lerp(this.lightTarget, blend);
    this.rim.color.copy(this.energy.color);
    this.rim.position.set(Math.sin(progress * Math.PI * 2) * 1.8, 0.5, 1.2);
    this.rim.intensity = 19 + betweenShots * 11;
    this.renderer.render(this.scene, this.camera);
    return true;
  }

  dispose(): void {
    const geometries = new Set<Mesh['geometry']>();
    const materials = new Set<MeshBasicMaterial | MeshStandardMaterial>();
    this.scene.traverse(object => {
      if (!(object instanceof Mesh)) return;
      geometries.add(object.geometry);
      materials.add(object.material);
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
