// @vitest-environment node
// Geometry metrics must work without a DOM; this suite runs in plain Node.
import { describe, it, expect } from "vitest";
import {
  buildLengthIndex,
  computeBoundingBox,
  pointAtLength,
  tangentAtLength,
  type PathSegment,
} from "./geometry";

interface Builder {
  segments: PathSegment[];
  move(x: number, y: number): Builder;
  line(x: number, y: number): Builder;
  quad(cx: number, cy: number, x: number, y: number): Builder;
  cubic(
    c1x: number,
    c1y: number,
    c2x: number,
    c2y: number,
    x: number,
    y: number
  ): Builder;
  arc(
    rx: number,
    ry: number,
    rotation: number,
    largeArc: 0 | 1,
    sweep: 0 | 1,
    x: number,
    y: number
  ): Builder;
  close(): Builder;
}

/** Minimal segment recorder mirroring the Path command transitions. */
const build = (): Builder => {
  const segments: PathSegment[] = [];
  let pen = { x: 0, y: 0 };
  let anchor = { x: 0, y: 0 };

  const api: Builder = {
    segments,
    move(x, y) {
      segments.push({ type: "move", start: { ...pen }, end: { x, y } });
      pen = { x, y };
      anchor = { x, y };
      return api;
    },
    line(x, y) {
      segments.push({ type: "line", start: { ...pen }, end: { x, y } });
      pen = { x, y };
      return api;
    },
    quad(cx, cy, x, y) {
      segments.push({
        type: "quad",
        start: { ...pen },
        control: { x: cx, y: cy },
        end: { x, y },
      });
      pen = { x, y };
      return api;
    },
    cubic(c1x, c1y, c2x, c2y, x, y) {
      segments.push({
        type: "cubic",
        start: { ...pen },
        control1: { x: c1x, y: c1y },
        control2: { x: c2x, y: c2y },
        end: { x, y },
      });
      pen = { x, y };
      return api;
    },
    arc(rx, ry, rotation, largeArc, sweep, x, y) {
      segments.push({
        type: "arc",
        start: { ...pen },
        end: { x, y },
        rx,
        ry,
        rotation,
        arc: largeArc,
        sweep,
      });
      pen = { x, y };
      return api;
    },
    close() {
      segments.push({ type: "close", start: { ...pen }, end: { ...anchor } });
      pen = { ...anchor };
      return api;
    },
  };

  return api;
};

