import { expect, test, describe, beforeEach } from "vitest";
import Path from "./index";

describe("Path class", () => {
  let path;

  beforeEach(() => {
    path = new Path();
  });

  test("Path inits with an empty array", () => {
    expect(path.toArray() instanceof Array).toBe(true);
    expect(path.toArray().length).toBe(0);
  });

  test("should return correct commands", () => {
    path.M(100, 100);
    expect(path.toCommands()).toEqual([["M", 100, 100]]);
    path.L(100, 100);
    expect(path.toCommands()).toEqual([
      ["M", 100, 100],
      ["L", 100, 100],
    ]);
  });

  test("should return correct commands", () => {
    path.M(100, 100);
    expect(path.toAnnotatedCommands()).toEqual([
      { fn: "M", args: { x: 100, y: 100 } },
    ]);
    path.L(100, 100);
    expect(path.toAnnotatedCommands()).toEqual([
      { fn: "M", args: { x: 100, y: 100 } },
      { fn: "L", args: { x: 100, y: 100 } },
    ]);
  });

  [
    { method: 'arc', command: 'A' },
    { method: 'cCurve', command: 'C' },
    { method: 'qCurve', command: 'Q' },
    { method: 'sCurveTo', command: 'S' },
    { method: 'tCurveTo', command: 'T' },
    { method: 'lineTo', command: 'L' },
    { method: 'moveTo', command: 'M' },
    { method: 'horizontalTo', command: 'H' },
    { method: 'verticalTo', command: 'V' },
  ].forEach(({ method, command }) => {
    test(`should create absolute version of ${method} containing ${command}`, () => {
      path[method](0, 0);
      expect(path.toString().includes(command)).toBe(true);
    });
    test(`should create relative version of ${method} containing ${command.toLowerCase()}`, () => {
      const length = path[method].length;
      const params = Array.from({ length });
      params.push(true);
      path[method].apply(null, params);
      expect(path.toString().includes(command.toLowerCase())).toBe(true);
    });

    test(`${command} creates ${command} data`, () => {
      path[command](0, 0);
      expect(path.toString().includes(command)).toBe(true);
    });

    test(`${command.toLowerCase()} creates ${command.toLowerCase()} data`, () => {
      path[command.toLowerCase()](0, 0);
      expect(path.toString().includes(command.toLowerCase())).toBe(true);
    });
  });

  test('close creates close data', () => {
    path.close();
    expect(path.toString().includes('z')).toBe(true);
  });

  test('toString is joined toArray', () => {
    path.lineTo(0, 0).Q(1, 1);
    expect(path.toString() === path.toArray().join('')).toBe(true);
  });

  test('toArray is of correct length', () => {
    path.moveTo(0, 0).lineTo(1, 1);
    expect(path.toArray().length).toBe(2);
  });

  test('toString is correct', () => {
    path.moveTo(0, 0).lineTo(1, 1);
    expect(path.toString()).toBe('M0 0L1 1');
  });


  test('angleInRadians', () => {
    expect(Path.angleInRadians(10)).toBe((10 * Math.PI) / 180);
  });

  test('polarToCartesian', () => {
    expect(Path.polarToCartesian(0, 0, 10, 270).x).toBe(
      0 + 10 * Math.cos(Path.angleInRadians(270)),
    );
    expect(Path.polarToCartesian(0, 0, 10, 270).y).toBe(
      0 + 10 * Math.sin(Path.angleInRadians(270)),
    );
  });

  test('clockwisePoint', () => {
    expect(Path.clockwisePoint(0, 0, 10, 270).x).toBe(
      0 + 10 * Math.cos(Path.angleInRadians(270 - 90)),
    );
    expect(Path.clockwisePoint(0, 0, 10, 270).y).toBe(
      0 + 10 * Math.sin(Path.angleInRadians(270 - 90)),
    );
  });

  test('radialPoints', () => {
    expect(Path.radialPoints(0, 0, 0, 4, 0, 1).length).toBe(4);
  });

  test('down', () => {
    expect(path.down(5).toString()).toBe('v5');
  });

  test('up', () => {
    expect(path.up(5).toString()).toBe('v-5');
  });

  test('right', () => {
    expect(path.right(5).toString()).toBe('h5');
  });

  test('left', () => {
    expect(path.left(5).toString()).toBe('h-5');
  });

  ['square', 'circle', 'triangle'].forEach((shape) => {
    test(`${shape} ends at center cx, cy`, () => {
      const s = path[shape](100, 10, 10).toArray();
      expect(s[s.length - 1]).toBe('M10 10');
    });
  });

  ['square', 'circle', 'triangle'].forEach((shape) => {
    test(`${shape} does not end at center cx, cy when overridden`, () => {
      const s = path[shape](100, 10, 10, false).toArray();
      expect(s[s.length - 1]).not.toBe('M10 10');
    });
  });

  test(`roundedSquare does not end at center cx, cy when overridden`, () => {
    const s = path.roundedSquare(100, 20, 10, 10, false).toArray();
    expect(s[s.length - 1]).not.toBe('M10 10');
  });

  test(`roundedSquare ends at center cx, cy`, () => {
    const s = path.roundedSquare(100, 20, 10, 10, false).toArray();
    expect(s[s.length - 1]).not.toBe('M10 10');
  });

  test(`roundedRect does not end at center cx, cy when overridden`, () => {
    const s = path.roundedRect(100, 50, 20, 10, 10, false).toArray();
    expect(s[s.length - 1]).not.toBe('M10 10');
  });

  test(`roundedRect ends at center cx, cy`, () => {
    const s = path.roundedRect(100, 50, 20, 10, 10).toArray();
    expect(s[s.length - 1]).toBe('M10 10');
  });

  ['rect', 'ellipse', 'symX', 'symI', 'symH', 'cross', 'lens'].forEach(
    (shape) => {
      test(`${shape} ends at center cx, cy`, () => {
        const s = path[shape](100, 100, 10, 10).toArray();
        expect(s[s.length - 1]).toBe('M10 10');
      });
    },
  );

  ['rect', 'ellipse', 'symX', 'symI', 'symH', 'cross'].forEach((shape) => {
    test(`${shape} does not end at center cx, cy when overridden`, () => {
      const s = path[shape](100, 100, 10, 10, false).toArray();
      expect(s[s.length - 1]).not.toBe('M10 10');
    });
  });

  ['sector', 'segment'].forEach((shape) => {
    test(`${shape} ends at center cx, cy`, () => {
      const s = path[shape](10, 10, 50, 0, 270).toArray();
      expect(s[s.length - 1]).toBe('M10 10');
    });
  });

  ['sector', 'segment'].forEach((shape) => {
    test(`${shape} does not end at center cx, cy when overridden`, () => {
      const s = path[shape](10, 10, 50, 0, 270, false).toArray();
      expect(s[s.length - 1]).not.toBe('M10 10');
    });
  });

  ['star', 'radialLines'].forEach((shape) => {
    test(`${shape} ends at center cx, cy`, () => {
      const s = path[shape](100, 50, 5, 10, 10).toArray();
      expect(s[s.length - 1]).toBe('M10 10');
    });
  });

  ['star', 'radialLines'].forEach((shape) => {
    test(`${shape} does not end at center cx, cy when overridden`, () => {
      const s = path[shape](100, 50, 5, 10, 10, false).toArray();
      expect(s[s.length - 1]).not.toBe('M10 10');
    });
  });

  ['regPolygon', 'polygram'].forEach((shape) => {
    test(`${shape} ends at center cx, cy`, () => {
      const s = path[shape](100, 5, 10, 10).toArray();
      expect(s[s.length - 1]).toBe('M10 10');
    });
  });

  test(`regPolygon does not end at center cx, cy when overridden`, () => {
    const s = path.regPolygon(100, 5, 10, 10, false).toArray();
    expect(s[s.length - 1]).not.toBe('M10 10');
  });

  test(`polygram does not end at center cx, cy when overridden`, () => {
    const s = path.polygram(100, 5, 10, 10, null, false).toArray();
    expect(s[s.length - 1]).not.toBe('M10 10');
  });

  test('returns valid positions', () => {
    const size = 10;
    const s = Path.positionByArray(size, [[1], [0, 1]], 0, 0);
    expect(s[0].size).toEqual(size);
    expect(s[0].cx).toEqual(size / 2);
    expect(s[0].cy).toEqual(size / 2);
  });

  test('returns valid omino', () => {
    const shape = [
      [1, 1],
      [1, 0],
      [1, 1],
    ];
    const size = 35;
    const sx = 0;
    const sy = 0;

    const s = path.omino(size, shape, sx, sy).toArray();
    expect(s[0]).toBe('M0 0');
  });

  test('toElement', () => {
    expect(path.left(5).toElement().getAttribute('d')).toBe('h-5');
    expect(path.left(5).toElement({ stroke: 10 }).getAttribute('stroke')).toBe(
      '10',
    );
  });
});

