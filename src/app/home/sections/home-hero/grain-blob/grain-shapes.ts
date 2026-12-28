/** The shapes the grains form when nobody touches them. */
export const SHAPES = [
  'circle', 'lion', 'code', 'heart', 'star', 'rocket', 'planet', 'laptop', 'coffee', 'bolt', 'smiley', 'gamepad', 'cat', 'bulb'
] as const;
export type Shape = (typeof SHAPES)[number];

/** Where each grain goes to form a shape. */
export interface ShapeGrains {
  /** x, y, z and tone (0 dark to 1 bright) for each grain. */
  places: Float32Array;
  /** The way the surface faces there. */
  normals: Float32Array;
}

/** Shapes are drawn on a square of this many units, then sampled pixel by pixel. */
const SIZE = 200;
const PIXELS = 300;
/** Half the width of a shape, in blob radii. */
const REACH = 1.36;

/** Shapes with small parts, which keep sharper edges. */
const detailed: readonly Shape[] = ['lion', 'rocket', 'laptop', 'coffee', 'cat', 'planet', 'bulb', 'gamepad'];

/** Paints one part: `height` is how far it stands out, `tone` how many of its grains are bright; both 0 to 1. */
type Paint = (path: Path2D, height: number, tone: number, lineWidth?: number) => void;

