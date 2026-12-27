import { ShapeGrains } from './grain-shapes';
import { CRUMB_CLUSTERS, emptyShader, grainFragmentShader, grainVertexShader, moveShader } from './grain-shaders';

export type Rgb = [number, number, number];

export interface GrainColors {
  base: Rgb;
  /** Where the light falls. */
  hot: Rgb;
  dark: Rgb;
}

/** Where the blob sits on the canvas, in CSS pixels. */
export interface BlobPlace {
  x: number;
  y: number;
  radius: number;
}

/** Where the cursor is and how fast it moves, in blob radii from the blob's centre. */
export interface BlobPointer {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Program {
  program: WebGLProgram;
  uniform: (name: string) => WebGLUniformLocation | null;
}

/** One copy of the grains' changing data. Each step reads one copy and writes the other. */
interface GrainState {
  place: WebGLBuffer;
  motion: WebGLBuffer;
  normal: WebGLBuffer;
  moveInput: WebGLVertexArrayObject;
  drawInput: WebGLVertexArrayObject;
  output: WebGLTransformFeedback;
}

/**
 * A lump of loose grains, moved and drawn by the graphics card. Each grain has a place on a slowly
 * changing surface. The cursor can knock it off, carry it or blast it away; a loose grain drifts,
 * then finds its way back to its place. The whole lump can also turn into a shape.
 *
 * Grains are in random order, so using only the first ones gives the same shape with less work.
 */
export class GrainBlob {
  /** How many grains are used. */
  active: number;
  /** 0 for the lump, 1 for the shape given to `setShape`. */
  shaped = 0;

  private readonly gl: WebGL2RenderingContext;
  private readonly mover: Program;
  private readonly painter: Program;
  private readonly seeds: WebGLBuffer;
  private readonly traits: WebGLBuffer;
  private readonly shapePlaces: WebGLBuffer;
  private readonly shapeNormals: WebGLBuffer;
  private readonly states: GrainState[];
  private readonly crumbs: { x: number; y: number; z: number; size: number; speed: number; phase: number }[] = [];
  private current = 0;
  private holding = false;
  private grabAt: [number, number, number] = [0, 0, 0];
  private releaseAt: [number, number, number] = [0, 0, 0];
  private burstAt: [number, number, number] = [0, 0, 0];

  /** Throws when the browser has no WebGL 2. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly count: number,
    private readonly random: () => number = Math.random
  ) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
    if (!gl) throw new Error('WebGL 2 is not available');
    this.gl = gl;
    this.active = count;
    this.mover = this.link(moveShader, emptyShader, ['newPlace', 'newMotion', 'newNormal']);
    this.painter = this.link(grainVertexShader, grainFragmentShader);

    for (let i = 0; i < CRUMB_CLUSTERS; i++) {
      const [x, y, z] = this.randomDirection();
      this.crumbs.push({ x, y, z: z * 0.5, size: 0.05 + 0.06 * random(), speed: 0.16 + random() * 0.2, phase: random() * Math.PI * 2 });
    }
    const { seeds, traits } = this.createGrains();
    this.seeds = this.buffer(seeds, gl.STATIC_DRAW);
    this.traits = this.buffer(traits, gl.STATIC_DRAW);
    this.shapePlaces = this.buffer(count * 16, gl.DYNAMIC_DRAW);
    this.shapeNormals = this.buffer(count * 12, gl.DYNAMIC_DRAW);
    this.states = [this.createState(), this.createState()];
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
  }

  /** Puts every grain in its place at once, for a still picture. */
  settle(time: number): void {
    this.step(0, time, null, true);
  }