describe('Path cursor state', () => {
  let path: Path;

  beforeEach(() => {
    path = new Path();
  });

  test('defaults to the origin', () => {
    expect(path.currentPoint).toEqual({ x: 0, y: 0 });
    expect(path.startPoint).toEqual({ x: 0, y: 0 });
  });

  test('tracks absolute and relative moves', () => {
    path.M(100, 200);
    expect(path.currentPoint).toEqual({ x: 100, y: 200 });
    expect(path.startPoint).toEqual({ x: 100, y: 200 });

    path.l(50, -30);
    expect(path.currentPoint).toEqual({ x: 150, y: 170 });
    expect(path.startPoint).toEqual({ x: 100, y: 200 });

    path.m(-10, -10);
    expect(path.currentPoint).toEqual({ x: 140, y: 160 });
    expect(path.startPoint).toEqual({ x: 140, y: 160 });
  });

  test('returns to the subpath anchor on close', () => {
    path.M(100, 200).l(50, -30).close();
    expect(path.currentPoint).toEqual({ x: 100, y: 200 });
    expect(path.startPoint).toEqual({ x: 100, y: 200 });
  });

  test('tracks horizontal and vertical lines', () => {
    path.M(10, 10).H(40).V(70);
    expect(path.currentPoint).toEqual({ x: 40, y: 70 });

    path.h(-5).v(5);
    expect(path.currentPoint).toEqual({ x: 35, y: 75 });
  });

  test('tracks curves, smooth curves and arcs', () => {
    path.M(0, 0).C(10, 10, 20, 10, 30, 0);
    expect(path.currentPoint).toEqual({ x: 30, y: 0 });

    path.s(10, -10, 20, 0);
    expect(path.currentPoint).toEqual({ x: 50, y: 0 });

    path.S(60, -10, 70, 0);
    expect(path.currentPoint).toEqual({ x: 70, y: 0 });

    path.Q(80, -10, 90, 0);
    expect(path.currentPoint).toEqual({ x: 90, y: 0 });

    path.t(10, 0);
    expect(path.currentPoint).toEqual({ x: 100, y: 0 });

    path.T(110, 0);
    expect(path.currentPoint).toEqual({ x: 110, y: 0 });

    path.a(10, 10, 0, 0, 1, 20, 0);
    expect(path.currentPoint).toEqual({ x: 130, y: 0 });

    path.A(10, 10, 0, 0, 1, 150, 0);
    expect(path.currentPoint).toEqual({ x: 150, y: 0 });
  });

  test('exposes copies that cannot corrupt internal state', () => {
    path.M(10, 10);
    const point = path.currentPoint;
    point.x = 500;
    expect(path.currentPoint).toEqual({ x: 10, y: 10 });
  });
});