const drawings: Record<Shape, (paint: Paint) => void> = {
  circle: paint => {
    const ring = new Path2D();
    ring.arc(100, 100, 66, 0, Math.PI * 2);
    paint(ring, 1, 0.9, 34);
  },

  code: paint => {
    paint(new Path2D('M58 56 L16 100 L58 144'), 1, 0.92, 21);
    paint(new Path2D('M142 56 L184 100 L142 144'), 1, 0.92, 21);
    paint(new Path2D('M116 40 L84 160'), 1, 0.5, 19);
  },

  heart: paint => {
    paint(new Path2D('M100 172 C40 130 16 100 16 68 C16 40 36 24 58 24 C78 24 92 36 100 52 C108 36 122 24 142 24 C164 24 184 40 184 68 C184 100 160 130 100 172 Z'), 1, 0.93);
  },

  star: paint => {
    const star = new Path2D();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? 42 : 90, angle = (i * Math.PI) / 5 - Math.PI / 2;
      star.lineTo(100 + radius * Math.cos(angle), 106 + radius * Math.sin(angle));
    }
    star.closePath();
    paint(star, 0.9, 0.93);
    paint(star, 0.9, 0.93, 8);
  },

  rocket: paint => {
    const turned = (path: string) => transformed(path, new DOMMatrix().translate(100, 100).rotate(38).translate(-100, -100));
    paint(turned('M84 146 Q80 170 100 196 Q120 170 116 146 Z'), 0.5, 0.45);
    paint(turned('M74 96 Q44 112 46 154 L78 138 Z M126 96 Q156 112 154 154 L122 138 Z'), 0.5, 0.3);
    paint(turned('M100 4 C134 32 138 88 122 146 L78 146 C62 88 66 32 100 4 Z'), 1, 0.95);
    paint(turned('M100 4 C112 14 120 27 125 42 L75 42 C80 27 88 14 100 4 Z'), 0.95, 0.1);
    paint(turned('M82 76 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 Z'), 1, 0);
    paint(turned('M89 76 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z'), 1, 1);
    paint(turned('M80 128 L120 128'), 0.95, 0.05, 6);
  },

  planet: paint => {
    const ring = new Path2D(), front = new Path2D(), globe = new Path2D();
    ring.ellipse(100, 100, 92, 25, -0.38, 0, Math.PI * 2);
    front.ellipse(100, 100, 92, 25, -0.38, 0, Math.PI);
    globe.arc(100, 100, 56, 0, Math.PI * 2);
    paint(ring, 0.4, 0.5, 12);
    paint(globe, 1, 0.95);
    paint(new Path2D('M54 80 Q92 86 134 56'), 1, 0.25, 7);
    paint(new Path2D('M72 146 Q112 144 146 116'), 1, 0.25, 7);
    // A dark gap keeps the ring apart from the globe behind it.
    paint(front, 1, 0, 19);
    paint(front, 1, 0.95, 11);
  },

  laptop: paint => {
    paint(new Path2D('M46 38 H154 Q162 38 162 46 V126 H38 V46 Q38 38 46 38 Z'), 0.7, 0.95);
    paint(new Path2D('M49 49 H151 V117 H49 Z'), 0.55, 0.02);
    paint(new Path2D('M82 66 L66 83 L82 100 M118 66 L134 83 L118 100 M106 60 L94 106'), 0.8, 1, 6.5);
    paint(new Path2D('M36 130 H164 L188 156 Q188 164 180 164 H20 Q12 164 12 156 Z'), 0.85, 0.85);
    paint(new Path2D('M44 137 H156 M38 145 H162'), 0.85, 0.05, 4);
    paint(new Path2D('M84 155 H116'), 0.85, 0.05, 5);
  },

  coffee: paint => {
    paint(new Path2D('M136 92 H150 Q174 92 174 114 Q174 138 146 138 H134'), 0.6, 0.85, 12);
    paint(new Path2D('M34 78 H142 V126 Q142 164 104 164 H72 Q34 164 34 126 Z'), 1, 0.95);
    paint(new Path2D('M34 80 H142'), 1, 0.05, 9);
    paint(new Path2D('M22 180 H154'), 0.6, 0.6, 11);
    paint(new Path2D('M62 62 Q50 48 62 36 Q74 24 62 10 M88 62 Q76 48 88 36 Q100 24 88 10 M114 62 Q102 48 114 36 Q126 24 114 10'), 0.4, 0.7, 7);
  },

  bolt: paint => {
    paint(new Path2D('M118 10 L44 112 H92 L78 190 L156 82 H108 Z'), 1, 0.94);
    paint(new Path2D('M118 10 L44 112 H92 L78 190 L156 82 H108 Z'), 1, 0.94, 8);
  },

  smiley: paint => {
    const face = new Path2D();
    face.arc(100, 100, 86, 0, Math.PI * 2);
    paint(face, 1, 0.95);
    paint(new Path2D('M70 66 V86 M130 66 V86'), 0.9, 0, 17);
    paint(new Path2D('M52 112 H148 Q142 160 100 160 Q58 160 52 112 Z'), 0.8, 0);
    paint(new Path2D('M76 150 Q100 132 124 150 Q100 164 76 150 Z'), 0.9, 0.6);
  },

  gamepad: paint => {
    paint(new Path2D('M58 54 H142 C176 54 192 104 190 138 C189 162 166 164 154 148 L140 130 H60 L46 148 C34 164 11 162 10 138 C8 104 24 54 58 54 Z'), 1, 0.94);
    paint(new Path2D('M58 74 V106 M42 90 H74'), 1, 0, 12);
    for (const [x, y] of [[142, 74], [142, 106], [126, 90], [158, 90]]) paint(new Path2D(`M${x} ${y} h0.1`), 1, 0, 13);
    paint(new Path2D('M92 78 H108'), 1, 0.05, 6);
  },

  cat: paint => {
    for (const side of [1, -1]) {
      const half = (path: string) => mirrored(path, side);
      paint(half('M120 50 L164 12 L174 90 Z'), 0.7, 0.9);
      paint(half('M136 50 L157 31 L162 70 Z'), 0.6, 0.05);
    }
    paint(new Path2D('M100 38 C152 38 180 72 180 110 C180 152 146 178 100 178 C54 178 20 152 20 110 C20 72 48 38 100 38 Z'), 1, 0.95);
    paint(new Path2D('M100 40 V66 M80 43 L84 62 M120 43 L116 62'), 1, 0.05, 6);
    for (const side of [1, -1]) {
      const half = (path: string) => mirrored(path, side);
      paint(half('M122 102 a15 18 0 1 0 30 0 a15 18 0 1 0 -30 0 Z'), 0.9, 0);
      paint(half('M142 95 h0.1'), 0.9, 1, 9);
      paint(half('M100 138 Q104 152 122 146'), 0.9, 0, 5);
      paint(half('M142 130 L190 122 M142 140 L190 146'), 0.9, 0.05, 3.6);
    }
    paint(new Path2D('M89 124 H111 Q108 136 100 138 Q92 136 89 124 Z'), 1, 0);
  },

  bulb: paint => {
    paint(new Path2D('M100 10 C140 10 164 38 164 72 C164 102 138 114 132 142 H68 C62 114 36 102 36 72 C36 38 60 10 100 10 Z'), 1, 0.95);
    paint(new Path2D('M86 140 L78 84 L92 96 L100 84 L108 96 L122 84 L114 140'), 1, 0.02, 5);
    paint(new Path2D('M72 153 H128 M76 168 H124'), 0.8, 0.25, 11);
    paint(new Path2D('M90 183 H110'), 0.6, 0.8, 11);
  },

  lion: paint => {
    // The mane: three rings of tufts, each standing out more than the one behind it.
    paint(tufts(17, 98, 74, 0), 0.3, 0.45);
    paint(tufts(17, 86, 66, 0.5), 0.5, 0.8);
    paint(tufts(15, 74, 58, 0), 0.62, 0.35);
    for (const side of [1, -1]) {
      const half = (path: string) => mirrored(path, side);
      paint(half('M133 62 a15 15 0 1 1 24 -14 a17 17 0 0 1 -10 25 Z'), 0.8, 0.95);
      paint(half('M141 58 a7.500 7.500 0 1 1 9 5 Z'), 0.6, 0.05);
    }
    // The face: wide forehead, cheeks, narrower chin.
    paint(new Path2D('M100 46 C126 46 142 62 142 86 C142 104 136 112 131 124 C126 142 114 152 100 152 C86 152 74 142 69 124 C64 112 58 104 58 86 C58 62 74 46 100 46 Z'), 0.85, 0.96);
    // Bridge of the nose and muzzle.
    paint(new Path2D('M91 66 L109 66 L113 110 L87 110 Z'), 0.95, 1);
    paint(new Path2D('M100 108 C116 104 126 114 123 126 C120 138 108 140 100 134 C92 140 80 138 77 126 C74 114 84 104 100 108 Z'), 1, 1);
    for (const side of [1, -1]) {
      const half = (path: string) => mirrored(path, side);
      paint(half('M109 83 Q121 71 135 78'), 0.9, 0, 5);
      paint(half('M111 92 Q121 82 132 88 Q124 98 111 92 Z'), 0.7, 0);
      paint(half('M100 126 Q104 135 117 131'), 0.75, 0, 3.6);
      for (const [x, y] of [[111, 120], [117, 118], [115, 125]]) paint(half(`M${x} ${y} h0.1`), 0.9, 0, 2.8);
    }
    paint(new Path2D('M86 104 Q100 98 114 104 Q111 115 100 119 Q89 115 86 104 Z'), 1, 0);
    paint(new Path2D('M100 116 L100 128'), 0.75, 0, 3.6);
    paint(new Path2D('M90 141 Q100 147 110 141 Q107 160 100 166 Q93 160 90 141 Z'), 0.7, 0.3);
  }
};

