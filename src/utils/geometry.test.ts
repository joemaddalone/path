// @vitest-environment node
// Geometry metrics must work without a DOM; this suite runs in plain Node.
import { describe, it, expect } from "vitest";
import {
  applyMatrixToPoint,
  arcToCanvasCenter,
  buildLengthIndex,
  cloneSegments,
  computeBoundingBox,
  createRotationMatrix,
  createScaleMatrix,
  createTranslationMatrix,
  multiplyMatrices,
  partitionSubpaths,
  pointAtLength,
  renderSegmentsToCanvas,
  reverseSegments,
  segmentsToAbsoluteCommands,
  segmentsToRelativeCommands,
  tangentAtLength,
  transformSegments,
  type CanvasPathSink,
  type Matrix,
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

describe("cloneSegments", () => {
  it("copies points so two paths never share mutable state", () => {
    const source: PathSegment[] = [
      { type: "move", cmd: "M", start: { x: 0, y: 0 }, end: { x: 10, y: 10 } },
      {
        type: "cubic",
        cmd: "C",
        start: { x: 10, y: 10 },
        control1: { x: 20, y: 0 },
        control2: { x: 30, y: 20 },
        end: { x: 40, y: 10 },
      },
    ];

    const copy = cloneSegments(source);
    expect(copy).toEqual(source);
    expect(copy[1]).not.toBe(source[1]);

    copy[1].end.x = 999;
    expect(source[1].end.x).toBe(40);
  });
});

describe("partitionSubpaths", () => {
  it("splits at moves and marks closed contours", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      { type: "line", start: { x: 0, y: 0 }, end: { x: 10, y: 0 } },
      { type: "close", start: { x: 10, y: 0 }, end: { x: 0, y: 0 } },
      { type: "move", start: { x: 0, y: 0 }, end: { x: 50, y: 50 } },
      { type: "line", start: { x: 50, y: 50 }, end: { x: 60, y: 50 } },
    ];

    const subpaths = partitionSubpaths(segments);
    expect(subpaths).toHaveLength(2);
    expect(subpaths[0].start).toEqual({ x: 0, y: 0 });
    expect(subpaths[0].closed).toBe(true);
    expect(subpaths[0].segments).toHaveLength(2);
    expect(subpaths[1].start).toEqual({ x: 50, y: 50 });
    expect(subpaths[1].closed).toBe(false);
    expect(subpaths[1].segments).toHaveLength(1);
  });

  it("preserves move-only anchors", () => {
    const subpaths = partitionSubpaths([
      { type: "move", start: { x: 0, y: 0 }, end: { x: 10, y: 10 } },
    ]);

    expect(subpaths).toHaveLength(1);
    expect(subpaths[0].start).toEqual({ x: 10, y: 10 });
    expect(subpaths[0].segments).toHaveLength(0);
  });
});