describe('Path geometry metrics', () => {
  let path: Path;

  beforeEach(() => {
    path = new Path();
  });

  test('returns empty metrics for a new path', () => {
    expect(path.getBBox()).toEqual({
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
    });
    expect(path.getTotalLength()).toBe(0);
    expect(path.getPointAtLength(10)).toEqual({ x: 0, y: 0 });
    expect(path.getTangentAt(10)).toEqual({ angle: 0, x: 1, y: 0 });
  });

  test('measures a straight line', () => {
    path.M(0, 0).L(300, 400);
    expect(path.getTotalLength()).toBeCloseTo(500, 8);
    expect(path.getPointAtLength(250)).toEqual({ x: 150, y: 200 });
    expect(path.getBBox()).toEqual({
      minX: 0,
      minY: 0,
      maxX: 300,
      maxY: 400,
      width: 300,
      height: 400,
    });
  });

  test('clamps out of range distances', () => {
    path.M(0, 0).L(300, 400);
    expect(path.getPointAtLength(-50)).toEqual({ x: 0, y: 0 });
    expect(path.getPointAtLength(1000)).toEqual({ x: 300, y: 400 });
  });

  test('computes a tight box for cubic curves', () => {
    path.M(50, 50).C(50, 150, 150, 150, 150, 50);
    expect(path.getBBox()).toEqual({
      minX: 50,
      minY: 50,
      maxX: 150,
      maxY: 125,
      width: 100,
      height: 75,
    });
  });

  test('measures a circle drawn with arcs', () => {
    path.circle(100, 10, 10);
    expect(path.getTotalLength()).toBeCloseTo(100 * Math.PI, 6);

    const bbox = path.getBBox();
    expect(bbox.minX).toBeCloseTo(-40, 6);
    expect(bbox.minY).toBeCloseTo(-40, 6);
    expect(bbox.maxX).toBeCloseTo(60, 6);
    expect(bbox.maxY).toBeCloseTo(60, 6);
    expect(bbox.width).toBeCloseTo(100, 6);
    expect(bbox.height).toBeCloseTo(100, 6);

    // A quarter of the circumference reaches the bottom of the circle.
    const quarter = (100 * Math.PI) / 4;
    const mid = path.getPointAtLength(quarter);
    expect(mid.x).toBeCloseTo(10, 6);
    expect(mid.y).toBeCloseTo(60, 6);

    const tangent = path.getTangentAt(quarter);
    expect(tangent.angle).toBeCloseTo(180, 6);
    expect(tangent.x).toBeCloseTo(-1, 6);
  });

  test('measures composite shapes', () => {
    path.rect(100, 50, 10, 10);
    expect(path.getBBox()).toEqual({
      minX: -40,
      minY: -15,
      maxX: 60,
      maxY: 35,
      width: 100,
      height: 50,
    });
    expect(path.getTotalLength()).toBeCloseTo(300, 8);
  });

  test('sums subpaths without counting traversal jumps', () => {
    path.M(0, 0).L(10, 0).M(100, 100).L(110, 100);
    expect(path.getTotalLength()).toBeCloseTo(20, 8);

    const point = path.getPointAtLength(15);
    expect(point.x).toBeCloseTo(105, 8);
    expect(point.y).toBeCloseTo(100, 8);
  });

  test('includes the closing segment in metrics', () => {
    path.M(0, 0).L(100, 0).L(100, 100).close();
    expect(path.getTotalLength()).toBeCloseTo(
      100 + 100 + 100 * Math.SQRT2,
      6,
    );
    expect(path.currentPoint).toEqual({ x: 0, y: 0 });
  });

  test('handles degenerate segments without NaN', () => {
    path.M(50, 50).l(0, 0).L(50, 50);
    expect(path.getTotalLength()).toBe(0);
    expect(path.getBBox()).toEqual({
      minX: 50,
      minY: 50,
      maxX: 50,
      maxY: 50,
      width: 0,
      height: 0,
    });
    expect(path.getPointAtLength(0)).toEqual({ x: 50, y: 50 });
    expect(Number.isFinite(path.getTangentAt(0).angle)).toBe(true);
  });

  test('invalidates cached metrics when commands are added', () => {
    path.M(0, 0).L(100, 0);
    expect(path.getTotalLength()).toBeCloseTo(100, 8);

    path.L(100, 100);
    expect(path.getTotalLength()).toBeCloseTo(200, 8);
    expect(path.getBBox().height).toBeCloseTo(100, 8);
  });
});