describe("computeBoundingBox", () => {
  it("returns a zeroed box for a path with no geometry", () => {
    expect(computeBoundingBox([])).toEqual({
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
    });
  });

  it("ignores move commands", () => {
    const bbox = computeBoundingBox(build().move(50, 50).segments);
    expect(bbox).toEqual({
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
    });
  });

  it("uses the vertices of linear segments", () => {
    const { segments } = build()
      .move(10, 20)
      .line(110, 20)
      .line(110, 70)
      .line(10, 70)
      .close();
    expect(computeBoundingBox(segments)).toEqual({
      minX: 10,
      minY: 20,
      maxX: 110,
      maxY: 70,
      width: 100,
      height: 50,
    });
  });

  it("uses true cubic extrema rather than control points", () => {
    const { segments } = build()
      .move(50, 50)
      .cubic(50, 150, 150, 150, 150, 50);
    // Control points reach y = 150 but the curve only reaches y = 125.
    expect(computeBoundingBox(segments)).toEqual({
      minX: 50,
      minY: 50,
      maxX: 150,
      maxY: 125,
      width: 100,
      height: 75,
    });
  });

  it("uses true quadratic extrema", () => {
    const { segments } = build().move(0, 0).quad(50, -100, 100, 0);
    const bbox = computeBoundingBox(segments);
    expect(bbox.minY).toBeCloseTo(-50, 10);
    expect(bbox.maxY).toBe(0);
    expect(bbox.width).toBeCloseTo(100, 10);
    expect(bbox.height).toBeCloseTo(50, 10);
  });

  it("captures curve extrema that fall outside the endpoints", () => {
    // A cubic that overshoots above and below its endpoints.
    const { segments } = build()
      .move(0, 0)
      .cubic(0, -200, 100, 200, 100, 0);
    const bbox = computeBoundingBox(segments);
    expect(bbox.minY).toBeLessThan(-50);
    expect(bbox.maxY).toBeGreaterThan(50);
    expect(bbox.minX).toBeCloseTo(0, 10);
    expect(bbox.maxX).toBeCloseTo(100, 10);
  });

  it("reflects the swept extent of an elliptical arc", () => {
    const { segments } = build().move(0, 0).arc(100, 50, 0, 0, 1, 200, 0);
    const bbox = computeBoundingBox(segments);
    expect(bbox.minX).toBeCloseTo(0, 8);
    expect(bbox.minY).toBeCloseTo(-50, 8);
    expect(bbox.maxX).toBeCloseTo(200, 8);
    expect(bbox.maxY).toBeCloseTo(0, 8);
    expect(bbox.width).toBeCloseTo(200, 8);
    expect(bbox.height).toBeCloseTo(50, 8);
  });

  it("reflects a full circle drawn with two arcs", () => {
    const { segments } = build()
      .move(150, 100)
      .arc(50, 50, 0, 0, 1, 50, 100)
      .arc(50, 50, 0, 0, 1, 150, 100);
    const bbox = computeBoundingBox(segments);
    expect(bbox.minX).toBeCloseTo(50, 8);
    expect(bbox.minY).toBeCloseTo(50, 8);
    expect(bbox.maxX).toBeCloseTo(150, 8);
    expect(bbox.maxY).toBeCloseTo(150, 8);
  });

  it("is tight for rotated elliptical arcs", () => {
    const builder = build()
      .move(10, 20)
      .arc(120, 40, 35, 1, 1, 200, 100);
    const bbox = computeBoundingBox(builder.segments);
    const index = buildLengthIndex(builder.segments);

    // Every sampled point must be enclosed by the box, and the analytic
    // extents must not exceed the sampled extents by more than the sampling
    // resolution allows.
    let sampledMinX = Infinity;
    let sampledMinY = Infinity;
    let sampledMaxX = -Infinity;
    let sampledMaxY = -Infinity;
    const samples = 1000;
    for (let i = 0; i <= samples; i++) {
      const point = pointAtLength(index, (index.total * i) / samples);
      expect(point.x).toBeGreaterThanOrEqual(bbox.minX - 1e-6);
      expect(point.x).toBeLessThanOrEqual(bbox.maxX + 1e-6);
      expect(point.y).toBeGreaterThanOrEqual(bbox.minY - 1e-6);
      expect(point.y).toBeLessThanOrEqual(bbox.maxY + 1e-6);
      sampledMinX = Math.min(sampledMinX, point.x);
      sampledMinY = Math.min(sampledMinY, point.y);
      sampledMaxX = Math.max(sampledMaxX, point.x);
      sampledMaxY = Math.max(sampledMaxY, point.y);
    }

    expect(bbox.minX).toBeCloseTo(sampledMinX, 1);
    expect(bbox.minY).toBeCloseTo(sampledMinY, 1);
    expect(bbox.maxX).toBeCloseTo(sampledMaxX, 1);
    expect(bbox.maxY).toBeCloseTo(sampledMaxY, 1);
  });

  it("treats a degenerate arc as a straight line", () => {
    const { segments } = build().move(0, 0).arc(0, 50, 0, 0, 1, 100, 0);
    expect(computeBoundingBox(segments)).toEqual({
      minX: 0,
      minY: 0,
      maxX: 100,
      maxY: 0,
      width: 100,
      height: 0,
    });
    expect(buildLengthIndex(segments).total).toBeCloseTo(100, 8);
  });
});

describe("buildLengthIndex", () => {
  it("measures straight lines with exact Euclidean distance", () => {
    const index = buildLengthIndex(build().move(0, 0).line(300, 400).segments);
    expect(index.total).toBeCloseTo(500, 10);
  });

  it("includes the closing segment", () => {
    const index = buildLengthIndex(
      build().move(0, 0).line(100, 0).line(100, 100).close().segments
    );
    expect(index.total).toBeCloseTo(100 + 100 + 100 * Math.SQRT2, 8);
  });

  it("excludes traversal jumps between disjoint subpaths", () => {
    const index = buildLengthIndex(
      build().move(0, 0).line(10, 0).move(100, 100).line(110, 100).segments
    );
    expect(index.total).toBeCloseTo(20, 10);
  });

  it("measures circles drawn with arcs", () => {
    const index = buildLengthIndex(
      build()
        .move(150, 100)
        .arc(50, 50, 0, 0, 1, 50, 100)
        .arc(50, 50, 0, 0, 1, 150, 100).segments
    );
    expect(index.total).toBeCloseTo(100 * Math.PI, 6);
  });

  it("matches a dense polyline approximation of a cubic curve", () => {
    const p0 = { x: 0, y: 0 };
    const p1 = { x: 0, y: 100 };
    const p2 = { x: 100, y: 100 };
    const p3 = { x: 100, y: 0 };

    const at = (t: number) => {
      const mt = 1 - t;
      return {
        x:
          mt * mt * mt * p0.x +
          3 * mt * mt * t * p1.x +
          3 * mt * t * t * p2.x +
          t * t * t * p3.x,
        y:
          mt * mt * mt * p0.y +
          3 * mt * mt * t * p1.y +
          3 * mt * t * t * p2.y +
          t * t * t * p3.y,
      };
    };

    const steps = 20000;
    let bruteForce = 0;
    let previous = at(0);
    for (let i = 1; i <= steps; i++) {
      const current = at(i / steps);
      bruteForce += Math.hypot(current.x - previous.x, current.y - previous.y);
      previous = current;
    }

    const index = buildLengthIndex(
      build().move(0, 0).cubic(0, 100, 100, 100, 100, 0).segments
    );

    expect(index.total).toBeCloseTo(bruteForce, 3);
    expect(Math.abs(index.total - bruteForce) / bruteForce).toBeLessThan(1e-4);
  });

  it("reports zero length for degenerate segments", () => {
    const index = buildLengthIndex(
      build().move(50, 50).line(50, 50).segments
    );
    expect(index.total).toBe(0);
    expect(index.samplers).toHaveLength(0);
  });
});