describe("reverseSegments", () => {
  it("reverses a straight line", () => {
    const segments: PathSegment[] = [
      { type: "move", cmd: "M", start: { x: 10, y: 10 }, end: { x: 10, y: 10 } },
      { type: "line", cmd: "L", start: { x: 10, y: 10 }, end: { x: 100, y: 100 } },
    ];

    expect(segmentsToAbsoluteCommands(reverseSegments(segments))).toEqual([
      "M100 100",
      "L10 10",
    ]);
  });

  it("swaps cubic control points and materializes smooth commands", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "cubic",
        cmd: "S",
        start: { x: 0, y: 0 },
        control1: { x: 10, y: 20 },
        control2: { x: 30, y: 40 },
        end: { x: 50, y: 0 },
      },
    ];

    const reversed = reverseSegments(segments)[1];
    expect(reversed).toMatchObject({
      type: "cubic",
      cmd: "C",
      start: { x: 50, y: 0 },
      end: { x: 0, y: 0 },
      control1: { x: 30, y: 40 },
      control2: { x: 10, y: 20 },
    });
  });

  it("keeps the quadratic control point", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "quad",
        cmd: "T",
        start: { x: 0, y: 0 },
        control: { x: 50, y: -100 },
        end: { x: 100, y: 0 },
      },
    ];

    const reversed = reverseSegments(segments)[1];
    expect(reversed).toMatchObject({
      type: "quad",
      cmd: "Q",
      start: { x: 100, y: 0 },
      end: { x: 0, y: 0 },
      control: { x: 50, y: -100 },
    });
  });

  it("inverts the arc sweep flag and preserves radii and flags", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "arc",
        cmd: "A",
        start: { x: 0, y: 0 },
        end: { x: 100, y: 0 },
        rx: 50,
        ry: 25,
        rotation: 30,
        arc: 1,
        sweep: 1,
      },
    ];

    const reversed = reverseSegments(segments)[1];
    expect(reversed).toMatchObject({
      type: "arc",
      start: { x: 100, y: 0 },
      end: { x: 0, y: 0 },
      rx: 50,
      ry: 25,
      rotation: 30,
      arc: 1,
      sweep: 0,
    });
  });

  it("closes a reversed contour at its anchor", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      { type: "line", start: { x: 0, y: 0 }, end: { x: 100, y: 0 } },
      { type: "line", start: { x: 100, y: 0 }, end: { x: 100, y: 100 } },
      { type: "close", start: { x: 100, y: 100 }, end: { x: 0, y: 0 } },
    ];

    expect(segmentsToAbsoluteCommands(reverseSegments(segments))).toEqual([
      "M0 0",
      "L100 100",
      "L100 0",
      "Z",
    ]);
  });

  it("materializes a curved opening edge and closes behind it", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "quad",
        start: { x: 0, y: 0 },
        control: { x: 0, y: -100 },
        end: { x: 100, y: 0 },
      },
      { type: "line", start: { x: 100, y: 0 }, end: { x: 100, y: 50 } },
      { type: "close", start: { x: 100, y: 50 }, end: { x: 0, y: 0 } },
    ];

    const reversed = reverseSegments(segments);
    expect(segmentsToAbsoluteCommands(reversed)).toEqual([
      "M0 0",
      "L100 50",
      "L100 0",
      "Q0 -100 0 0",
      "Z",
    ]);

    const before = computeBoundingBox(segments);
    const after = computeBoundingBox(reversed);
    expect(after.minY).toBeCloseTo(before.minY, 8);
    expect(after.maxY).toBeCloseTo(before.maxY, 8);
  });

  it("reverses each subpath while preserving their order", () => {
    const segments = build()
      .move(0, 0)
      .line(10, 0)
      .move(100, 100)
      .line(110, 100).segments;

    expect(segmentsToAbsoluteCommands(reverseSegments(segments))).toEqual([
      "M10 0",
      "L0 0",
      "M110 100",
      "L100 100",
    ]);
  });

  it("preserves the path length of a circular contour", () => {
    const segments = build()
      .move(150, 100)
      .arc(50, 50, 0, 0, 1, 50, 100)
      .arc(50, 50, 0, 0, 1, 150, 100).segments;

    const before = buildLengthIndex(segments).total;
    const after = buildLengthIndex(reverseSegments(segments)).total;
    expect(after).toBeCloseTo(before, 6);
  });
});

describe("segmentsToAbsoluteCommands", () => {
  it("resolves coordinates and preserves compact command kinds", () => {
    const segments: PathSegment[] = [
      { type: "move", cmd: "M", start: { x: 0, y: 0 }, end: { x: 10, y: 10 } },
      { type: "line", cmd: "H", start: { x: 10, y: 10 }, end: { x: 30, y: 10 } },
      { type: "line", cmd: "V", start: { x: 30, y: 10 }, end: { x: 30, y: 20 } },
      {
        type: "quad",
        cmd: "T",
        start: { x: 30, y: 20 },
        control: { x: 40, y: 10 },
        end: { x: 50, y: 20 },
      },
      {
        type: "cubic",
        cmd: "S",
        start: { x: 50, y: 20 },
        control1: { x: 60, y: 30 },
        control2: { x: 70, y: 10 },
        end: { x: 80, y: 20 },
      },
      {
        type: "arc",
        cmd: "A",
        start: { x: 80, y: 20 },
        end: { x: 100, y: 20 },
        rx: 10,
        ry: 5,
        rotation: 0,
        arc: 0,
        sweep: 1,
      },
      { type: "close", cmd: "Z", start: { x: 100, y: 20 }, end: { x: 10, y: 10 } },
    ];

    expect(segmentsToAbsoluteCommands(segments)).toEqual([
      "M10 10",
      "H30",
      "V20",
      "T50 20",
      "S70 10 80 20",
      "A10 5 0 0 1 100 20",
      "Z",
    ]);
  });
});