describe("Path composition", () => {
  test("clone returns an independent copy", () => {
    const original = new Path().M(10, 10).L(50, 50);
    const copy = original.clone();

    expect(copy).not.toBe(original);
    expect(copy.toString()).toBe(original.toString());
    expect(copy.currentPoint).toEqual({ x: 50, y: 50 });
    expect(copy.startPoint).toEqual({ x: 10, y: 10 });

    copy.L(100, 100);
    expect(original.toString()).toBe("M10 10L50 50");
    expect(copy.toString()).toBe("M10 10L50 50L100 100");
  });

  test("clone preserves geometry without sharing it", () => {
    const original = new Path().M(50, 50).C(50, 150, 150, 150, 150, 50);
    const copy = original.clone();

    expect(copy.getBBox()).toEqual(original.getBBox());
    expect(copy.getTotalLength()).toBeCloseTo(original.getTotalLength(), 8);

    copy.L(0, 0);
    expect(original.getBBox().maxY).toBe(125);
    expect(copy.getBBox().maxY).toBe(125);
    expect(copy.getTotalLength()).toBeGreaterThan(original.getTotalLength());
  });

  test("concat appends commands and subpaths", () => {
    const a = new Path().M(0, 0).L(100, 0);
    const b = new Path().M(100, 100).L(200, 100);

    const result = a.concat(b);

    expect(result).toBe(a);
    expect(a.toString()).toBe("M0 0L100 0M100 100L200 100");
    expect(a.currentPoint).toEqual({ x: 200, y: 100 });
    expect(a.startPoint).toEqual({ x: 100, y: 100 });
    expect(a.getTotalLength()).toBeCloseTo(200, 8);
  });

  test("add is an alias that accepts many paths", () => {
    const a = new Path().M(0, 0);
    const b = new Path().M(0, 0).L(10, 0);
    const c = new Path().M(0, 0).L(0, 10);

    expect(a.add(b, c)).toBe(a);
    expect(a.toString()).toBe("M0 0M0 0L10 0M0 0L0 10");
    expect(a.getTotalLength()).toBeCloseTo(20, 8);
  });

  test("concat ignores empty paths", () => {
    const a = new Path().M(10, 10).L(20, 20);
    const before = a.toString();

    a.concat(new Path());

    expect(a.toString()).toBe(before);
    expect(a.toArray()).toHaveLength(2);
    expect(a.currentPoint).toEqual({ x: 20, y: 20 });
  });

  test("concat can append the path to itself", () => {
    const a = new Path().M(0, 0).L(10, 0);

    a.concat(a);

    expect(a.toString()).toBe("M0 0L10 0M0 0L10 0");
    expect(a.getTotalLength()).toBeCloseTo(20, 8);
  });

  test("concat leaves the source path untouched", () => {
    const a = new Path().M(0, 0);
    const b = new Path().M(10, 10).L(20, 20);

    a.concat(b);
    b.L(30, 30);

    expect(a.toString()).toBe("M0 0M10 10L20 20");
    expect(b.toString()).toBe("M10 10L20 20L30 30");
  });

  test("clone composes immutably", () => {
    const a = new Path().M(0, 0).L(10, 0);
    const b = new Path().M(50, 50);

    const combined = a.clone().concat(b);

    expect(combined.toString()).toBe("M0 0L10 0M50 50");
    expect(a.toString()).toBe("M0 0L10 0");
  });
});