describe("pointAtLength", () => {
  it("returns the midpoint of a straight line", () => {
    const index = buildLengthIndex(build().move(0, 0).line(300, 400).segments);
    expect(pointAtLength(index, 250)).toEqual({ x: 150, y: 200 });
  });

  it("clamps distances below zero to the path start", () => {
    const index = buildLengthIndex(build().move(0, 0).line(300, 400).segments);
    expect(pointAtLength(index, -50)).toEqual({ x: 0, y: 0 });
  });

  it("clamps distances beyond the total length to the path end", () => {
    const index = buildLengthIndex(build().move(0, 0).line(300, 400).segments);
    expect(pointAtLength(index, 1000)).toEqual({ x: 300, y: 400 });
  });

  it("walks across disjoint subpaths in command order", () => {
    const index = buildLengthIndex(
      build().move(0, 0).line(10, 0).move(100, 100).line(110, 100).segments
    );
    const point = pointAtLength(index, 15);
    expect(point.x).toBeCloseTo(105, 8);
    expect(point.y).toBeCloseTo(100, 8);
  });

  it("samples circles by arc length", () => {
    const index = buildLengthIndex(
      build()
        .move(150, 100)
        .arc(50, 50, 0, 0, 1, 50, 100)
        .arc(50, 50, 0, 0, 1, 150, 100).segments
    );
    const quarter = pointAtLength(index, (100 * Math.PI) / 4);
    expect(quarter.x).toBeCloseTo(100, 6);
    expect(quarter.y).toBeCloseTo(150, 6);
  });
});

describe("tangentAtLength", () => {
  it("returns a normalized vector and degree angle for a line", () => {
    const index = buildLengthIndex(build().move(0, 0).line(300, 400).segments);
    const tangent = tangentAtLength(index, 250);
    expect(tangent.x).toBeCloseTo(0.6, 10);
    expect(tangent.y).toBeCloseTo(0.8, 10);
    expect(tangent.angle).toBeCloseTo(53.13010235, 6);
    expect(Math.hypot(tangent.x, tangent.y)).toBeCloseTo(1, 10);
  });

  it("points along the direction of traversal", () => {
    const index = buildLengthIndex(build().move(300, 400).line(0, 0).segments);
    const tangent = tangentAtLength(index, 100);
    expect(tangent.angle).toBeCloseTo(-126.86989765, 6);
  });

  it("follows the circle tangent direction", () => {
    const index = buildLengthIndex(
      build()
        .move(150, 100)
        .arc(50, 50, 0, 0, 1, 50, 100)
        .arc(50, 50, 0, 0, 1, 150, 100).segments
    );
    // A quarter of the circumference reaches the bottom of the circle.
    const tangent = tangentAtLength(index, (100 * Math.PI) / 4);
    expect(tangent.angle).toBeCloseTo(180, 6);
    expect(tangent.x).toBeCloseTo(-1, 6);
    expect(tangent.y).toBeCloseTo(0, 6);
  });

  it("defaults gracefully when the derivative vanishes", () => {
    const index = buildLengthIndex(
      build().move(0, 0).cubic(0, 0, 100, 100, 100, 100).segments
    );
    const tangent = tangentAtLength(index, 0);
    expect(Math.hypot(tangent.x, tangent.y)).toBeCloseTo(1, 8);
    expect(Number.isFinite(tangent.angle)).toBe(true);
  });
});