describe("segmentsToRelativeCommands", () => {
  it("keeps the anchor absolute and offsets every other command", () => {
    const segments: PathSegment[] = [
      { type: "move", cmd: "M", start: { x: 0, y: 0 }, end: { x: 10, y: 10 } },
      { type: "line", cmd: "H", start: { x: 10, y: 10 }, end: { x: 30, y: 10 } },
      { type: "line", cmd: "V", start: { x: 30, y: 10 }, end: { x: 30, y: 20 } },
      {
        type: "quad",
        cmd: "T",
        start: { x: 30, y: 20 },
        control: { x: 40, y: 10 },
        end: { x: 50, y: 20 },
      },
      {
        type: "cubic",
        cmd: "S",
        start: { x: 50, y: 20 },
        control1: { x: 60, y: 30 },
        control2: { x: 70, y: 10 },
        end: { x: 80, y: 20 },
      },
      {
        type: "arc",
        cmd: "A",
        start: { x: 80, y: 20 },
        end: { x: 100, y: 20 },
        rx: 10,
        ry: 5,
        rotation: 0,
        arc: 0,
        sweep: 1,
      },
      { type: "close", cmd: "Z", start: { x: 100, y: 20 }, end: { x: 10, y: 10 } },
    ];

    expect(segmentsToRelativeCommands(segments)).toEqual([
      "M10 10",
      "h20",
      "v10",
      "t20 0",
      "s20 -10 30 0",
      "a10 5 0 0 1 20 0",
      "z",
    ]);
  });

  it("offsets quadratic and cubic control points", () => {
    const segments: PathSegment[] = [
      { type: "move", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "quad",
        start: { x: 0, y: 0 },
        control: { x: 10, y: 20 },
        end: { x: 20, y: 0 },
      },
      {
        type: "cubic",
        start: { x: 20, y: 0 },
        control1: { x: 30, y: 5 },
        control2: { x: 40, y: -5 },
        end: { x: 50, y: 0 },
      },
    ];

    expect(segmentsToRelativeCommands(segments)).toEqual([
      "M0 0",
      "q10 20 20 0",
      "c10 5 20 -5 30 0",
    ]);
  });
});

describe("affine matrix constructors", () => {
  it("builds a translation matrix", () => {
    expect(createTranslationMatrix(10, -5)).toEqual([1, 0, 0, 1, 10, -5]);
  });

  it("scales uniformly when sy is omitted", () => {
    expect(createScaleMatrix(2)).toEqual([2, 0, 0, 2, 0, 0]);
    expect(createScaleMatrix(2, 3)).toEqual([2, 0, 0, 3, 0, 0]);
  });

  it("keeps the pivot fixed while scaling", () => {
    const matrix = createScaleMatrix(2, 2, 50, 50);

    expect(applyMatrixToPoint(matrix, { x: 50, y: 50 })).toEqual({
      x: 50,
      y: 50,
    });
    expect(applyMatrixToPoint(matrix, { x: 0, y: 0 })).toEqual({
      x: -50,
      y: -50,
    });
  });

  it("rotates clockwise in screen space", () => {
    const point = applyMatrixToPoint(createRotationMatrix(90), {
      x: 100,
      y: 0,
    });

    expect(point.x).toBe(0);
    expect(point.y).toBeCloseTo(100, 10);
  });

  it("keeps the pivot fixed while rotating", () => {
    const point = applyMatrixToPoint(createRotationMatrix(37, 10, 20), {
      x: 10,
      y: 20,
    });

    expect(point.x).toBeCloseTo(10, 10);
    expect(point.y).toBeCloseTo(20, 10);
  });

  it("composes matrices in application order", () => {
    // `m2` runs first, so the point rotates and is then shifted.
    const matrix = multiplyMatrices(
      createTranslationMatrix(10, 0),
      createRotationMatrix(90)
    );
    const point = applyMatrixToPoint(matrix, { x: 100, y: 0 });

    expect(point.x).toBeCloseTo(10, 10);
    expect(point.y).toBeCloseTo(100, 10);
  });

  it("never emits NaN for a degenerate matrix", () => {
    expect(applyMatrixToPoint([NaN, 0, 0, 1, 0, 0], { x: 5, y: 5 })).toEqual({
      x: 0,
      y: 5,
    });
    expect(applyMatrixToPoint([0, 0, 0, 0, 0, 0], { x: 5, y: 5 })).toEqual({
      x: 0,
      y: 0,
    });
  });
});

