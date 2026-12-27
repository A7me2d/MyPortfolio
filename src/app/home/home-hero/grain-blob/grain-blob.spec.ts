import { GrainBlob } from './grain-blob';
import { sampleShape } from './grain-shapes';

const COUNT = 3000;
const HELD = 100;

describe('GrainBlob', () => {
  let canvas: HTMLCanvasElement;
  let blob: GrainBlob;
  let time: number;

  /** Runs the blob for some seconds at 30 frames a second. */
  const run = (seconds: number, pointer: Parameters<GrainBlob['step']>[2] = null) => {
    for (let i = 0; i < seconds * 30; i++) blob.step(1 / 30, time += 1 / 30, pointer);
  };
  /** Reads the grains back from the graphics card. */
  const grains = () => {
    const gl = blob['gl'], state = blob['states'][blob['current']];
    const [places, motions] = [state.place, state.motion].map(buffer => {
      const data = new Float32Array(COUNT * 4);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      return data;
    });
    return Array.from({ length: COUNT }, (_, i) => ({ x: places[i * 4], y: places[i * 4 + 1], loose: motions[i * 4 + 3] }));
  };
  const looseCount = () => grains().filter(grain => grain.loose > 0).length;
  const countNearMiddle = () => grains().filter(grain => Math.hypot(grain.x, grain.y) < 0.25).length;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    if (!document.createElement('canvas').getContext('webgl2')) return pending('This browser has no WebGL 2');
    canvas.style.cssText = 'display: block; width: 200px; height: 100px';
    document.body.append(canvas);
    // A fixed sequence, so every run builds the same blob.
    let seed = 7;
    blob = new GrainBlob(canvas, COUNT, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    time = 6;
    blob.settle(time);
  });

  afterEach(() => {
    blob?.dispose();
    canvas.remove();
  });

  it('gathers itself from scattered grains', () => {
    blob.scatter();
    expect(looseCount()).toBe(COUNT);
    run(8);
    expect(looseCount()).toBe(0);
    expect(blob['gl'].getError()).toBe(0);
  });

  it('loses grains where the cursor passes and mends itself afterwards', () => {
    expect(looseCount()).toBe(0);
    run(0.3, { x: 0, y: 0, vx: 3, vy: 0 });
    const knockedOff = looseCount();
    expect(knockedOff).toBeGreaterThan(50);
    expect(knockedOff).toBeLessThan(COUNT / 2);

    run(10);
    expect(looseCount()).toBe(0);
  });

  it('carries a held piece with the cursor and throws it on release', () => {
    blob.grab(0, 0);
    run(1, { x: 2, y: 0, vx: 0, vy: 0 });
    const piece = grains().flatMap((grain, i) => grain.loose >= HELD ? [i] : []);
    const averageX = () => { const all = grains(); return piece.reduce((sum, i) => sum + all[i].x, 0) / piece.length; };
    expect(piece.length).toBeGreaterThan(50);
    const held = averageX();
    expect(held).toBeCloseTo(2, 0);

    blob.release(4, 0);
    run(0.2);
    expect(averageX()).toBeGreaterThan(held + 0.1);
    expect(grains().some(grain => grain.loose >= HELD)).toBe(false);
  });

  it('turns into a shape and back into the lump', () => {
    const whole = countNearMiddle();
    expect(whole).toBeGreaterThan(50);
    blob.setShape(sampleShape('circle', COUNT));
    blob.shaped = 1;
    run(0.1);
    // A ring: nothing in the middle, and everything within reach.
    expect(countNearMiddle()).toBe(0);
    expect(Math.max(...grains().map(grain => Math.hypot(grain.x, grain.y)))).toBeLessThan(1.5);

    blob.shaped = 0;
    run(0.1);
    expect(countNearMiddle()).toBeGreaterThan(whole / 2);
  });

  it('is blasted open by a click, even one that ends before the next frame', () => {
    const whole = countNearMiddle();
    blob.grab(0, 0);
    blob.release();
    blob.burst(0, 0);
    run(0.4);
    expect(countNearMiddle()).toBeLessThan(whole / 2);
  });

  it('is drawn where it is told to, in the given colours', () => {
    blob.setColors({ base: [0, 255, 0], hot: [0, 255, 0], dark: [0, 80, 0] });
    blob.draw({ x: 150, y: 50, radius: 30 });
    // Copy at once: WebGL clears its picture after the frame.
    const copy = document.createElement('canvas');
    copy.width = 200;
    copy.height = 100;
    const context = copy.getContext('2d')!;
    context.drawImage(canvas, 0, 0, 200, 100);
    const [red, green, , alpha] = context.getImageData(150, 50, 1, 1).data;
    expect(alpha).toBeGreaterThan(200);
    expect(green).toBeGreaterThan(red);
    expect(context.getImageData(40, 50, 1, 1).data[3]).toBe(0);
  });
});
