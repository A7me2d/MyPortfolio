/** Seconds without a touch before the first shape. */
const PATIENCE = 2.5;
const FORMING = 2.4;
const SHOWING = 5;
/** How long the lump rests between two shapes. */
const RESTING = 2.5;
/** A touch turns the shape back into the lump faster than it formed. */
const YIELDING = 0.9;

/** Decides which shape the grains form, and how far it is formed, while nobody touches them. */
export class ShapeShow {
  /** Which shape is shown now or next. */
  index: number;
  /** 0 for the lump, 1 for the finished shape. */
  amount = 0;

  private waiting = PATIENCE;
  private showing = 0;
  private forming = false;
  /** The shapes not shown yet in this round, in random order. */
  private upcoming: number[] = [];

  constructor(private readonly shapeCount: number, private readonly random: () => number = Math.random) {
    this.index = this.draw();
  }

  /** The visitor touches the grains: back to the lump, and wait again. */
  touch(): void {
    this.waiting = PATIENCE;
    this.forming = false;
  }

  update(delta: number): void {
    if (this.forming) {
      this.amount = Math.min(1, this.amount + delta / FORMING);
      if (this.amount === 1 && (this.showing += delta) >= SHOWING) {
        this.forming = false;
        this.waiting = RESTING;
      }
      return;
    }
    if (this.amount > 0) {
      const isTouched = this.waiting === PATIENCE;
      this.amount = Math.max(0, this.amount - delta / (isTouched ? YIELDING : FORMING));
      // The next shape may only be set up once nothing is left of this one.
      if (this.amount === 0) this.index = this.draw();
      return;
    }
    this.waiting -= delta;
    if (this.waiting <= 0) {
      this.forming = true;
      this.showing = 0;
    }
  }

  /** Every shape has its turn before one comes back, and never twice in a row. */
  private draw(): number {
    if (!this.upcoming.length) {
      this.upcoming = Array.from({ length: this.shapeCount }, (_, index) => index);
      for (let i = this.shapeCount - 1; i > 0; i--) {
        const other = Math.floor(this.random() * (i + 1));
        [this.upcoming[i], this.upcoming[other]] = [this.upcoming[other], this.upcoming[i]];
      }
      if (this.upcoming[this.shapeCount - 1] === this.index) this.upcoming.reverse();
    }
    return this.upcoming.pop()!;
  }
}