describe("transformSegments", () => {
  // Bounds of the transformed geometry, sampled from the untransformed path.
  const sampledBounds = (segments: PathSegment[], matrix: Matrix) => {
    const index = buildLengthIndex(segments);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (let i = 0; i <= 500; i++) {
      const point = applyMatrixToPoint(
        matrix,
        pointAtLength(index, (index.total * i) / 500)
      );
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }

    return { minX, minY, maxX, maxY };
  };

  const arc: PathSegment = {
    type: "arc",
    cmd: "A",
    start: { x: 0, y: 0 },
    end: { x: 100, y: 0 },
    rx: 50,
    ry: 20,
    rotation: 0,
    arc: 0,
    sweep: 1,
  };

  it("moves lines, curves and closing edges together", () => {
    const segments: PathSegment[] = [
      { type: "move", cmd: "M", start: { x: 0, y: 0 }, end: { x: 0, y: 0 } },
      {
        type: "quad",
        cmd: "Q",
        start: { x: 0, y: 0 },
        control: { x: 10, y: 10 },
        end: { x: 20, y: 0 },
      },
      {
        type: "cubic",
        cmd: "C",
        start: { x: 20, y: 0 },
        control1: { x: 30, y: 10 },
        control2: { x: 40, y: 10 },
        end: { x: 50, y: 0 },
      },
      { type: "close", cmd: "Z", start: { x: 50, y: 0 }, end: { x: 0, y: 0 } },
    ];

    const moved = transformSegments(segments, createTranslationMatrix(5, 7));

    expect(moved.map((segment) => segment.start)).toEqual([
      { x: 5, y: 7 },
      { x: 5, y: 7 },
      { x: 25, y: 7 },
      { x: 55, y: 7 },
    ]);
    expect(moved[1]).toMatchObject({
      control: { x: 15, y: 17 },
      end: { x: 25, y: 7 },
    });
    expect(moved[2]).toMatchObject({
      control1: { x: 35, y: 17 },
      control2: { x: 45, y: 17 },
      end: { x: 55, y: 7 },
    });
    expect(moved[3]).toMatchObject({ end: { x: 5, y: 7 } });
  });

  it("keeps H and V only while their axis survives", () => {
    const horizontal: PathSegment = {
      type: "line",
      cmd: "H",
      start: { x: 0, y: 0 },
      end: { x: 10, y: 0 },
    };
    const vertical: PathSegment = {
      type: "line",
      cmd: "V",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 10 },
    };

    expect(transformSegments([horizontal], createTranslationMatrix(3, 4))[0]).toMatchObject({ cmd: "H" });
    expect(transformSegments([horizontal], createScaleMatrix(2, 3))[0]).toMatchObject({ cmd: "H" });
    expect(transformSegments([horizontal], createRotationMatrix(90))[0]).toMatchObject({ cmd: "L" });
    expect(transformSegments([vertical], createTranslationMatrix(3, 4))[0]).toMatchObject({ cmd: "V" });
    expect(transformSegments([vertical], createScaleMatrix(2, 3))[0]).toMatchObject({ cmd: "V" });
    expect(transformSegments([vertical], createRotationMatrix(90))[0]).toMatchObject({ cmd: "L" });
  });

  it("scales and rotates an ellipse without reshaping it", () => {
    const scaled = transformSegments([arc], createScaleMatrix(2, 3))[0];
    expect(scaled).toMatchObject({ type: "arc", rx: 100, ry: 60, rotation: 0 });

    const rotated = transformSegments([arc], createRotationMatrix(30))[0];
    expect(rotated).toMatchObject({ type: "arc", rx: 50, ry: 20 });
    if (rotated.type === "arc") {
      expect(rotated.rotation).toBeCloseTo(30, 9);
    }
  });

  it("inverts the sweep flag when the transform reflects", () => {
    const mirrored = transformSegments([arc], createScaleMatrix(-1, 1))[0];

    expect(mirrored).toMatchObject({ type: "arc", sweep: 0, rx: 50, ry: 20 });
  });

  it("recomputes the ellipse for a shear", () => {
    const shear: Matrix = [1, 0, 0.5, 1, 0, 0];
    const transformed = transformSegments([arc], shear);

    expect(transformed[0].type).toBe("arc");
    const bbox = computeBoundingBox(transformed);
    const sampled = sampledBounds([arc], shear);

    expect(Math.abs(bbox.minX - sampled.minX)).toBeLessThan(0.1);
    expect(Math.abs(bbox.minY - sampled.minY)).toBeLessThan(0.1);
    expect(Math.abs(bbox.maxX - sampled.maxX)).toBeLessThan(0.1);
    expect(Math.abs(bbox.maxY - sampled.maxY)).toBeLessThan(0.1);
  });

  it("collapses an arc on a singular matrix into a line", () => {
    const flattened = transformSegments([arc], createScaleMatrix(1, 0))[0];

    expect(flattened.type).toBe("line");
    expect(flattened.start).toEqual({ x: 0, y: 0 });
    expect(flattened.end).toEqual({ x: 100, y: 0 });
  });

  it("preserves smooth commands, which stay smooth under an affine map", () => {
    const smooth: PathSegment[] = [
      {
        type: "cubic",
        cmd: "S",
        start: { x: 0, y: 0 },
        control1: { x: 10, y: 10 },
        control2: { x: 20, y: 20 },
        end: { x: 30, y: 0 },
      },
      {
        type: "quad",
        cmd: "T",
        start: { x: 30, y: 0 },
        control: { x: 40, y: -10 },
        end: { x: 50, y: 0 },
      },
    ];

    const rotated = transformSegments(smooth, createRotationMatrix(33));

    expect(rotated[0].cmd).toBe("S");
    expect(rotated[1].cmd).toBe("T");
  });
});