/** Spreads `count` grains over a shape. The first grains alone also cover all of it. */
export function sampleShape(shape: Shape, count: number, random: () => number = Math.random): ShapeGrains {
  const { heights, tones, solid } = drawShape(shape);
  const places = new Float32Array(count * 4), normals = new Float32Array(count * 3);
  const unit = (2 * REACH) / PIXELS, depth = 0.34;

  for (let i = 0; i < count; i++) {
    const pixel = solid[Math.floor(random() * solid.length)];
    const column = pixel % PIXELS, row = Math.floor(pixel / PIXELS);
    const height = heights[pixel] * depth;
    // The slope of the drawing, for the light.
    const slopeX = ((heights[pixel + 1] - heights[pixel - 1]) * depth) / (2 * unit);
    const slopeY = ((heights[pixel - PIXELS] - heights[pixel + PIXELS]) * depth) / (2 * unit);
    const length = Math.hypot(slopeX, slopeY, 1);
    // Some grains make the back, so the shape stays solid when it turns or breaks.
    const side = random() < 0.2 ? -1 : 1;
    // A few hang loosely around it.
    const stray = random() < 0.03 ? 0.09 : 0.006;
    places.set([
      (column + random() - PIXELS / 2) * unit + (random() - 0.5) * stray,
      (PIXELS / 2 - row - random()) * unit + (random() - 0.5) * stray,
      side * height + (random() - 0.5) * stray,
      random() < tones[pixel] ? 0.85 + 0.15 * random() : 0.06 * random()
    ], i * 4);
    normals.set([-slopeX / length, -slopeY / length, side / length], i * 3);
  }
  return { places, normals };
}