  /** Starts with the grains spread out, so the blob gathers itself. */
  scatter(): void {
    const { gl, random } = this;
    const places = new Float32Array(this.count * 4), motions = new Float32Array(this.count * 4);
    for (let i = 0; i < this.count; i++) {
      const [x, y, z] = this.randomDirection();
      const distance = 1 + random() * 1.6;
      places.set([x * distance, y * distance, z * distance * 0.6, 1], i * 4);
      motions[i * 4 + 3] = 0.35 + random() * 0.5;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.states[this.current].place);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, places);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.states[this.current].motion);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, motions);
    // A step may not write to a buffer that is still bound here.
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  /** Chooses the shape to turn into. Change it only while `shaped` is 0, or the grains jump. */
  setShape({ places, normals }: ShapeGrains): void {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapePlaces);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, places);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.shapeNormals);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, normals);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  /** Whether a point is over the lump, near enough to take hold of. */
  covers(x: number, y: number): boolean {
    return Math.hypot(x, y) < 1.3;
  }

  /** Takes hold of the grains under the cursor. */
  grab(x: number, y: number): void {
    this.holding = true;
    this.grabAt = [x, y, 1];
  }

  /** Lets go; the piece keeps the speed of the hand. */
  release(vx = 0, vy = 0): void {
    if (!this.holding) return;
    this.holding = false;
    // A quick click lets go before the next step: then nothing was taken yet.
    this.grabAt[2] = 0;
    this.releaseAt = [vx, vy, 1];
  }

  /** Blasts a hole around a point. */
  burst(x: number, y: number): void {
    this.burstAt = [x, y, 1];
  }

  /** Moves the grains forward by `delta` seconds. */
  step(delta: number, time: number, pointer: BlobPointer | null, settleNow = false): void {
    const { gl, mover } = this;
    const from = this.states[this.current], to = this.states[1 - this.current];
    gl.useProgram(mover.program);
    gl.uniform1f(mover.uniform('time'), time);
    gl.uniform1f(mover.uniform('delta'), delta);
    gl.uniform1i(mover.uniform('settleNow'), settleNow ? 1 : 0);
    gl.uniform4f(mover.uniform('pointer'), pointer?.x ?? 0, pointer?.y ?? 0, pointer?.vx ?? 0, pointer?.vy ?? 0);
    gl.uniform1i(mover.uniform('brushing'), pointer && !this.holding ? 1 : 0);
    gl.uniform3fv(mover.uniform('grabAt'), this.grabAt);
    gl.uniform3fv(mover.uniform('releaseAt'), this.releaseAt);
    gl.uniform3fv(mover.uniform('burstAt'), this.burstAt);
    this.grabAt[2] = this.releaseAt[2] = this.burstAt[2] = 0;

    gl.uniform4fv(mover.uniform('crumbs'), this.crumbs.flatMap(crumb => {
      // Each crumb leaves the surface, hangs for a while and falls back in.
      const reach = 0.85 + 0.6 * Math.max(0, Math.sin(time * crumb.speed + crumb.phase));
      return [crumb.x * reach, crumb.y * reach, crumb.z * reach, crumb.size];
    }));
    gl.uniformMatrix3fv(mover.uniform('turn'), false, rotation(time * 0.16, 0.3 * Math.sin(time * 0.13)));
    // A shape only sways, so it can always be recognised.
    gl.uniformMatrix3fv(mover.uniform('sway'), false, rotation(0.38 * Math.sin(time * 0.7), 0.1 * Math.sin(time * 0.5)));
    gl.uniform1f(mover.uniform('shaped'), this.shaped);

    gl.bindVertexArray(from.moveInput);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, to.output);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, this.active);
    gl.endTransformFeedback();
    gl.disable(gl.RASTERIZER_DISCARD);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    gl.bindVertexArray(null);
    this.current = 1 - this.current;
  }

  setColors(colors: GrainColors): void {
    this.gl.useProgram(this.painter.program);
    for (const name of ['base', 'hot', 'dark'] as const) {
      const [red, green, blue] = colors[name];
      this.gl.uniform3f(this.painter.uniform(name), red / 255, green / 255, blue / 255);
    }
  }

  draw(place: BlobPlace): void {
    const { gl, canvas, painter } = this;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(painter.program);
    gl.uniform2f(painter.uniform('centre'), (place.x / canvas.clientWidth) * 2 - 1, 1 - (place.y / canvas.clientHeight) * 2);
    gl.uniform2f(painter.uniform('unit'), (place.radius / canvas.clientWidth) * 2, (place.radius / canvas.clientHeight) * 2);
    gl.uniform1f(painter.uniform('pixels'), place.radius * ratio);
    // Fewer grains are drawn larger, so the surface stays closed.
    gl.uniform1f(painter.uniform('grainScale'), Math.sqrt(100000 / this.active));
    gl.bindVertexArray(this.states[this.current].drawInput);
    gl.drawArrays(gl.POINTS, 0, this.active);
    gl.bindVertexArray(null);
  }

  dispose(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  private createGrains(): { seeds: Float32Array; traits: Float32Array } {
    const { count, random } = this;
    const seeds = new Float32Array(count * 4), traits = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      let [x, y, z] = this.randomDirection();
      const kind = random();
      const isCrumb = kind < 0.025, isInside = !isCrumb && kind < 0.2;

      // Bright and dark grains gather in patches, with some of each everywhere.
      const patch = Math.sin(2.6 * x + 1.9 * Math.sin(2.4 * y)) + Math.sin(2.9 * z + 1.7 * Math.sin(2.5 * x)) + 0.5 * Math.sin(7 * y + 3 * z);
      const isBright = random() < (isCrumb ? 0.95 : 0.14 + 0.74 / (1 + Math.exp(-5 * (patch + 0.35))));
      if (isCrumb) {
        const inside = Math.cbrt(random());
        [x, y, z] = [x * inside, y * inside, z * inside];
      }
      const depth = isInside ? 0.45 + 0.48 * random() : 0.95 + 0.07 * random();
      seeds.set([x, y, z, isCrumb ? 1 : depth], i * 4);
      traits.set([
        0.0058 + 0.0068 * random() ** 2,
        isBright ? 0.85 + 0.15 * random() : 0.06 * random(),
        random(),
        isCrumb ? Math.floor(random() * CRUMB_CLUSTERS) : -1
      ], i * 4);
    }
    return { seeds, traits };
  }

  private randomDirection(): [number, number, number] {
    const z = this.random() * 2 - 1;
    const angle = this.random() * Math.PI * 2;
    const flat = Math.sqrt(1 - z * z);
    return [flat * Math.cos(angle), flat * Math.sin(angle), z];
  }

  private createState(): GrainState {
    const { gl } = this;
    const place = this.buffer(this.count * 16, gl.DYNAMIC_COPY);
    const motion = this.buffer(this.count * 16, gl.DYNAMIC_COPY);
    const normal = this.buffer(this.count * 16, gl.DYNAMIC_COPY);
    const output = gl.createTransformFeedback()!;
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, output);
    [place, motion, normal].forEach((buffer, index) => gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, index, buffer));
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    return {
      place, motion, normal, output,
      moveInput: this.input(this.mover, {
        seed: this.seeds, traits: this.traits, place, motion, shapePlace: this.shapePlaces, shapeNormal: this.shapeNormals
      }),
      drawInput: this.input(this.painter, { traits: this.traits, place, normal })
    };
  }

  private buffer(content: Float32Array | number, usage: number): WebGLBuffer {
    const { gl } = this;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (typeof content === 'number') gl.bufferData(gl.ARRAY_BUFFER, content, usage);
    else gl.bufferData(gl.ARRAY_BUFFER, content, usage);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    return buffer;
  }

  private input({ program }: Program, buffers: Record<string, WebGLBuffer>): WebGLVertexArrayObject {
    const { gl } = this;
    const input = gl.createVertexArray()!;
    gl.bindVertexArray(input);
    for (const [name, buffer] of Object.entries(buffers)) {
      const location = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, name === 'shapeNormal' ? 3 : 4, gl.FLOAT, false, 0, 0);
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    return input;
  }

  private link(vertexSource: string, fragmentSource: string, outputs?: string[]): Program {
    const { gl } = this;
    const program = gl.createProgram()!;
    const shaders = ([[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const).map(([type, source]) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    if (outputs) gl.transformFeedbackVaryings(program, outputs, gl.SEPARATE_ATTRIBS);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(['The grain shaders do not work here:', gl.getProgramInfoLog(program), ...shaders.map(shader => gl.getShaderInfoLog(shader))].join(' '));
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      uniform: name => {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
        return locations.get(name)!;
      }
    };
  }
}

/** Turns around the upright axis, then nods; column by column, as WebGL reads it. */
function rotation(yaw: number, tilt: number): number[] {
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosTilt = Math.cos(tilt), sinTilt = Math.sin(tilt);
  return [
    cosYaw, sinYaw * sinTilt, -sinYaw * cosTilt,
    0, cosTilt, sinTilt,
    sinYaw, -cosYaw * sinTilt, cosYaw * cosTilt
  ];
}
