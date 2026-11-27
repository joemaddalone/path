/**
 * Analytical geometry engine for SVG path segments.
 *
 * Every calculation here is pure mathematics: no DOM, no browser APIs and no
 * external dependencies. That makes pen tracking, bounding boxes, lengths, and
 * distance sampling available in Node.js, SSR, Web Workers and headless tests.
 */

/** A 2D coordinate on the Cartesian plane. */
export interface Point {
  x: number;
  y: number;
}

/** Axis-aligned rectangle enclosing all drawn geometry of a path. */
export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

/** Trajectory direction along a path at a given distance. */
export interface Tangent {
  /** Direction of travel in degrees (-180 to 180); 0 points along positive X. */
  angle: number;
  /** Normalized direction vector component along X. */
  x: number;
  /** Normalized direction vector component along Y. */
  y: number;
}

export type SegmentType = "move" | "line" | "quad" | "cubic" | "arc" | "close";

export interface BaseSegment {
  type: SegmentType;
  start: Point;
  end: Point;
  /**
   * Original SVG command letter, in uppercase.
   *
   * Preserved so serialization keeps compact forms such as `H`, `V`, `S` and
   * `T` after normalization instead of rewriting them as generic lines or
   * curves.
   */
  cmd?: string;
  /** Cached arc length, populated the first time metrics are computed. */
  length?: number;
}

export interface MoveSegment extends BaseSegment {
  type: "move";
}

export interface LineSegment extends BaseSegment {
  type: "line";
}

export interface QuadSegment extends BaseSegment {
  type: "quad";
  control: Point;
}

export interface CubicSegment extends BaseSegment {
  type: "cubic";
  control1: Point;
  control2: Point;
}

export interface ArcSegment extends BaseSegment {
  type: "arc";
  rx: number;
  ry: number;
  rotation: number;
  arc: 0 | 1;
  sweep: 0 | 1;
}

export interface CloseSegment extends BaseSegment {
  type: "close";
}

export type PathSegment =
  | MoveSegment
  | LineSegment
  | QuadSegment
  | CubicSegment
  | ArcSegment
  | CloseSegment;

/** A single contour: one anchor plus the drawing segments that follow it. */
export interface Subpath {
  /** Anchor established by the move that opened this subpath. */
  start: Point;
  /** Drawing segments, excluding the opening move. */
  segments: PathSegment[];
  /** True when the contour terminates with a close command. */
  closed: boolean;
}

const EPSILON = 1e-12;
const TWO_PI = Math.PI * 2;

/** Subinterval counts for adaptive Gauss-Legendre arc length integration. */
const QUAD_SUBDIVISIONS = 4;
const CUBIC_SUBDIVISIONS = 8;
/** Maximum angular span (radians) per arc integration subinterval. */
const ARC_SLICE = Math.PI / 8;

/** 5-point Gauss-Legendre nodes and weights on [-1, 1]. */
const GL_NODES = [
  0, -0.5384693101056831, 0.5384693101056831, -0.906179845938664,
  0.906179845938664,
];
const GL_WEIGHTS = [
  0.5688888888888889, 0.4786286704993665, 0.4786286704993665,
  0.2369268850561891, 0.2369268850561891,
];

/** A segment prepared for length and coordinate sampling. */
export interface SegmentSampler {
  segment: PathSegment;
  /** Total arc length of the segment. */
  length: number;
  /** Coordinates at parametric position `t` in [0, 1]. */
  pointAt(t: number): Point;
  /** First derivative at parametric position `t` in [0, 1]. */
  derivativeAt(t: number): Point;
  /** Arc length from the segment start to parametric position `t` in [0, 1]. */
  lengthAt(t: number): number;
  /** Parametric position in [0, 1] reached after `local` user units. */
  invertLength(local: number): number;
}

/** Drawable segments plus their cumulative length table. */
export interface LengthIndex {
  samplers: SegmentSampler[];
  /** Cumulative length offsets; `offsets[i]` is the length before sampler `i`. */
  offsets: number[];
  total: number;
}

/**
 * Replace non-finite coordinates with 0 so downstream math never produces NaN.
 */
export const normalizePoint = (point: Point): Point => ({
  x: Number.isFinite(point.x) ? point.x : 0,
  y: Number.isFinite(point.y) ? point.y : 0,
});