describe("canvas arc parameterization", () => {
  const arcOf = (builder: Builder): Extract<PathSegment, { type: "arc" }> =>
    builder.segments[builder.segments.length - 1] as Extract<
      PathSegment,
      { type: "arc" }
    >;

  const pointOnEllipse = (
    arc: NonNullable<ReturnType<typeof arcToCanvasCenter>>,
    angle: number
  ): { x: number; y: number } => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const cosPhi = Math.cos(arc.rotation);
    const sinPhi = Math.sin(arc.rotation);
    return {
      x: arc.cx + arc.rx * cos * cosPhi - arc.ry * sin * sinPhi,
      y: arc.cy + arc.rx * cos * sinPhi + arc.ry * sin * cosPhi,
    };
  };

  it("maps a sweep arc onto a centered circle", () => {
    const arc = arcToCanvasCenter(
      arcOf(build().move(0, 0).arc(50, 50, 0, 0, 1, 100, 0))
    )!;

    expect(arc.cx).toBeCloseTo(50, 9);
    expect(arc.cy).toBeCloseTo(0, 9);
    expect(arc.rx).toBeCloseTo(50, 9);
    expect(arc.ry).toBeCloseTo(50, 9);
    expect(arc.startAngle).toBeCloseTo(Math.PI, 9);
    expect(arc.endAngle).toBeCloseTo(Math.PI * 2, 9);
    expect(arc.counterclockwise).toBe(false);
  });

  it("reverses direction when the sweep flag is clear", () => {
    const arc = arcToCanvasCenter(
      arcOf(build().move(0, 0).arc(50, 50, 0, 0, 0, 100, 0))
    )!;

    expect(arc.counterclockwise).toBe(true);
    expect(arc.endAngle).toBeLessThan(arc.startAngle);
    expect(arc.endAngle).toBeCloseTo(0, 9);
  });

  it("reconstructs rotated ellipse endpoints and honors the large-arc flag", () => {
    const segment = arcOf(build().move(15, 25).arc(60, 30, 15, 1, 1, 95, 65));
    const arc = arcToCanvasCenter(segment)!;

    expect(Math.abs(arc.endAngle - arc.startAngle)).toBeGreaterThan(Math.PI);
    expect(arc.rotation).toBeCloseTo((15 * Math.PI) / 180, 12);

    const from = pointOnEllipse(arc, arc.startAngle);
    expect(from.x).toBeCloseTo(segment.start.x, 6);
    expect(from.y).toBeCloseTo(segment.start.y, 6);

    const to = pointOnEllipse(arc, arc.endAngle);
    expect(to.x).toBeCloseTo(segment.end.x, 6);
    expect(to.y).toBeCloseTo(segment.end.y, 6);
  });

  it("scales radii up when they cannot span the chord", () => {
    const segment = arcOf(build().move(0, 0).arc(10, 10, 0, 0, 1, 100, 0));
    const arc = arcToCanvasCenter(segment)!;

    expect(arc.rx).toBeCloseTo(50, 9);
    expect(arc.ry).toBeCloseTo(50, 9);

    const from = pointOnEllipse(arc, arc.startAngle);
    expect(from.x).toBeCloseTo(0, 6);
    expect(from.y).toBeCloseTo(0, 6);
  });

  it("returns null for degenerate arcs so callers can fall back to a line", () => {
    expect(
      arcToCanvasCenter(arcOf(build().move(0, 0).arc(0, 10, 0, 0, 1, 10, 10)))
    ).toBeNull();
    expect(
      arcToCanvasCenter(arcOf(build().move(5, 5).arc(10, 10, 0, 0, 1, 5, 5)))
    ).toBeNull();
  });
});

