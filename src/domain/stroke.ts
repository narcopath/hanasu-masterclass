/** Stroke geometry for handwriting checks, in KanjiVG's 109 x 109 coordinate space. */
export interface Point {
  x: number;
  y: number;
}

export const BOX = 109;

const cubic = (a: number, b: number, c: number, d: number, t: number): number => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/** Turns an SVG path using M, L, C and S (absolute or relative) into a polyline. */
export function samplePath(d: string, steps = 12): Point[] {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) ?? [];
  const out: Point[] = [];
  let i = 0;
  let cmd = '';
  let pos: Point = { x: 0, y: 0 };
  let ctrl: Point | null = null;
  const num = () => Number(tokens[i++]);
  const point = (relative: boolean): Point => {
    const x = num();
    const y = num();
    return relative ? { x: pos.x + x, y: pos.y + y } : { x, y };
  };
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i] as string)) cmd = tokens[i++] as string;
    const rel = cmd === cmd.toLowerCase();
    const kind = cmd.toUpperCase();
    if (kind === 'M' || kind === 'L') {
      pos = point(rel);
      ctrl = null;
      out.push(pos);
      if (kind === 'M') cmd = rel ? 'l' : 'L';
    } else if (kind === 'C' || kind === 'S') {
      const c1: Point =
        kind === 'C' ? point(rel) : ctrl ? { x: 2 * pos.x - ctrl.x, y: 2 * pos.y - ctrl.y } : pos;
      const c2 = point(rel);
      const end = point(rel);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        out.push({
          x: cubic(pos.x, c1.x, c2.x, end.x, t),
          y: cubic(pos.y, c1.y, c2.y, end.y, t),
        });
      }
      pos = end;
      ctrl = c2;
    } else {
      break;
    }
  }
  return out;
}

const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export const pathLength = (line: readonly Point[]): number =>
  line.reduce((sum, p, i) => (i === 0 ? 0 : sum + dist(line[i - 1] as Point, p)), 0);

/** `count` points evenly spaced along the line. */
export function resample(line: readonly Point[], count: number): Point[] {
  const first = line[0];
  if (!first) return [];
  const total = pathLength(line);
  const out: Point[] = [];
  let seg = 1;
  let walked = 0;
  for (let n = 0; n < count; n++) {
    const want = (total * n) / (count - 1);
    while (seg < line.length - 1 && walked + dist(line[seg - 1]!, line[seg]!) < want) {
      walked += dist(line[seg - 1]!, line[seg]!);
      seg++;
    }
    const a = line[seg - 1] ?? first;
    const b = line[seg] ?? a;
    const len = dist(a, b);
    const t = len === 0 ? 0 : Math.min(1, (want - walked) / len);
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return out;
}

export type StrokeVerdict = 'ok' | 'reversed' | 'position' | 'shape';

const ENDS = 22;
const MEAN = 14;

/** Compares one drawn stroke with the model stroke, including its direction. */
export function checkStroke(drawn: readonly Point[], model: readonly Point[]): StrokeVerdict {
  const a = resample(drawn, 24);
  const b = resample(model, 24);
  if (a.length === 0 || b.length === 0) return 'shape';
  const start = b[0]!;
  const end = b[b.length - 1]!;
  const forward = dist(a[0]!, start) <= ENDS && dist(a[a.length - 1]!, end) <= ENDS;
  if (!forward) {
    const backward = dist(a[0]!, end) <= ENDS && dist(a[a.length - 1]!, start) <= ENDS;
    return backward && dist(start, end) > ENDS / 2 ? 'reversed' : 'position';
  }
  const mean = a.reduce((sum, p, i) => sum + dist(p, b[i]!), 0) / a.length;
  const ratio = pathLength(drawn) / Math.max(pathLength(model), 1);
  if (mean > MEAN || ratio > 2 || (pathLength(model) > ENDS && ratio < 0.55)) return 'shape';
  return 'ok';
}