/** Euclidean distance between two coordinates. */
export const distanceBetween = (a: Point, b: Point): number =>
  Math.hypot(b.x - a.x, b.y - a.y);

// ============================================================================
// CURVE EVALUATION
// ============================================================================

const quadPointAt = (
  start: Point,
  control: Point,
  end: Point,
  t: number
): Point => {
  const mt = 1 - t;
  const a = mt * mt;
  const b = 2 * mt * t;
  const c = t * t;
  return {
    x: a * start.x + b * control.x + c * end.x,
    y: a * start.y + b * control.y + c * end.y,
  };
};

const quadDerivativeAt = (
  start: Point,
  control: Point,
  end: Point,
  t: number
): Point => {
  const mt = 1 - t;
  return {
    x: 2 * mt * (control.x - start.x) + 2 * t * (end.x - control.x),
    y: 2 * mt * (control.y - start.y) + 2 * t * (end.y - control.y),
  };
};

const cubicPointAt = (
  start: Point,
  control1: Point,
  control2: Point,
  end: Point,
  t: number
): Point => {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return {
    x: a * start.x + b * control1.x + c * control2.x + d * end.x,
    y: a * start.y + b * control1.y + c * control2.y + d * end.y,
  };
};

const cubicDerivativeAt = (
  start: Point,
  control1: Point,
  control2: Point,
  end: Point,
  t: number
): Point => {
  const mt = 1 - t;
  const a = 3 * mt * mt;
  const b = 6 * mt * t;
  const c = 3 * t * t;
  return {
    x:
      a * (control1.x - start.x) +
      b * (control2.x - control1.x) +
      c * (end.x - control2.x),
    y:
      a * (control1.y - start.y) +
      b * (control2.y - control1.y) +
      c * (end.y - control2.y),
  };
};

// ============================================================================
// ELLIPTICAL ARC PARAMETERIZATION (W3C SVG implementation notes)
// ============================================================================

interface ArcParameters {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  phi: number;
  theta1: number;
  deltaTheta: number;
}

/**
 * Convert endpoint parameterization to center parameterization.
 * Returns null when the arc degenerates into a straight line.
 */
const arcParameters = (segment: ArcSegment): ArcParameters | null => {
  const { start, end } = segment;
  let rx = Math.abs(segment.rx);
  let ry = Math.abs(segment.ry);

  if (rx < EPSILON || ry < EPSILON) return null;
  if (distanceBetween(start, end) < EPSILON) return null;

  const phi = (((segment.rotation % 360) * Math.PI) / 180) % TWO_PI;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (start.x - end.x) / 2;
  const dy2 = (start.y - end.y) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const scale = Math.sqrt(lambda);
    rx *= scale;
    ry *= scale;
  }

  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const x1p2 = x1p * x1p;
  const y1p2 = y1p * y1p;
  const denominator = rx2 * y1p2 + ry2 * x1p2;
  if (denominator < EPSILON) return null;

  const numerator = rx2 * ry2 - denominator;
  const sign = segment.arc === segment.sweep ? -1 : 1;
  const coef = sign * Math.sqrt(Math.max(0, numerator / denominator));

  const cxp = (coef * rx * y1p) / ry;
  const cyp = (-coef * ry * x1p) / rx;

  const cx = cosPhi * cxp - sinPhi * cyp + (start.x + end.x) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (start.y + end.y) / 2;

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = Math.atan2(uy, ux);
  let deltaTheta = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  if (!segment.sweep && deltaTheta > 0) deltaTheta -= TWO_PI;
  if (segment.sweep && deltaTheta < 0) deltaTheta += TWO_PI;

  return { cx, cy, rx, ry, phi, theta1, deltaTheta };
};

const arcPointAtTheta = (params: ArcParameters, theta: number): Point => {
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);
  const cosPhi = Math.cos(params.phi);
  const sinPhi = Math.sin(params.phi);
  return {
    x:
      params.cx +
      params.rx * cosTheta * cosPhi -
      params.ry * sinTheta * sinPhi,
    y:
      params.cy +
      params.rx * cosTheta * sinPhi +
      params.ry * sinTheta * cosPhi,
  };
};