describe("Path reversal", () => {
  /** Shoelace area sampled along the path, used to verify winding direction. */
  const signedArea = (path: Path, steps = 1000): number => {
    const total = path.getTotalLength();
    let area = 0;
    for (let i = 0; i < steps; i++) {
      const a = path.getPointAtLength((total * i) / steps);
      const b = path.getPointAtLength((total * (i + 1)) / steps);
      area += a.x * b.y - b.x * a.y;
    }
    return area / 2;
  };

  test("reverses a straight line", () => {
    const path = new Path().M(10, 10).L(100, 100).reverse();

    expect(path.toString()).toBe("M100 100L10 10");
    expect(path.currentPoint).toEqual({ x: 10, y: 10 });
    expect(path.startPoint).toEqual({ x: 100, y: 100 });
    expect(path.getTotalLength()).toBeCloseTo(Math.SQRT2 * 90, 8);
  });

  test("reverses cubic control points and keeps the geometry", () => {
    const path = new Path().M(0, 0).C(0, 100, 100, 100, 100, 0);
    const bbox = path.getBBox();
    const length = path.getTotalLength();

    path.reverse();

    expect(path.toString()).toBe("M100 0C100 100 0 100 0 0");
    expect(path.getBBox().minY).toBeCloseTo(bbox.minY, 8);
    expect(path.getBBox().maxY).toBeCloseTo(bbox.maxY, 8);
    expect(path.getTotalLength()).toBeCloseTo(length, 6);
  });

  test("inverts the arc sweep flag without moving the curve", () => {
    const path = new Path().M(0, 0).A(100, 50, 0, 0, 1, 200, 0);
    const bbox = path.getBBox();
    const length = path.getTotalLength();

    path.reverse();

    expect(path.toString()).toBe("M200 0A100 50 0 0 0 0 0");
    expect(path.currentPoint).toEqual({ x: 0, y: 0 });
    expect(path.getBBox().minY).toBeCloseTo(bbox.minY, 6);
    expect(path.getBBox().maxY).toBeCloseTo(bbox.maxY, 6);
    expect(path.getTotalLength()).toBeCloseTo(length, 6);
  });

  test("reverses a closed contour and flips its winding", () => {
    const path = new Path().M(0, 0).L(100, 0).L(100, 100).close();

    const before = signedArea(path);
    expect(before).toBeGreaterThan(0);

    expect(path.reverse()).toBe(path);

    expect(path.toString()).toBe("M0 0L100 100L100 0Z");
    expect(path.getTotalLength()).toBeCloseTo(
      200 + 100 * Math.SQRT2,
      6,
    );
    expect(signedArea(path)).toBeCloseTo(-before, 1);
  });

  test("reverses each subpath and preserves their order", () => {
    const path = new Path().M(0, 0).L(10, 0).M(100, 100).L(110, 100);

    path.reverse();

    expect(path.toString()).toBe("M10 0L0 0M110 100L100 100");
    expect(path.currentPoint).toEqual({ x: 100, y: 100 });
    expect(path.startPoint).toEqual({ x: 110, y: 100 });
  });

  test("reversing a circle preserves its metrics", () => {
    const path = new Path().circle(100, 10, 10);
    const bbox = path.getBBox();
    const length = path.getTotalLength();

    path.reverse();

    expect(path.getBBox().minX).toBeCloseTo(bbox.minX, 6);
    expect(path.getBBox().maxX).toBeCloseTo(bbox.maxX, 6);
    expect(path.getBBox().width).toBeCloseTo(bbox.width, 6);
    expect(path.getTotalLength()).toBeCloseTo(length, 6);
    expect(path.currentPoint).toEqual({ x: 10, y: 10 });
  });

  test("reversing a path twice restores its geometry", () => {
    const path = new Path().M(0, 0).L(100, 0).L(100, 100).close();
    const original = path.toString();

    path.reverse().reverse();

    // Reversal rewrites every command in absolute form, so only case can differ.
    expect(path.toString().toUpperCase()).toBe(original.toUpperCase());
  });

  test("reversing an empty path is a no-op", () => {
    const path = new Path();

    expect(path.reverse()).toBe(path);
    expect(path.toString()).toBe("");
  });
});

