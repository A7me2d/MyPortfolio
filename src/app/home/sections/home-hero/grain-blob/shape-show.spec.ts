import { ShapeShow } from './shape-show';

describe('ShapeShow', () => {
  let show: ShapeShow;
  const run = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) show.update(1 / 60);
  };

  beforeEach(() => show = new ShapeShow(2));

  it('shows the shapes one after another while nobody touches the grains', () => {
    run(2);
    expect(show.amount).toBe(0);
    run(4);
    const first = show.index;
    expect(show.amount).toBe(1);
    // The first shape is finished with; the lump comes back before the next one.
    run(7);
    expect([show.index, show.amount]).toEqual([1 - first, 0]);
    run(5);
    expect([show.index, show.amount]).toEqual([1 - first, 1]);
    run(8);
    expect(show.index).toBe(first);
  });

  it('shows every shape once per round in a changing order, never one twice in a row', () => {
    show = new ShapeShow(5);
    const shown: number[] = [];
    for (let i = 0; i < 100; i++) {
      shown.push(show.index);
      const current = show.index;
      for (let steps = 0; show.index === current && steps < 300; steps++) show.update(0.1);
    }
    const rounds = Array.from({ length: 20 }, (_, i) => shown.slice(i * 5, i * 5 + 5));
    rounds.forEach(round => expect([...round].sort()).toEqual([0, 1, 2, 3, 4]));
    expect(new Set(rounds.map(String)).size).toBeGreaterThan(1);
    expect(shown.some((shape, i) => shape === shown[i + 1])).toBe(false);
  });

  it('gives way to a touch and stays a lump while it is touched', () => {
    run(6);
    expect(show.amount).toBe(1);
    for (let i = 0; i < 60; i++) {
      show.touch();
      show.update(1 / 60);
    }
    expect(show.amount).toBe(0);
    for (let i = 0; i < 300; i++) {
      show.touch();
      show.update(1 / 60);
    }
    expect(show.amount).toBe(0);
    run(6);
    expect(show.amount).toBe(1);
  });
});