/** Derivative with respect to the parametric value `t` in [0, 1]. */
const arcDerivativeAt = (params: ArcParameters, t: number): Point => {
  const theta = params.theta1 + params.deltaTheta * t;
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);
  const cosPhi = Math.cos(params.phi);
  const sinPhi = Math.sin(params.phi);
  return {
    x:
      (-params.rx * sinTheta * cosPhi - params.ry * cosTheta * sinPhi) *
      params.deltaTheta,
    y:
      (-params.rx * sinTheta * sinPhi + params.ry * cosTheta * cosPhi) *
      params.deltaTheta,
  };
};

/** True when `theta` falls inside the arc sweep. */
const withinArcSweep = (params: ArcParameters, theta: number): boolean => {
  const delta = params.deltaTheta;
  if (delta >= 0) {
    const offset = (((theta - params.theta1) % TWO_PI) + TWO_PI) % TWO_PI;
    return offset <= delta + 1e-9;
  }
  const offset = (((params.theta1 - theta) % TWO_PI) + TWO_PI) % TWO_PI;
  return offset <= -delta + 1e-9;
};

// ============================================================================
// LENGTH SAMPLING
// ============================================================================

/** 5-point Gauss-Legendre quadrature of `fn` over [a, b]. */
const gaussLegendre = (
  fn: (t: number) => number,
  a: number,
  b: number
): number => {
  if (b <= a) return 0;
  const half = (b - a) / 2;
  const mid = (a + b) / 2;
  let sum = 0;
  for (let i = 0; i < GL_NODES.length; i++) {
    sum += GL_WEIGHTS[i] * fn(mid + half * GL_NODES[i]);
  }
  return sum * half;
};

const createLineSampler = (segment: PathSegment): SegmentSampler => {
  const length =
    segment.type === "move" ? 0 : distanceBetween(segment.start, segment.end);
  const delta = {
    x: segment.end.x - segment.start.x,
    y: segment.end.y - segment.start.y,
  };
  return {
    segment,
    length,
    pointAt: (t) => ({
      x: segment.start.x + delta.x * t,
      y: segment.start.y + delta.y * t,
    }),
    derivativeAt: () => delta,
    lengthAt: (t) => (t <= 0 ? 0 : t >= 1 ? length : length * t),
    // Linear segments invert exactly, which keeps sampled points bit-stable.
    invertLength: (local) =>
      local <= 0 || length === 0 ? 0 : local >= length ? 1 : local / length,
  };
};

/**
 * Build a sampler for a smooth parametric segment by integrating its speed with
 * Gauss-Legendre quadrature over uniform subintervals.
 */
const createParametricSampler = (
  segment: PathSegment,
  pointAt: (t: number) => Point,
  derivativeAt: (t: number) => Point,
  subdivisions: number
): SegmentSampler => {
  const count = Math.max(1, Math.round(subdivisions));
  const speed = (t: number) => {
    const d = derivativeAt(t);
    return Math.hypot(d.x, d.y);
  };

  const cumulative: number[] = [0];
  for (let i = 1; i <= count; i++) {
    cumulative.push(
      cumulative[i - 1] + gaussLegendre(speed, (i - 1) / count, i / count)
    );
  }
  const length = cumulative[count];

  const lengthAt = (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return length;
    const index = Math.min(count - 1, Math.max(0, Math.floor(t * count)));
    return cumulative[index] + gaussLegendre(speed, index / count, t);
  };

  return {
    segment,
    length,
    pointAt,
    derivativeAt,
    lengthAt,
    invertLength: (local) => {
      let a = 0;
      let b = 1;
      for (let i = 0; i < 64 && b - a > 1e-12; i++) {
        const mid = (a + b) / 2;
        if (lengthAt(mid) < local) a = mid;
        else b = mid;
      }
      return (a + b) / 2;
    },
  };
};