/** Draws a shape and reads it back as a height and a tone for each pixel. */
function drawShape(shape: Shape): { heights: Float32Array; tones: Float32Array; solid: number[] } {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PIXELS;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.scale(PIXELS / SIZE, PIXELS / SIZE);
  context.lineCap = context.lineJoin = 'round';
  drawings[shape]((path, height, tone, lineWidth) => {
    context.fillStyle = context.strokeStyle = `rgb(${Math.round(height * 255)} ${Math.round(tone * 255)} 0)`;
    if (lineWidth) {
      context.lineWidth = lineWidth;
      context.stroke(path);
    } else {
      context.fill(path);
    }
  });

  const { data } = context.getImageData(0, 0, PIXELS, PIXELS);
  let heights = new Float32Array(PIXELS * PIXELS), cover = new Float32Array(PIXELS * PIXELS);
  const tones = new Float32Array(PIXELS * PIXELS), solid: number[] = [];
  for (let pixel = 0; pixel < heights.length; pixel++) {
    heights[pixel] = data[pixel * 4] / 255;
    tones[pixel] = data[pixel * 4 + 1] / 255;
    const column = pixel % PIXELS, row = Math.floor(pixel / PIXELS);
    const isInside = column > 0 && row > 0 && column < PIXELS - 1 && row < PIXELS - 1;
    if (isInside && data[pixel * 4 + 3] > 127) {
      solid.push(pixel);
      cover[pixel] = 1;
    }
  }
  // Blurring the heights rounds the edges.
  const radius = detailed.includes(shape) ? 3 : 7;
  for (let pass = 0; pass < 3; pass++) {
    heights = blur(blur(heights, radius, 1, PIXELS), radius, PIXELS, 1);
    cover = blur(blur(cover, radius, 1, PIXELS), radius, PIXELS, 1);
  }
  // At the outline front and back must meet; there the blurred cover is about a half.
  heights = heights.map((height, pixel) => height * Math.sqrt(Math.min(1, Math.max(0, cover[pixel] * 2 - 1))));
  return { heights, tones, solid };
}

/** Averages each pixel with its neighbours along one direction. */
function blur(values: Float32Array, radius: number, step: number, lineStep: number): Float32Array<ArrayBuffer> {
  const result = new Float32Array(values.length);
  for (let line = 0; line < PIXELS; line++) {
    const at = (index: number) => index < 0 || index >= PIXELS ? 0 : values[line * lineStep + index * step];
    let sum = 0;
    for (let index = -radius; index < radius; index++) sum += at(index);
    for (let index = 0; index < PIXELS; index++) {
      sum += at(index + radius);
      result[line * lineStep + index * step] = sum / (2 * radius + 1);
      sum -= at(index - radius);
    }
  }
  return result;
}

/** A ring of pointed locks of hair around the middle, sweeping outwards. */
function tufts(count: number, outer: number, inner: number, shift: number): Path2D {
  const path = new Path2D();
  const point = (turn: number, radius: number): [number, number] => {
    const angle = ((turn + shift) / count) * Math.PI * 2 - Math.PI / 2;
    return [100 + radius * Math.cos(angle), 101 + radius * Math.sin(angle)];
  };
  path.moveTo(...point(-0.5, inner));
  for (let i = 0; i < count; i++) {
    path.quadraticCurveTo(...point(i - 0.4, outer * 0.92), ...point(i + 0.12, outer));
    path.quadraticCurveTo(...point(i + 0.3, inner * 1.12), ...point(i + 0.5, inner));
  }
  path.closePath();
  return path;
}

/** A path drawn for the right half, or its reflection for the left half. */
function mirrored(path: string, side: number): Path2D {
  return transformed(path, new DOMMatrix([side, 0, 0, 1, side < 0 ? SIZE : 0, 0]));
}

function transformed(path: string, matrix: DOMMatrix): Path2D {
  const result = new Path2D();
  result.addPath(new Path2D(path), matrix);
  return result;
}