describe("renderSegmentsToCanvas", () => {
  const makeSink = (options: { ellipse?: boolean } = {}) => {
    const calls: unknown[][] = [];
    const sink = {
      calls,
      beginPath() {
        calls.push(["beginPath"]);
      },
      moveTo(x: number, y: number) {
        calls.push(["moveTo", x, y]);
      },
      lineTo(x: number, y: number) {
        calls.push(["lineTo", x, y]);
      },
      quadraticCurveTo(cpx: number, cpy: number, x: number, y: number) {
        calls.push(["quadraticCurveTo", cpx, cpy, x, y]);
      },
      bezierCurveTo(
        a: number,
        b: number,
        c: number,
        d: number,
        x: number,
        y: number
      ) {
        calls.push(["bezierCurveTo", a, b, c, d, x, y]);
      },
      closePath() {
        calls.push(["closePath"]);
      },
    } as CanvasPathSink & { calls: unknown[][] };

    if (options.ellipse !== false) {
      sink.ellipse = (x, y, rx, ry, rotation, start, end, ccw) =>
        calls.push(["ellipse", x, y, rx, ry, rotation, start, end, ccw]);
    }
    sink.arc = (x, y, radius, start, end, ccw) =>
      calls.push(["arc", x, y, radius, start, end, ccw]);

    return sink;
  };

  it("dispatches commands in order and lifts the pen between subpaths", () => {
    const sink = makeSink();
    renderSegmentsToCanvas(
      build()
        .move(10, 10)
        .line(20, 20)
        .quad(30, 0, 40, 40)
        .cubic(50, 50, 60, 50, 70, 40)
        .close()
        .move(1, 1).segments,
      sink
    );

    expect(sink.calls).toEqual([
      ["beginPath"],
      ["moveTo", 10, 10],
      ["lineTo", 20, 20],
      ["quadraticCurveTo", 30, 0, 40, 40],
      ["bezierCurveTo", 50, 50, 60, 50, 70, 40],
      ["closePath"],
      ["moveTo", 1, 1],
    ]);
  });

  it("skips beginPath when disabled and draws nothing for an empty path", () => {
    const sink = makeSink();
    renderSegmentsToCanvas(build().move(0, 0).line(1, 1).segments, sink, {
      beginPath: false,
    });
    expect(sink.calls).toEqual([
      ["moveTo", 0, 0],
      ["lineTo", 1, 1],
    ]);

    const empty = makeSink();
    renderSegmentsToCanvas([], empty);
    expect(empty.calls).toEqual([]);
  });

  it("draws arcs through ellipse with center parameters", () => {
    const sink = makeSink();
    renderSegmentsToCanvas(
      build().move(0, 0).arc(50, 50, 0, 0, 1, 100, 0).segments,
      sink
    );

    const call = sink.calls[2];
    expect(call[0]).toBe("ellipse");
    expect(call[1]).toBeCloseTo(50, 9);
    expect(call[2]).toBeCloseTo(0, 9);
    expect(call[3]).toBeCloseTo(50, 9);
    expect(call[4]).toBeCloseTo(50, 9);
    expect(call[5]).toBeCloseTo(0, 12);
    expect(call[6]).toBeCloseTo(Math.PI, 9);
    expect(call[7]).toBeCloseTo(Math.PI * 2, 9);
    expect(call[8]).toBe(false);
  });

  it("falls back to arc for circular arcs without ellipse support", () => {
    const sink = makeSink({ ellipse: false });
    renderSegmentsToCanvas(
      build().move(0, 0).arc(50, 50, 0, 0, 1, 100, 0).segments,
      sink
    );

    expect(sink.calls[2][0]).toBe("arc");
    expect(sink.calls[2][3]).toBeCloseTo(50, 9);
  });

  it("falls back to a line when an arc is degenerate", () => {
    const sink = makeSink();
    renderSegmentsToCanvas(
      build().move(0, 0).arc(0, 10, 0, 0, 1, 10, 10).segments,
      sink
    );

    expect(sink.calls[2]).toEqual(["lineTo", 10, 10]);
  });
});