/** Prepare a single segment for length and coordinate sampling. */
const createSampler = (segment: PathSegment): SegmentSampler => {
  switch (segment.type) {
    case "move":
    case "line":
    case "close":
      return createLineSampler(segment);
    case "quad": {
      const { start, control, end } = segment;
      return createParametricSampler(
        segment,
        (t) => quadPointAt(start, control, end, t),
        (t) => quadDerivativeAt(start, control, end, t),
        QUAD_SUBDIVISIONS
      );
    }
    case "cubic": {
      const { start, control1, control2, end } = segment;
      return createParametricSampler(
        segment,
        (t) => cubicPointAt(start, control1, control2, end, t),
        (t) => cubicDerivativeAt(start, control1, control2, end, t),
        CUBIC_SUBDIVISIONS
      );
    }
    case "arc": {
      const params = arcParameters(segment);
      // Per the SVG spec a zero radius collapses the arc into a straight line.
      if (!params) return createLineSampler(segment);
      const subdivisions = Math.max(
        1,
        Math.ceil(Math.abs(params.deltaTheta) / ARC_SLICE)
      );
      return createParametricSampler(
        segment,
        (t) => arcPointAtTheta(params, params.theta1 + params.deltaTheta * t),
        (t) => arcDerivativeAt(params, t),
        subdivisions
      );
    }
  }
};

/**
 * Build the cumulative arc-length table for a path.
 *
 * Move commands and zero-length segments are dropped so that distance sampling
 * never divides by zero and never counts invisible traversal jumps between
 * disjoint subpaths.
 */
export const buildLengthIndex = (segments: PathSegment[]): LengthIndex => {
  const samplers: SegmentSampler[] = [];
  for (const segment of segments) {
    const sampler = createSampler(segment);
    segment.length = sampler.length;
    if (sampler.length > EPSILON) {
      samplers.push(sampler);
    }
  }

  const offsets: number[] = [0];
  for (let i = 0; i < samplers.length; i++) {
    offsets.push(offsets[i] + samplers[i].length);
  }

  return { samplers, offsets, total: offsets[samplers.length] };
};

interface LocatedPoint {
  sampler: SegmentSampler;
  t: number;
}

/** Clamp `distance` and resolve it to a segment plus parametric position. */
const locate = (index: LengthIndex, distance: number): LocatedPoint | null => {
  const { samplers, offsets } = index;
  if (samplers.length === 0) return null;

  const requested = Number.isFinite(distance) ? distance : 0;
  const target = Math.min(Math.max(requested, 0), index.total);

  let low = 0;
  let high = samplers.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (offsets[mid + 1] <= target) low = mid + 1;
    else high = mid;
  }

  const sampler = samplers[low];
  const local = target - offsets[low];
  if (local <= 0) return { sampler, t: 0 };
  if (local >= sampler.length) return { sampler, t: 1 };

  return { sampler, t: sampler.invertLength(local) };
};

/** Coordinates at `distance` along the path, clamped to the path bounds. */
export const pointAtLength = (index: LengthIndex, distance: number): Point => {
  const located = locate(index, distance);
  if (!located) return { x: 0, y: 0 };
  return located.sampler.pointAt(located.t);
};

/** Trajectory direction at `distance` along the path, clamped to its bounds. */
export const tangentAtLength = (
  index: LengthIndex,
  distance: number
): Tangent => {
  const located = locate(index, distance);
  if (!located) return { angle: 0, x: 1, y: 0 };

  const { sampler, t } = located;
  let derivative = sampler.derivativeAt(t);

  // Control points coincident with an endpoint make the derivative vanish.
  if (Math.hypot(derivative.x, derivative.y) < 1e-9) {
    const nudged = t + 1e-6 <= 1 ? t + 1e-6 : Math.max(0, t - 1e-6);
    derivative = sampler.derivativeAt(nudged);
  }

  if (Math.hypot(derivative.x, derivative.y) < 1e-9) {
    const { start, end } = sampler.segment;
    derivative = { x: end.x - start.x, y: end.y - start.y };
  }

  const magnitude = Math.hypot(derivative.x, derivative.y);
  if (magnitude < 1e-9) return { angle: 0, x: 1, y: 0 };

  const x = derivative.x / magnitude;
  const y = derivative.y / magnitude;
  return { angle: (Math.atan2(y, x) * 180) / Math.PI, x, y };
};

// ============================================================================
// BOUNDING BOX
// ============================================================================

const EMPTY_BOUNDING_BOX: BoundingBox = {
  minX: 0,
  minY: 0,
  maxX: 0,
  maxY: 0,
  width: 0,
  height: 0,
};

/** Parametric position of a quadratic Bézier axis extremum, if interior. */
const quadExtremumT = (p0: number, p1: number, p2: number): number[] => {
  const denominator = p0 - 2 * p1 + p2;
  if (Math.abs(denominator) < EPSILON) return [];
  const t = (p0 - p1) / denominator;
  return t > 0 && t < 1 ? [t] : [];
};

