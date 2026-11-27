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