describe("Path coordinate normalization", () => {
  test("toAbsolute resolves relative commands", () => {
    const path = new Path().M(10, 10).l(20, 20).v(10).h(-5);

    expect(path.toAbsolute().toString()).toBe("M10 10L30 30V40H25");
  });

  test("toRelative converts absolute commands to deltas", () => {
    const path = new Path().M(10, 10).l(20, 20).v(10).h(-5).toAbsolute();

    expect(path.toRelative().toString()).toBe("M10 10l20 20v10h-5");
  });

  test("treats a leading relative move as absolute", () => {
    const path = new Path().m(10, 10).l(5, 5);

    expect(path.toAbsolute().toString()).toBe("M10 10L15 15");
  });

  test("normalizes a mixed path without moving its geometry", () => {
    const path = new Path()
      .M(10, 10)
      .c(10, 20, 30, 20, 40, 0)
      .s(10, -10, 20, 0)
      .q(10, 10, 20, 0)
      .t(20, 0)
      .a(10, 10, 0, 0, 1, 20, 0);

    const bbox = path.getBBox();
    const length = path.getTotalLength();

    const absolute = path.toAbsolute().toString();
    expect(absolute).toBe(absolute.toUpperCase());
    expect(path.getBBox().minX).toBeCloseTo(bbox.minX, 8);
    expect(path.getBBox().minY).toBeCloseTo(bbox.minY, 8);
    expect(path.getBBox().maxX).toBeCloseTo(bbox.maxX, 8);
    expect(path.getBBox().maxY).toBeCloseTo(bbox.maxY, 8);
    expect(path.getTotalLength()).toBeCloseTo(length, 6);

    const relative = path.toRelative().toString();
    expect(relative.startsWith("M")).toBe(true);
    expect(relative.slice(1)).toBe(relative.slice(1).toLowerCase());
    expect(path.getBBox().minX).toBeCloseTo(bbox.minX, 8);
    expect(path.getBBox().maxY).toBeCloseTo(bbox.maxY, 8);
    expect(path.getTotalLength()).toBeCloseTo(length, 6);
  });

  test("round trips between absolute and relative", () => {
    const path = new Path().M(5, 5).l(10, 0).h(5).v(-10);
    const absolute = path.toAbsolute().toString();

    expect(path.toRelative().toAbsolute().toString()).toBe(absolute);
  });

  test("keeps the parsed command structure", () => {
    const path = new Path().M(10, 10).l(20, 20).v(10).h(-5).toAbsolute();

    expect(path.toCommands()).toEqual([
      ["M", 10, 10],
      ["L", 30, 30],
      ["V", 40],
      ["H", 25],
    ]);
  });

  test("normalization is a no-op on an empty path", () => {
    const path = new Path();

    expect(path.toAbsolute().toString()).toBe("");
    expect(path.toRelative().toString()).toBe("");
  });
});