/** Parametric positions of cubic Bézier axis extrema that fall in (0, 1). */
const cubicExtremumTs = (
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number[] => {
  const a = -p0 + 3 * p1 - 3 * p2 + p3;
  const b = 2 * (p0 - 2 * p1 + p2);
  const c = -p0 + p1;
  const roots: number[] = [];

  if (Math.abs(a) < EPSILON) {
    if (Math.abs(b) > EPSILON) roots.push(-c / b);
  } else {
    const discriminant = b * b - 4 * a * c;
    if (discriminant >= 0) {
      const root = Math.sqrt(discriminant);
      roots.push((-b + root) / (2 * a), (-b - root) / (2 * a));
    }
  }

  return roots.filter((t) => t > 0 && t < 1);
};

/**
 * Compute the tight mathematical bounding box of the drawn path geometry.
 *
 * Curves contribute their true extrema (derivative roots) and arcs contribute
 * extrema that fall inside their sweep, so the result is not inflated by
 * control points.
 */
export const computeBoundingBox = (segments: PathSegment[]): BoundingBox => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let hasGeometry = false;

  const include = (point: Point): void => {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
    hasGeometry = true;
    if (point.x < minX) minX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.x > maxX) maxX = point.x;
    if (point.y > maxY) maxY = point.y;
  };

  for (const segment of segments) {
    switch (segment.type) {
      case "move":
        break;

      case "line":
      case "close":
        include(segment.start);
        include(segment.end);
        break;

      case "quad": {
        include(segment.start);
        include(segment.end);
        const { start, control, end } = segment;
        const ts = [
          ...quadExtremumT(start.x, control.x, end.x),
          ...quadExtremumT(start.y, control.y, end.y),
        ];
        for (const t of ts) {
          include(quadPointAt(start, control, end, t));
        }
        break;
      }

      case "cubic": {
        include(segment.start);
        include(segment.end);
        const { start, control1, control2, end } = segment;
        const ts = [
          ...cubicExtremumTs(start.x, control1.x, control2.x, end.x),
          ...cubicExtremumTs(start.y, control1.y, control2.y, end.y),
        ];
        for (const t of ts) {
          include(cubicPointAt(start, control1, control2, end, t));
        }
        break;
      }

      case "arc": {
        include(segment.start);
        include(segment.end);
        const params = arcParameters(segment);
        if (!params) break;
        const cosPhi = Math.cos(params.phi);
        const sinPhi = Math.sin(params.phi);
        // x'(theta) = 0 and y'(theta) = 0 respectively, plus their antipodes.
        const xBase = Math.atan2(-params.ry * sinPhi, params.rx * cosPhi);
        const yBase = Math.atan2(params.ry * cosPhi, params.rx * sinPhi);
        for (const base of [xBase, yBase]) {
          for (let k = 0; k < 2; k++) {
            const theta = base + k * Math.PI;
            if (withinArcSweep(params, theta)) {
              include(arcPointAtTheta(params, theta));
            }
          }
        }
        break;
      }
    }
  }

  if (!hasGeometry) return { ...EMPTY_BOUNDING_BOX };

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
};

// ============================================================================
// CLONING & SUBPATH PARTITIONING
// ============================================================================

/** Deep copy a coordinate so two paths never share a mutable point. */
export const clonePoint = (point: Point): Point => ({ x: point.x, y: point.y });

/** Deep copy a segment, including its command letter and control points. */
export const cloneSegment = (segment: PathSegment): PathSegment => {
  const shared = {
    start: clonePoint(segment.start),
    end: clonePoint(segment.end),
    cmd: segment.cmd,
    length: segment.length,
  };

  switch (segment.type) {
    case "move":
      return { type: "move", ...shared };
    case "line":
      return { type: "line", ...shared };
    case "quad":
      return { type: "quad", ...shared, control: clonePoint(segment.control) };
    case "cubic":
      return {
        type: "cubic",
        ...shared,
        control1: clonePoint(segment.control1),
        control2: clonePoint(segment.control2),
      };
    case "arc":
      return {
        type: "arc",
        ...shared,
        rx: segment.rx,
        ry: segment.ry,
        rotation: segment.rotation,
        arc: segment.arc,
        sweep: segment.sweep,
      };
    case "close":
      return { type: "close", ...shared };
  }
};

/** Deep copy a segment list. */
export const cloneSegments = (segments: PathSegment[]): PathSegment[] =>
  segments.map(cloneSegment);

/**
 * Split a segment stream into subpaths at every move command.
 *
 * Drawing commands that appear before any move form an implicit subpath that
 * starts at the first segment's start point. Move-only subpaths are preserved so
 * anchors survive a reversal round trip. The returned segments are references to
 * the input stream, not copies.
 */
export const partitionSubpaths = (segments: PathSegment[]): Subpath[] => {
  const subpaths: Subpath[] = [];
  let current: Subpath | null = null;

  for (const segment of segments) {
    if (segment.type === "move") {
      current = { start: clonePoint(segment.end), segments: [], closed: false };
      subpaths.push(current);
      continue;
    }

    if (!current) {
      current = {
        start: clonePoint(segment.start),
        segments: [],
        closed: false,
      };
      subpaths.push(current);
    }

    current.segments.push(segment);
    current.closed = segment.type === "close";
  }

  return subpaths;
};

// ============================================================================
// SEGMENT REVERSAL
// ============================================================================

/**
 * Invert a single drawing segment.
 *
 * Lines swap endpoints, quadratics keep their control point, cubics swap their
 * control points, and arcs invert their sweep flag so the identical arc is
 * traced in the opposite direction. Smooth (`S`/`T`) segments are materialized
 * into their explicit form, because a reflected control point would no longer be
 * implicit after the segment order changes.
 */
export const reverseSegment = (segment: PathSegment): PathSegment => {
  const start = clonePoint(segment.end);
  const end = clonePoint(segment.start);

  switch (segment.type) {
    case "move":
      return { type: "move", cmd: "M", start, end };
    case "line":
      return { type: "line", cmd: "L", start, end };
    case "quad":
      return {
        type: "quad",
        cmd: "Q",
        start,
        end,
        control: clonePoint(segment.control),
      };
    case "cubic":
      return {
        type: "cubic",
        cmd: "C",
        start,
        end,
        control1: clonePoint(segment.control2),
        control2: clonePoint(segment.control1),
      };
    case "arc":
      return {
        type: "arc",
        cmd: "A",
        start,
        end,
        rx: segment.rx,
        ry: segment.ry,
        rotation: segment.rotation,
        arc: segment.arc,
        sweep: segment.sweep === 1 ? 0 : 1,
      };
    case "close":
      // A close is a straight edge back to the anchor, so reversing it is a line.
      return { type: "line", cmd: "L", start, end };
  }
};

/** A move that only positions the pen, used to open a reversed subpath. */
const anchorMove = (point: Point): MoveSegment => ({
  type: "move",
  cmd: "M",
  start: clonePoint(point),
  end: clonePoint(point),
});

/** Invert one subpath while keeping its contour topology. */
const reverseSubpath = (subpath: Subpath): PathSegment[] => {
  const drawing = subpath.segments;
  if (drawing.length === 0) return [anchorMove(subpath.start)];

  // The reversed traversal begins where the original one ended.
  const start = drawing[drawing.length - 1].end;
  const result: PathSegment[] = [anchorMove(start)];

  for (let i = drawing.length - 1; i >= 0; i--) {
    const segment = drawing[i];

    // A close that begins where it ends carries no geometry (a contour that
    // already returned to its anchor), so it never needs reversing.
    if (
      segment.type === "close" &&
      distanceBetween(segment.start, segment.end) < EPSILON
    ) {
      continue;
    }

    const reversed = reverseSegment(segment);

    // A closed contour ends where it begins, so a straight opening edge is
    // exactly the geometry a close command produces.
    if (subpath.closed && i === 0 && reversed.type === "line") {
      result.push({
        type: "close",
        cmd: "Z",
        start: clonePoint(reversed.start),
        end: clonePoint(reversed.end),
      });
      continue;
    }

    result.push(reversed);
  }

  // Curved opening edges must be drawn back to the anchor, then closed.
  if (subpath.closed && result[result.length - 1].type !== "close") {
    const anchor = result[result.length - 1].end;
    result.push({
      type: "close",
      cmd: "Z",
      start: clonePoint(anchor),
      end: clonePoint(anchor),
    });
  }

  return result;
};

/**
 * Reverse every subpath of a segment stream.
 *
 * Subpaths keep their relative order; only the traversal direction inside each
 * contour changes.
 */
export const reverseSegments = (segments: PathSegment[]): PathSegment[] =>
  partitionSubpaths(segments).flatMap(reverseSubpath);

// ============================================================================
// COMMAND SERIALIZATION
// ============================================================================

/** Command letters used when a segment carries no recorded command. */
const DEFAULT_COMMANDS: Record<SegmentType, string> = {
  move: "M",
  line: "L",
  quad: "Q",
  cubic: "C",
  arc: "A",
  close: "Z",
};

/** Avoid the `-0` string that subtracting identical coordinates can produce. */
const formatNumber = (value: number): string =>
  Object.is(value, -0) ? "0" : String(value);

/** Serialize a point as SVG argument text. */
const pointArgs = (point: Point): string =>
  `${formatNumber(point.x)} ${formatNumber(point.y)}`;

/** Absolute command letter for a segment. */
const commandOf = (segment: PathSegment): string =>
  (segment.cmd ?? DEFAULT_COMMANDS[segment.type]).toUpperCase();

/** Serialize one segment using absolute coordinates. */
const absoluteCommand = (segment: PathSegment): string => {
  const cmd = commandOf(segment);

  switch (segment.type) {
    case "move":
      return `M${pointArgs(segment.end)}`;
    case "close":
      return "Z";
    case "line":
      if (cmd === "H") return `H${formatNumber(segment.end.x)}`;
      if (cmd === "V") return `V${formatNumber(segment.end.y)}`;
      return `L${pointArgs(segment.end)}`;
    case "quad":
      if (cmd === "T") return `T${pointArgs(segment.end)}`;
      return `Q${pointArgs(segment.control)} ${pointArgs(segment.end)}`;
    case "cubic":
      if (cmd === "S") {
        return `S${pointArgs(segment.control2)} ${pointArgs(segment.end)}`;
      }
      return `C${pointArgs(segment.control1)} ${pointArgs(
        segment.control2
      )} ${pointArgs(segment.end)}`;
    case "arc":
      return `A${formatNumber(segment.rx)} ${formatNumber(
        segment.ry
      )} ${formatNumber(segment.rotation)} ${segment.arc} ${segment.sweep} ${
        pointArgs(segment.end)
      }`;
  }
};

/** Serialize one segment using offsets from the preceding pen position. */
const relativeCommand = (segment: PathSegment, index: number): string => {
  // The initial anchor stays absolute so the path still has an origin.
  if (index === 0) return absoluteCommand(segment);

  const cmd = commandOf(segment);
  const base = segment.start;
  const offsetX = (value: number): string => formatNumber(value - base.x);
  const offsetY = (value: number): string => formatNumber(value - base.y);
  const dx = offsetX(segment.end.x);
  const dy = offsetY(segment.end.y);

  switch (segment.type) {
    case "move":
      return `m${dx} ${dy}`;
    case "close":
      return "z";
    case "line":
      if (cmd === "H") return `h${dx}`;
      if (cmd === "V") return `v${dy}`;
      return `l${dx} ${dy}`;
    case "quad":
      if (cmd === "T") return `t${dx} ${dy}`;
      return `q${offsetX(segment.control.x)} ${offsetY(
        segment.control.y
      )} ${dx} ${dy}`;
    case "cubic":
      if (cmd === "S") {
        return `s${offsetX(segment.control2.x)} ${offsetY(
          segment.control2.y
        )} ${dx} ${dy}`;
      }
      return `c${offsetX(segment.control1.x)} ${offsetY(
        segment.control1.y
      )} ${offsetX(segment.control2.x)} ${offsetY(
        segment.control2.y
      )} ${dx} ${dy}`;
    case "arc":
      return `a${formatNumber(segment.rx)} ${formatNumber(
        segment.ry
      )} ${formatNumber(segment.rotation)} ${segment.arc} ${segment.sweep} ${dx} ${dy}`;
  }
};

/** Serialize a segment stream as absolute SVG commands. */
export const segmentsToAbsoluteCommands = (
  segments: PathSegment[]
): string[] => segments.map(absoluteCommand);

/** Serialize a segment stream as relative SVG commands. */
export const segmentsToRelativeCommands = (
  segments: PathSegment[]
): string[] => segments.map(relativeCommand);
