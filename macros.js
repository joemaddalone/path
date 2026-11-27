(() => {
  // src/helpers/svg.js
  var svg = (width, height) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("width", width);
    el.setAttribute("height", height);
    el.setAttribute("viewBox", `0 0 ${width} ${height}`);
    return el;
  };

  // src/basic/docs.js
  var docs_default = {
    circle: {
      method: "circle",
      args: ["size, cx, cy"],
      description: ".circle is drawn from center points (cx & cy). The cursor is then moved to the center points.",
      demo: {
        w: 140,
        h: 120,
        args: [[95, 50, 50]]
      }
    },
    cross: {
      method: "cross",
      args: ["width, height, cx, cy"],
      description: ".cross draws a cross shape.",
      demo: {
        w: 120,
        h: 120,
        args: [[100, 100, 60, 60]]
      }
    },
    ellipse: {
      method: "ellipse",
      args: ["width, height, cx, cy"],
      description: ".ellipse is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 155,
        h: 120,
        args: [[150, 75, 80, 50]]
      }
    },
    isocube: {
      method: "isocube",
      args: ["size", "cx", "cy"],
      description: ".isocube draws a isometric cube.",
      demo: {
        w: 200,
        h: 200,
        args: [[100, 100, 100]]
      }
    },
    kite: {
      method: "kite",
      args: ["width, height, dh, cx, cy"],
      description: ".kite is drawn from center point (cx & cy). dh = position of the left & right points from the top of the shape. The cursor is then moved to the center point.",
      demo: {
        w: 155,
        h: 120,
        args: [[70, 100, 25, 80, 50]]
      }
    },
    lens: {
      method: "lens",
      args: ["width, height, cx, cy"],
      description: ".lens is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 155,
        h: 120,
        args: [[150, 75, 80, 50]]
      }
    },
    omino: {
      method: "omino",
      args: ["size, [shape], sx, sy, lined = false"],
      description: ".omino is drawn based on the positive values positioned in an 2d array.  Think Tetris pieces.",
      demo: {
        w: 400,
        h: 90,
        args: [
          [15, [[1], [1], [1, 1]], 10, 0],
          [15, [[1], [1], [1, 1]], 60, 0, true],
          [15, [[1, 1, 1, 1]], 10, 60],
          [15, [[1, 1, 1, 1]], 90, 60, true],
          [
            15,
            [
              [1, 1],
              [0, 1, 1]
            ],
            100,
            0
          ],
          [
            15,
            [
              [1, 1],
              [0, 1, 1]
            ],
            150,
            0,
            true
          ]
        ]
      }
    },
    polygon: {
      method: "polygon",
      args: ["[points]"],
      description: ".polygon accepts an array of [x, y] coordinates and then draws lines connecting those points.  The path will start from the first point and end on the first point - closing the shape.",
      demo: {
        w: 140,
        h: 120,
        args: [
          [
            [
              [10, 60],
              [40, 0],
              [70, 60],
              [40, 120]
            ]
          ]
        ]
      }
    },
    polygram: {
      method: "polygram",
      args: ["size, points, cx, cy, vertexSkip = 2"],
      description: ".polygram is drawn from center point (cx & cy). The first outer point of the shape will always be at top center. The cursor is then moved to the center point.  Skipping a vertex is what makes a polygram appear as intersecting lines, a vertexSkip of 1 will result in a regular polygon.",
      demo: {
        w: 140,
        h: 120,
        args: [[100, 7, 50, 50]]
      }
    },
    polyline: {
      method: "polyline",
      args: ["[points], relative = false"],
      description: ".polyline accepts an array of [x, y] coordinates and then draws lines connecting those points.  The path will start from the first point and end on the last.  points can be absolute or relative.",
      demo: {
        w: 140,
        h: 120,
        args: [
          [
            [
              [10, 60],
              [40, 0],
              [70, 60],
              [40, 120]
            ]
          ]
        ]
      }
    },
    radialLines: {
      method: "radialLines",
      args: ["outerSize, innerSize, points, cx, cy"],
      description: ".radialLines is drawn from center point (cx & cy). The first outer point of the shape will always be at top center. The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[60, 120, 8, 70, 60]]
      }
    },
    rect: {
      method: "rect",
      args: ["width, height, cx, cy"],
      description: ".rect is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[120, 60, 60, 60]]
      }
    },
    regPolygon: {
      method: "regPolygon",
      args: ["size, sides, cx, cy"],
      description: ".regPolygon is drawn from center point (cx & cy). The first outer point of the shape will always be at top center. The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[100, 6, 50, 50]]
      }
    },
    roundedRect: {
      method: "roundedRect",
      args: ["width, height, radius, cx, cy"],
      description: ".roundedRect is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[120, 60, 20, 62, 62]]
      }
    },
    roundedSquare: {
      method: "roundedSquare",
      args: ["size, radius, cx, cy"],
      description: ".roundedSquare is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[100, 15, 55, 60]]
      }
    },
    sector: {
      method: "sector",
      args: ["cx, cy, size, startAngle, endAngle"],
      description: ".sector is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[60, 60, 100, 0, 270]]
      }
    },
    segment: {
      method: "segment",
      args: ["cx, cy, size, startAngle, endAngle"],
      description: ".segment is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[60, 60, 100, 0, 270]]
      }
    },
    square: {
      method: "square",
      args: ["size, cx, cy"],
      description: ".square is drawn from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[100, 50, 60]]
      }
    },
    star: {
      method: "star",
      args: ["outerSize, innerSize, points, cx, cy"],
      description: ".star is drawn from center point (cx & cy). The first outer point of the shape will always be at top center. The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[120, 40, 5, 70, 60]]
      }
    },
    symH: {
      method: "symH",
      args: ["width, height, cx, cy"],
      description: ".symH draws an H shape.",
      demo: {
        w: 200,
        h: 120,
        args: [[150, 100, 100, 60]]
      }
    },
    symI: {
      method: "symI",
      args: ["width, height, cx, cy"],
      description: ".symI draws an I shape.",
      demo: {
        w: 120,
        h: 120,
        args: [[100, 100, 60, 60]]
      }
    },
    symV: {
      method: "symV",
      args: ["width, height, cx, cy"],
      description: ".symV draws a V shape.",
      demo: {
        w: 120,
        h: 120,
        args: [[100, 100, 60, 60]]
      }
    },
    symX: {
      method: "symX",
      args: ["width, height, cx, cy"],
      description: ".symX draws an X shape.",
      demo: {
        w: 120,
        h: 120,
        args: [[100, 100, 60, 60]]
      }
    },
    triangle: {
      method: "triangle",
      args: ["size, cx, cy"],
      description: ".triangle draws an equilateral triangle from center point (cx & cy). The cursor is then moved to the center point.",
      demo: {
        w: 140,
        h: 120,
        args: [[95, 50, 60]]
      }
    }
  };

  // ../dist/esm/index.js
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, {enumerable: true, configurable: true, writable: true, value}) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var docs_default2 = {
    A: {args: ["rx", "ry", "rotation", "arc", "sweep", "ex", "ey"]},
    a: {args: ["rx", "ry", "rotation", "arc", "sweep", "ex", "ey"]},
    C: {args: ["cx1", "cy1", "cx2", "cy2", "ex", "ey"]},
    c: {args: ["cx1", "cy1", "cx2", "cy2", "ex", "ey"]},
    H: {args: ["x"]},
    h: {args: ["x"]},
    L: {args: ["x", "y"]},
    l: {args: ["x", "y"]},
    M: {args: ["x", "y"]},
    m: {args: ["x", "y"]},
    Q: {args: ["cx", "cy", "ex", "ey"]},
    q: {args: ["cx", "cy", "ex", "ey"]},
    S: {args: ["cx", "cy", "ex", "ey"]},
    s: {args: ["cx", "cy", "ex", "ey"]},
    T: {args: ["ex", "ey"]},
    t: {args: ["ex", "ey"]},
    V: {args: ["y"]},
    v: {args: ["y"]},
    z: {args: []}
  };
  var angleInRadians = (angle) => angle * Math.PI / 180;
  var polarToCartesian = (cx, cy, radius, angle) => {
    const radians = angleInRadians(angle);
    return {
      x: cx + radius * Math.cos(radians),
      y: cy + radius * Math.sin(radians)
    };
  };
  var clockwisePoint = (cx, cy, radius, angle) => {
    const a = angle - 90;
    return polarToCartesian(cx, cy, radius, a);
  };
  var radialPoints = (radius, cx, cy, numOfPoints, offsetAngle = -0.5 * Math.PI, vertexSkip = 1) => {
    radius = radius || 1e-10;
    const baseAngle = 2 * Math.PI * vertexSkip / numOfPoints;
    const vertexIndices = Array.from(Array(numOfPoints >= 0 ? numOfPoints : 0).keys());
    const precision = Math.max(0, 4 - Math.floor(Math.log10(radius)));
    return vertexIndices.map((_, index) => {
      const currentAngle = index * baseAngle + offsetAngle;
      return [
        parseFloat((cx + radius * Math.cos(currentAngle)).toFixed(precision)),
        parseFloat((cy + radius * Math.sin(currentAngle)).toFixed(precision))
      ];
    });
  };
  var positionByArray = (size, shape, sx, sy) => {
    const response = [];
    const halfSize = size / 2;
    shape.forEach((r, ri) => {
      r.forEach((c, ci) => {
        if (c) {
          response.push({
            size,
            cx: ci * size + halfSize + sx,
            cy: ri * size + halfSize + sy,
            ri,
            ci,
            value: c
          });
        }
      });
    });
    return response;
  };
  var EPSILON = 1e-12;
  var TWO_PI = Math.PI * 2;
  var QUAD_SUBDIVISIONS = 4;
  var CUBIC_SUBDIVISIONS = 8;
  var ARC_SLICE = Math.PI / 8;
  var GL_NODES = [
    0,
    -0.5384693101056831,
    0.5384693101056831,
    -0.906179845938664,
    0.906179845938664
  ];
  var GL_WEIGHTS = [
    0.5688888888888889,
    0.4786286704993665,
    0.4786286704993665,
    0.2369268850561891,
    0.2369268850561891
  ];
  var normalizePoint = (point) => ({
    x: Number.isFinite(point.x) ? point.x : 0,
    y: Number.isFinite(point.y) ? point.y : 0
  });
  var distanceBetween = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  var quadPointAt = (start, control, end, t) => {
    const mt = 1 - t;
    const a = mt * mt;
    const b = 2 * mt * t;
    const c = t * t;
    return {
      x: a * start.x + b * control.x + c * end.x,
      y: a * start.y + b * control.y + c * end.y
    };
  };
  var quadDerivativeAt = (start, control, end, t) => {
    const mt = 1 - t;
    return {
      x: 2 * mt * (control.x - start.x) + 2 * t * (end.x - control.x),
      y: 2 * mt * (control.y - start.y) + 2 * t * (end.y - control.y)
    };
  };
  var cubicPointAt = (start, control1, control2, end, t) => {
    const mt = 1 - t;
    const a = mt * mt * mt;
    const b = 3 * mt * mt * t;
    const c = 3 * mt * t * t;
    const d = t * t * t;
    return {
      x: a * start.x + b * control1.x + c * control2.x + d * end.x,
      y: a * start.y + b * control1.y + c * control2.y + d * end.y
    };
  };
  var cubicDerivativeAt = (start, control1, control2, end, t) => {
    const mt = 1 - t;
    const a = 3 * mt * mt;
    const b = 6 * mt * t;
    const c = 3 * t * t;
    return {
      x: a * (control1.x - start.x) + b * (control2.x - control1.x) + c * (end.x - control2.x),
      y: a * (control1.y - start.y) + b * (control2.y - control1.y) + c * (end.y - control2.y)
    };
  };
  var arcParameters = (segment) => {
    const {start, end} = segment;
    let rx = Math.abs(segment.rx);
    let ry = Math.abs(segment.ry);
    if (rx < EPSILON || ry < EPSILON)
      return null;
    if (distanceBetween(start, end) < EPSILON)
      return null;
    const phi = segment.rotation % 360 * Math.PI / 180 % TWO_PI;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const dx2 = (start.x - end.x) / 2;
    const dy2 = (start.y - end.y) / 2;
    const x1p = cosPhi * dx2 + sinPhi * dy2;
    const y1p = -sinPhi * dx2 + cosPhi * dy2;
    const lambda = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry);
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
    if (denominator < EPSILON)
      return null;
    const numerator = rx2 * ry2 - denominator;
    const sign = segment.arc === segment.sweep ? -1 : 1;
    const coef = sign * Math.sqrt(Math.max(0, numerator / denominator));
    const cxp = coef * rx * y1p / ry;
    const cyp = -coef * ry * x1p / rx;
    const cx = cosPhi * cxp - sinPhi * cyp + (start.x + end.x) / 2;
    const cy = sinPhi * cxp + cosPhi * cyp + (start.y + end.y) / 2;
    const ux = (x1p - cxp) / rx;
    const uy = (y1p - cyp) / ry;
    const vx = (-x1p - cxp) / rx;
    const vy = (-y1p - cyp) / ry;
    const theta1 = Math.atan2(uy, ux);
    let deltaTheta = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    if (!segment.sweep && deltaTheta > 0)
      deltaTheta -= TWO_PI;
    if (segment.sweep && deltaTheta < 0)
      deltaTheta += TWO_PI;
    return {cx, cy, rx, ry, phi, theta1, deltaTheta};
  };
  var arcPointAtTheta = (params, theta) => {
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);
    const cosPhi = Math.cos(params.phi);
    const sinPhi = Math.sin(params.phi);
    return {
      x: params.cx + params.rx * cosTheta * cosPhi - params.ry * sinTheta * sinPhi,
      y: params.cy + params.rx * cosTheta * sinPhi + params.ry * sinTheta * cosPhi
    };
  };
  var arcDerivativeAt = (params, t) => {
    const theta = params.theta1 + params.deltaTheta * t;
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);
    const cosPhi = Math.cos(params.phi);
    const sinPhi = Math.sin(params.phi);
    return {
      x: (-params.rx * sinTheta * cosPhi - params.ry * cosTheta * sinPhi) * params.deltaTheta,
      y: (-params.rx * sinTheta * sinPhi + params.ry * cosTheta * cosPhi) * params.deltaTheta
    };
  };
  var withinArcSweep = (params, theta) => {
    const delta = params.deltaTheta;
    if (delta >= 0) {
      const offset2 = ((theta - params.theta1) % TWO_PI + TWO_PI) % TWO_PI;
      return offset2 <= delta + 1e-9;
    }
    const offset = ((params.theta1 - theta) % TWO_PI + TWO_PI) % TWO_PI;
    return offset <= -delta + 1e-9;
  };
  var gaussLegendre = (fn, a, b) => {
    if (b <= a)
      return 0;
    const half = (b - a) / 2;
    const mid = (a + b) / 2;
    let sum = 0;
    for (let i = 0; i < GL_NODES.length; i++) {
      sum += GL_WEIGHTS[i] * fn(mid + half * GL_NODES[i]);
    }
    return sum * half;
  };
  var createLineSampler = (segment) => {
    const length = segment.type === "move" ? 0 : distanceBetween(segment.start, segment.end);
    const delta = {
      x: segment.end.x - segment.start.x,
      y: segment.end.y - segment.start.y
    };
    return {
      segment,
      length,
      pointAt: (t) => ({
        x: segment.start.x + delta.x * t,
        y: segment.start.y + delta.y * t
      }),
      derivativeAt: () => delta,
      lengthAt: (t) => t <= 0 ? 0 : t >= 1 ? length : length * t,
      invertLength: (local) => local <= 0 || length === 0 ? 0 : local >= length ? 1 : local / length
    };
  };
  var createParametricSampler = (segment, pointAt, derivativeAt, subdivisions) => {
    const count = Math.max(1, Math.round(subdivisions));
    const speed = (t) => {
      const d = derivativeAt(t);
      return Math.hypot(d.x, d.y);
    };
    const cumulative = [0];
    for (let i = 1; i <= count; i++) {
      cumulative.push(cumulative[i - 1] + gaussLegendre(speed, (i - 1) / count, i / count));
    }
    const length = cumulative[count];
    const lengthAt = (t) => {
      if (t <= 0)
        return 0;
      if (t >= 1)
        return length;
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
          if (lengthAt(mid) < local)
            a = mid;
          else
            b = mid;
        }
        return (a + b) / 2;
      }
    };
  };
  var createSampler = (segment) => {
    switch (segment.type) {
      case "move":
      case "line":
      case "close":
        return createLineSampler(segment);
      case "quad": {
        const {start, control, end} = segment;
        return createParametricSampler(segment, (t) => quadPointAt(start, control, end, t), (t) => quadDerivativeAt(start, control, end, t), QUAD_SUBDIVISIONS);
      }
      case "cubic": {
        const {start, control1, control2, end} = segment;
        return createParametricSampler(segment, (t) => cubicPointAt(start, control1, control2, end, t), (t) => cubicDerivativeAt(start, control1, control2, end, t), CUBIC_SUBDIVISIONS);
      }
      case "arc": {
        const params = arcParameters(segment);
        if (!params)
          return createLineSampler(segment);
        const subdivisions = Math.max(1, Math.ceil(Math.abs(params.deltaTheta) / ARC_SLICE));
        return createParametricSampler(segment, (t) => arcPointAtTheta(params, params.theta1 + params.deltaTheta * t), (t) => arcDerivativeAt(params, t), subdivisions);
      }
    }
  };
  var buildLengthIndex = (segments) => {
    const samplers = [];
    for (const segment of segments) {
      const sampler = createSampler(segment);
      segment.length = sampler.length;
      if (sampler.length > EPSILON) {
        samplers.push(sampler);
      }
    }
    const offsets = [0];
    for (let i = 0; i < samplers.length; i++) {
      offsets.push(offsets[i] + samplers[i].length);
    }
    return {samplers, offsets, total: offsets[samplers.length]};
  };
  var locate = (index, distance) => {
    const {samplers, offsets} = index;
    if (samplers.length === 0)
      return null;
    const requested = Number.isFinite(distance) ? distance : 0;
    const target = Math.min(Math.max(requested, 0), index.total);
    let low = 0;
    let high = samplers.length - 1;
    while (low < high) {
      const mid = low + high >> 1;
      if (offsets[mid + 1] <= target)
        low = mid + 1;
      else
        high = mid;
    }
    const sampler = samplers[low];
    const local = target - offsets[low];
    if (local <= 0)
      return {sampler, t: 0};
    if (local >= sampler.length)
      return {sampler, t: 1};
    return {sampler, t: sampler.invertLength(local)};
  };
  var pointAtLength = (index, distance) => {
    const located = locate(index, distance);
    if (!located)
      return {x: 0, y: 0};
    return located.sampler.pointAt(located.t);
  };
  var tangentAtLength = (index, distance) => {
    const located = locate(index, distance);
    if (!located)
      return {angle: 0, x: 1, y: 0};
    const {sampler, t} = located;
    let derivative = sampler.derivativeAt(t);
    if (Math.hypot(derivative.x, derivative.y) < 1e-9) {
      const nudged = t + 1e-6 <= 1 ? t + 1e-6 : Math.max(0, t - 1e-6);
      derivative = sampler.derivativeAt(nudged);
    }
    if (Math.hypot(derivative.x, derivative.y) < 1e-9) {
      const {start, end} = sampler.segment;
      derivative = {x: end.x - start.x, y: end.y - start.y};
    }
    const magnitude = Math.hypot(derivative.x, derivative.y);
    if (magnitude < 1e-9)
      return {angle: 0, x: 1, y: 0};
    const x = derivative.x / magnitude;
    const y = derivative.y / magnitude;
    return {angle: Math.atan2(y, x) * 180 / Math.PI, x, y};
  };
  var EMPTY_BOUNDING_BOX = {
    minX: 0,
    minY: 0,
    maxX: 0,
    maxY: 0,
    width: 0,
    height: 0
  };
  var quadExtremumT = (p0, p1, p2) => {
    const denominator = p0 - 2 * p1 + p2;
    if (Math.abs(denominator) < EPSILON)
      return [];
    const t = (p0 - p1) / denominator;
    return t > 0 && t < 1 ? [t] : [];
  };
  var cubicExtremumTs = (p0, p1, p2, p3) => {
    const a = -p0 + 3 * p1 - 3 * p2 + p3;
    const b = 2 * (p0 - 2 * p1 + p2);
    const c = -p0 + p1;
    const roots = [];
    if (Math.abs(a) < EPSILON) {
      if (Math.abs(b) > EPSILON)
        roots.push(-c / b);
    } else {
      const discriminant = b * b - 4 * a * c;
      if (discriminant >= 0) {
        const root = Math.sqrt(discriminant);
        roots.push((-b + root) / (2 * a), (-b - root) / (2 * a));
      }
    }
    return roots.filter((t) => t > 0 && t < 1);
  };
  var computeBoundingBox = (segments) => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let hasGeometry = false;
    const include = (point) => {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y))
        return;
      hasGeometry = true;
      if (point.x < minX)
        minX = point.x;
      if (point.y < minY)
        minY = point.y;
      if (point.x > maxX)
        maxX = point.x;
      if (point.y > maxY)
        maxY = point.y;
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
          const {start, control, end} = segment;
          const ts = [
            ...quadExtremumT(start.x, control.x, end.x),
            ...quadExtremumT(start.y, control.y, end.y)
          ];
          for (const t of ts) {
            include(quadPointAt(start, control, end, t));
          }
          break;
        }
        case "cubic": {
          include(segment.start);
          include(segment.end);
          const {start, control1, control2, end} = segment;
          const ts = [
            ...cubicExtremumTs(start.x, control1.x, control2.x, end.x),
            ...cubicExtremumTs(start.y, control1.y, control2.y, end.y)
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
          if (!params)
            break;
          const cosPhi = Math.cos(params.phi);
          const sinPhi = Math.sin(params.phi);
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
    if (!hasGeometry)
      return {...EMPTY_BOUNDING_BOX};
    return {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY
    };
  };
  var clonePoint = (point) => ({x: point.x, y: point.y});
  var cloneSegment = (segment) => {
    const shared = {
      start: clonePoint(segment.start),
      end: clonePoint(segment.end),
      cmd: segment.cmd,
      length: segment.length
    };
    switch (segment.type) {
      case "move":
        return {type: "move", ...shared};
      case "line":
        return {type: "line", ...shared};
      case "quad":
        return {type: "quad", ...shared, control: clonePoint(segment.control)};
      case "cubic":
        return {
          type: "cubic",
          ...shared,
          control1: clonePoint(segment.control1),
          control2: clonePoint(segment.control2)
        };
      case "arc":
        return {
          type: "arc",
          ...shared,
          rx: segment.rx,
          ry: segment.ry,
          rotation: segment.rotation,
          arc: segment.arc,
          sweep: segment.sweep
        };
      case "close":
        return {type: "close", ...shared};
    }
  };
  var cloneSegments = (segments) => segments.map(cloneSegment);
  var partitionSubpaths = (segments) => {
    const subpaths = [];
    let current = null;
    for (const segment of segments) {
      if (segment.type === "move") {
        current = {start: clonePoint(segment.end), segments: [], closed: false};
        subpaths.push(current);
        continue;
      }
      if (!current) {
        current = {
          start: clonePoint(segment.start),
          segments: [],
          closed: false
        };
        subpaths.push(current);
      }
      current.segments.push(segment);
      current.closed = segment.type === "close";
    }
    return subpaths;
  };
  var reverseSegment = (segment) => {
    const start = clonePoint(segment.end);
    const end = clonePoint(segment.start);
    switch (segment.type) {
      case "move":
        return {type: "move", cmd: "M", start, end};
      case "line":
        return {type: "line", cmd: "L", start, end};
      case "quad":
        return {
          type: "quad",
          cmd: "Q",
          start,
          end,
          control: clonePoint(segment.control)
        };
      case "cubic":
        return {
          type: "cubic",
          cmd: "C",
          start,
          end,
          control1: clonePoint(segment.control2),
          control2: clonePoint(segment.control1)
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
          sweep: segment.sweep === 1 ? 0 : 1
        };
      case "close":
        return {type: "line", cmd: "L", start, end};
    }
  };
  var anchorMove = (point) => ({
    type: "move",
    cmd: "M",
    start: clonePoint(point),
    end: clonePoint(point)
  });
  var reverseSubpath = (subpath) => {
    const drawing = subpath.segments;
    if (drawing.length === 0)
      return [anchorMove(subpath.start)];
    const start = drawing[drawing.length - 1].end;
    const result = [anchorMove(start)];
    for (let i = drawing.length - 1; i >= 0; i--) {
      const segment = drawing[i];
      if (segment.type === "close" && distanceBetween(segment.start, segment.end) < EPSILON) {
        continue;
      }
      const reversed = reverseSegment(segment);
      if (subpath.closed && i === 0 && reversed.type === "line") {
        result.push({
          type: "close",
          cmd: "Z",
          start: clonePoint(reversed.start),
          end: clonePoint(reversed.end)
        });
        continue;
      }
      result.push(reversed);
    }
    if (subpath.closed && result[result.length - 1].type !== "close") {
      const anchor = result[result.length - 1].end;
      result.push({
        type: "close",
        cmd: "Z",
        start: clonePoint(anchor),
        end: clonePoint(anchor)
      });
    }
    return result;
  };
  var reverseSegments = (segments) => partitionSubpaths(segments).flatMap(reverseSubpath);
  var DEFAULT_COMMANDS = {
    move: "M",
    line: "L",
    quad: "Q",
    cubic: "C",
    arc: "A",
    close: "Z"
  };
  var formatNumber = (value) => Object.is(value, -0) ? "0" : String(value);
  var pointArgs = (point) => `${formatNumber(point.x)} ${formatNumber(point.y)}`;
  var commandOf = (segment) => (segment.cmd ?? DEFAULT_COMMANDS[segment.type]).toUpperCase();
  var absoluteCommand = (segment) => {
    const cmd = commandOf(segment);
    switch (segment.type) {
      case "move":
        return `M${pointArgs(segment.end)}`;
      case "close":
        return "Z";
      case "line":
        if (cmd === "H")
          return `H${formatNumber(segment.end.x)}`;
        if (cmd === "V")
          return `V${formatNumber(segment.end.y)}`;
        return `L${pointArgs(segment.end)}`;
      case "quad":
        if (cmd === "T")
          return `T${pointArgs(segment.end)}`;
        return `Q${pointArgs(segment.control)} ${pointArgs(segment.end)}`;
      case "cubic":
        if (cmd === "S") {
          return `S${pointArgs(segment.control2)} ${pointArgs(segment.end)}`;
        }
        return `C${pointArgs(segment.control1)} ${pointArgs(segment.control2)} ${pointArgs(segment.end)}`;
      case "arc":
        return `A${formatNumber(segment.rx)} ${formatNumber(segment.ry)} ${formatNumber(segment.rotation)} ${segment.arc} ${segment.sweep} ${pointArgs(segment.end)}`;
    }
  };
  var relativeCommand = (segment, index) => {
    if (index === 0)
      return absoluteCommand(segment);
    const cmd = commandOf(segment);
    const base = segment.start;
    const offsetX = (value) => formatNumber(value - base.x);
    const offsetY = (value) => formatNumber(value - base.y);
    const dx = offsetX(segment.end.x);
    const dy = offsetY(segment.end.y);
    switch (segment.type) {
      case "move":
        return `m${dx} ${dy}`;
      case "close":
        return "z";
      case "line":
        if (cmd === "H")
          return `h${dx}`;
        if (cmd === "V")
          return `v${dy}`;
        return `l${dx} ${dy}`;
      case "quad":
        if (cmd === "T")
          return `t${dx} ${dy}`;
        return `q${offsetX(segment.control.x)} ${offsetY(segment.control.y)} ${dx} ${dy}`;
      case "cubic":
        if (cmd === "S") {
          return `s${offsetX(segment.control2.x)} ${offsetY(segment.control2.y)} ${dx} ${dy}`;
        }
        return `c${offsetX(segment.control1.x)} ${offsetY(segment.control1.y)} ${offsetX(segment.control2.x)} ${offsetY(segment.control2.y)} ${dx} ${dy}`;
      case "arc":
        return `a${formatNumber(segment.rx)} ${formatNumber(segment.ry)} ${formatNumber(segment.rotation)} ${segment.arc} ${segment.sweep} ${dx} ${dy}`;
    }
  };
  var segmentsToAbsoluteCommands = (segments) => segments.map(absoluteCommand);
  var segmentsToRelativeCommands = (segments) => segments.map(relativeCommand);
  var TRANSFORM_DECIMALS = 12;
  var toRadians = (degrees) => degrees * Math.PI / 180;
  var toDegrees = (radians) => radians * 180 / Math.PI;
  var normalizeDegrees = (degrees) => {
    const wrapped = degrees % 360;
    return wrapped < 0 ? wrapped + 360 : wrapped;
  };
  var snapTransformValue = (value) => {
    if (!Number.isFinite(value))
      return value;
    const snapped = Number(value.toFixed(TRANSFORM_DECIMALS));
    return Object.is(snapped, -0) ? 0 : snapped;
  };
  var cleanZero = (value) => Object.is(value, -0) ? 0 : value;
  var createTranslationMatrix = (dx, dy) => [
    1,
    0,
    0,
    1,
    dx,
    dy
  ];
  var createScaleMatrix = (sx, sy = sx, originX = 0, originY = 0) => [
    sx,
    0,
    0,
    sy,
    cleanZero(originX * (1 - sx)),
    cleanZero(originY * (1 - sy))
  ];
  var createRotationMatrix = (degrees, originX = 0, originY = 0) => {
    const radians = toRadians(degrees);
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [
      cos,
      sin,
      -sin,
      cos,
      cleanZero(originX * (1 - cos) + originY * sin),
      cleanZero(originY * (1 - cos) - originX * sin)
    ];
  };
  var applyMatrixToPoint = (matrix, point) => {
    const [a, b, c, d, e, f] = matrix;
    return normalizePoint({
      x: snapTransformValue(a * point.x + c * point.y + e),
      y: snapTransformValue(b * point.x + d * point.y + f)
    });
  };
  var collapsedArc = (start, end) => ({
    type: "line",
    cmd: "L",
    start,
    end
  });
  var transformArc = (segment, matrix) => {
    const start = applyMatrixToPoint(matrix, segment.start);
    const end = applyMatrixToPoint(matrix, segment.end);
    const [a, b, c, d] = matrix;
    const determinant = a * d - b * c;
    const radiusX = Math.abs(segment.rx);
    const radiusY = Math.abs(segment.ry);
    if (Math.abs(determinant) < EPSILON || radiusX < EPSILON || radiusY < EPSILON) {
      return collapsedArc(start, end);
    }
    const sweep = determinant < 0 ? 1 - segment.sweep : segment.sweep;
    const columnX = a * a + b * b;
    const columnY = c * c + d * d;
    const tolerance = 1e-9 * Math.max(columnX, columnY, 1);
    const conformal = Math.abs(columnX - columnY) <= tolerance && Math.abs(a * c + b * d) <= tolerance;
    let rx;
    let ry;
    let rotation;
    if (conformal) {
      const uniform = Math.hypot(a, b);
      rx = radiusX * uniform;
      ry = radiusY * uniform;
      const axis = toDegrees(Math.atan2(b, a));
      rotation = normalizeDegrees(determinant > 0 ? segment.rotation + axis : axis - segment.rotation);
    } else {
      const phi = toRadians(segment.rotation);
      const cos = Math.cos(phi);
      const sin = Math.sin(phi);
      const a00 = (a * cos + c * sin) * radiusX;
      const a10 = (b * cos + d * sin) * radiusX;
      const a01 = (-a * sin + c * cos) * radiusY;
      const a11 = (-b * sin + d * cos) * radiusY;
      const q11 = a00 * a00 + a01 * a01;
      const q12 = a00 * a10 + a01 * a11;
      const q22 = a10 * a10 + a11 * a11;
      let axisX = 1;
      let axisY = 0;
      let major = q11;
      let minor = q22;
      if (q11 < q22) {
        axisX = 0;
        axisY = 1;
        major = q22;
        minor = q11;
      }
      if (Math.abs(q12) > 1e-12 * Math.max(major, minor)) {
        const spread = Math.hypot(q11 - q22, 2 * q12);
        major = (q11 + q22 + spread) / 2;
        minor = (q11 + q22 - spread) / 2;
        axisX = major - q22;
        axisY = q12;
        const length = Math.hypot(axisX, axisY);
        axisX /= length;
        axisY /= length;
      }
      rx = Math.sqrt(Math.max(major, 0));
      ry = Math.sqrt(Math.max(minor, 0));
      if (rx < EPSILON || ry < EPSILON)
        return collapsedArc(start, end);
      rotation = normalizeDegrees(toDegrees(Math.atan2(axisY, axisX)));
    }
    return {
      type: "arc",
      cmd: "A",
      start,
      end,
      rx: snapTransformValue(rx),
      ry: snapTransformValue(ry),
      rotation: snapTransformValue(rotation),
      arc: segment.arc,
      sweep
    };
  };
  var transformSegment = (segment, matrix) => {
    const start = applyMatrixToPoint(matrix, segment.start);
    const end = applyMatrixToPoint(matrix, segment.end);
    const cmd = segment.cmd ?? DEFAULT_COMMANDS[segment.type];
    switch (segment.type) {
      case "move":
        return {type: "move", cmd, start, end};
      case "line": {
        const demoted = cmd === "H" && matrix[1] !== 0 || cmd === "V" && matrix[2] !== 0 ? "L" : cmd;
        return {type: "line", cmd: demoted, start, end};
      }
      case "quad":
        return {
          type: "quad",
          cmd,
          start,
          end,
          control: applyMatrixToPoint(matrix, segment.control)
        };
      case "cubic":
        return {
          type: "cubic",
          cmd,
          start,
          end,
          control1: applyMatrixToPoint(matrix, segment.control1),
          control2: applyMatrixToPoint(matrix, segment.control2)
        };
      case "arc":
        return transformArc(segment, matrix);
      case "close":
        return {type: "close", cmd: "Z", start, end};
    }
  };
  var transformSegments = (segments, matrix) => segments.map((segment) => transformSegment(segment, matrix));
  var arcToCanvasCenter = (segment) => {
    const {start, end, arc: largeArc, sweep} = segment;
    let rx = Math.abs(segment.rx);
    let ry = Math.abs(segment.ry);
    if (!Number.isFinite(rx) || !Number.isFinite(ry))
      return null;
    if (rx === 0 || ry === 0)
      return null;
    if (Math.abs(start.x - end.x) < EPSILON && Math.abs(start.y - end.y) < EPSILON)
      return null;
    const phi = segment.rotation * Math.PI / 180;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const dx2 = (start.x - end.x) / 2;
    const dy2 = (start.y - end.y) / 2;
    const x1p = cosPhi * dx2 + sinPhi * dy2;
    const y1p = -sinPhi * dx2 + cosPhi * dy2;
    let rxSq = rx * rx;
    let rySq = ry * ry;
    const lambda = x1p * x1p / rxSq + y1p * y1p / rySq;
    if (lambda > 1) {
      const scale = Math.sqrt(lambda);
      rx *= scale;
      ry *= scale;
      rxSq = rx * rx;
      rySq = ry * ry;
    }
    const denominator = rxSq * y1p * y1p + rySq * x1p * x1p;
    if (!(denominator > 0))
      return null;
    const sign = largeArc !== sweep ? 1 : -1;
    const numerator = Math.max(0, rxSq * rySq - rxSq * y1p * y1p - rySq * x1p * x1p);
    const coefficient = sign * Math.sqrt(numerator / denominator);
    const cxp = coefficient * (rx * y1p / ry);
    const cyp = coefficient * (-(ry * x1p) / rx);
    const cx = cosPhi * cxp - sinPhi * cyp + (start.x + end.x) / 2;
    const cy = sinPhi * cxp + cosPhi * cyp + (start.y + end.y) / 2;
    const ux = (x1p - cxp) / rx;
    const uy = (y1p - cyp) / ry;
    const vx = (-x1p - cxp) / rx;
    const vy = (-y1p - cyp) / ry;
    const startAngle = Math.atan2(uy, ux);
    let delta = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    if (sweep === 0 && delta > 0)
      delta -= TWO_PI;
    else if (sweep === 1 && delta < 0)
      delta += TWO_PI;
    return {
      cx,
      cy,
      rx,
      ry,
      rotation: phi,
      startAngle,
      endAngle: startAngle + delta,
      counterclockwise: sweep === 0
    };
  };
  var renderSegmentsToCanvas = (segments, ctx, options = {}) => {
    if (segments.length === 0)
      return;
    if (options.beginPath !== false && typeof ctx.beginPath === "function") {
      ctx.beginPath();
    }
    for (const segment of segments) {
      switch (segment.type) {
        case "move":
          ctx.moveTo(segment.end.x, segment.end.y);
          break;
        case "line":
          ctx.lineTo(segment.end.x, segment.end.y);
          break;
        case "quad":
          ctx.quadraticCurveTo(segment.control.x, segment.control.y, segment.end.x, segment.end.y);
          break;
        case "cubic":
          ctx.bezierCurveTo(segment.control1.x, segment.control1.y, segment.control2.x, segment.control2.y, segment.end.x, segment.end.y);
          break;
        case "arc": {
          const params = arcToCanvasCenter(segment);
          if (!params) {
            ctx.lineTo(segment.end.x, segment.end.y);
            break;
          }
          if (typeof ctx.ellipse === "function") {
            ctx.ellipse(params.cx, params.cy, params.rx, params.ry, params.rotation, params.startAngle, params.endAngle, params.counterclockwise);
          } else if (Math.abs(params.rx - params.ry) <= 1e-9 && typeof ctx.arc === "function") {
            ctx.arc(params.cx, params.cy, params.rx, params.startAngle, params.endAngle, params.counterclockwise);
          } else {
            throw new TypeError("Canvas sink does not implement ellipse(), which is required for elliptical arcs");
          }
          break;
        }
        case "close":
          ctx.closePath();
          break;
      }
    }
  };
  var _Path = class _Path2 {
    constructor() {
      __publicField(this, "pathData");
      __publicField(this, "segments");
      __publicField(this, "pen");
      __publicField(this, "subpathStart");
      __publicField(this, "lastCubicControl");
      __publicField(this, "lastQuadControl");
      __publicField(this, "lengthIndexCache");
      __publicField(this, "resolvePoint", (x, y, relative) => normalizePoint(relative ? {x: this.pen.x + x, y: this.pen.y + y} : {x, y}));
      __publicField(this, "reflectControl", (control) => control ? {x: 2 * this.pen.x - control.x, y: 2 * this.pen.y - control.y} : {...this.pen});
      __publicField(this, "resetControls", () => {
        this.lastCubicControl = null;
        this.lastQuadControl = null;
      });
      __publicField(this, "m", (x, y) => this.moveTo(x, y, true));
      __publicField(this, "M", (x, y) => this.moveTo(x, y));
      __publicField(this, "l", (x, y) => this.lineTo(x, y, true));
      __publicField(this, "L", (x, y) => this.lineTo(x, y));
      __publicField(this, "H", (x) => this.horizontalTo(x));
      __publicField(this, "h", (x) => this.horizontalTo(x, true));
      __publicField(this, "V", (y) => this.verticalTo(y));
      __publicField(this, "v", (y) => this.verticalTo(y, true));
      __publicField(this, "Q", (cx, cy, ex, ey) => this.qCurve(cx, cy, ex, ey));
      __publicField(this, "q", (cx, cy, ex, ey) => this.qCurve(cx, cy, ex, ey, true));
      __publicField(this, "T", (ex, ey) => this.tCurveTo(ex, ey));
      __publicField(this, "t", (ex, ey) => this.tCurveTo(ex, ey, true));
      __publicField(this, "C", (cx1, cy1, cx2, cy2, ex, ey) => this.cCurve(cx1, cy1, cx2, cy2, ex, ey));
      __publicField(this, "c", (cx1, cy1, cx2, cy2, ex, ey) => this.cCurve(cx1, cy1, cx2, cy2, ex, ey, true));
      __publicField(this, "S", (cx, cy, ex, ey) => this.sCurveTo(cx, cy, ex, ey));
      __publicField(this, "s", (cx, cy, ex, ey) => this.sCurveTo(cx, cy, ex, ey, true));
      __publicField(this, "A", (rx, ry, rotation, arc, sweep, ex, ey) => this.arc(rx, ry, rotation, arc, sweep, ex, ey));
      __publicField(this, "a", (rx, ry, rotation, arc, sweep, ex, ey) => this.arc(rx, ry, rotation, arc, sweep, ex, ey, true));
      __publicField(this, "Z", () => this.close());
      __publicField(this, "z", () => this.close());
      __publicField(this, "moveTo", (x, y, relative = false) => {
        const end = this.resolvePoint(x, y, relative);
        this.segments.push({type: "move", cmd: "M", start: {...this.pen}, end});
        this.pen = end;
        this.subpathStart = {...end};
        this.resetControls();
        this.pathData.push(`${relative ? "m" : "M"}${x} ${y}`);
        return this;
      });
      __publicField(this, "lineTo", (x, y, relative = false) => {
        const end = this.resolvePoint(x, y, relative);
        this.segments.push({type: "line", cmd: "L", start: {...this.pen}, end});
        this.pen = end;
        this.resetControls();
        this.pathData.push(`${relative ? "l" : "L"}${x} ${y}`);
        return this;
      });
      __publicField(this, "horizontalTo", (x, relative = false) => {
        const end = normalizePoint({
          x: relative ? this.pen.x + x : x,
          y: this.pen.y
        });
        this.segments.push({type: "line", cmd: "H", start: {...this.pen}, end});
        this.pen = end;
        this.resetControls();
        this.pathData.push(`${relative ? "h" : "H"}${x}`);
        return this;
      });
      __publicField(this, "verticalTo", (x, relative = false) => {
        const end = normalizePoint({
          x: this.pen.x,
          y: relative ? this.pen.y + x : x
        });
        this.segments.push({type: "line", cmd: "V", start: {...this.pen}, end});
        this.pen = end;
        this.resetControls();
        this.pathData.push(`${relative ? "v" : "V"}${x}`);
        return this;
      });
      __publicField(this, "qCurve", (cx, cy, ex, ey, relative = false) => {
        const control = this.resolvePoint(cx, cy, relative);
        const end = this.resolvePoint(ex, ey, relative);
        this.segments.push({
          type: "quad",
          cmd: "Q",
          start: {...this.pen},
          control,
          end
        });
        this.pen = end;
        this.lastQuadControl = control;
        this.lastCubicControl = null;
        this.pathData.push(`${relative ? "q" : "Q"}${cx} ${cy} ${ex} ${ey}`);
        return this;
      });
      __publicField(this, "tCurveTo", (ex, ey, relative = false) => {
        const control = this.reflectControl(this.lastQuadControl);
        const end = this.resolvePoint(ex, ey, relative);
        this.segments.push({
          type: "quad",
          cmd: "T",
          start: {...this.pen},
          control,
          end
        });
        this.pen = end;
        this.lastQuadControl = control;
        this.lastCubicControl = null;
        this.pathData.push(`${relative ? "t" : "T"}${ex} ${ey}`);
        return this;
      });
      __publicField(this, "cCurve", (cx1, cy1, cx2, cy2, ex, ey, relative = false) => {
        const control1 = this.resolvePoint(cx1, cy1, relative);
        const control2 = this.resolvePoint(cx2, cy2, relative);
        const end = this.resolvePoint(ex, ey, relative);
        this.segments.push({
          type: "cubic",
          cmd: "C",
          start: {...this.pen},
          control1,
          control2,
          end
        });
        this.pen = end;
        this.lastCubicControl = control2;
        this.lastQuadControl = null;
        this.pathData.push(`${relative ? "c" : "C"}${cx1} ${cy1} ${cx2} ${cy2} ${ex} ${ey}`);
        return this;
      });
      __publicField(this, "sCurveTo", (cx, cy, ex, ey, relative = false) => {
        const control1 = this.reflectControl(this.lastCubicControl);
        const control2 = this.resolvePoint(cx, cy, relative);
        const end = this.resolvePoint(ex, ey, relative);
        this.segments.push({
          type: "cubic",
          cmd: "S",
          start: {...this.pen},
          control1,
          control2,
          end
        });
        this.pen = end;
        this.lastCubicControl = control2;
        this.lastQuadControl = null;
        this.pathData.push(`${relative ? "s" : "S"}${cx} ${cy} ${ex} ${ey}`);
        return this;
      });
      __publicField(this, "arc", (rx, ry, rotation, arc, sweep, ex, ey, relative = false) => {
        const end = this.resolvePoint(ex, ey, relative);
        this.segments.push({
          type: "arc",
          cmd: "A",
          start: {...this.pen},
          end,
          rx,
          ry,
          rotation,
          arc,
          sweep
        });
        this.pen = end;
        this.resetControls();
        this.pathData.push(`${relative ? "a" : "A"}${rx} ${ry} ${rotation} ${arc} ${sweep} ${ex} ${ey}`);
        return this;
      });
      __publicField(this, "close", () => {
        this.segments.push({
          type: "close",
          cmd: "Z",
          start: {...this.pen},
          end: {...this.subpathStart}
        });
        this.pen = {...this.subpathStart};
        this.resetControls();
        this.pathData.push("z");
        return this;
      });
      __publicField(this, "getBBox", () => computeBoundingBox(this.segments));
      __publicField(this, "getTotalLength", () => this.getLengthIndex().total);
      __publicField(this, "getPointAtLength", (distance) => {
        const index = this.getLengthIndex();
        if (!index.samplers.length)
          return {...this.pen};
        return pointAtLength(index, distance);
      });
      __publicField(this, "getTangentAt", (distance) => {
        const index = this.getLengthIndex();
        if (!index.samplers.length)
          return {angle: 0, x: 1, y: 0};
        return tangentAtLength(index, distance);
      });
      __publicField(this, "getLengthIndex", () => {
        if (!this.lengthIndexCache || this.lengthIndexCache.version !== this.segments.length) {
          this.lengthIndexCache = {
            version: this.segments.length,
            index: buildLengthIndex(this.segments)
          };
        }
        return this.lengthIndexCache.index;
      });
      __publicField(this, "clone", () => {
        const copy = new _Path2();
        copy.pathData = [...this.pathData];
        copy.segments = cloneSegments(this.segments);
        copy.pen = {...this.pen};
        copy.subpathStart = {...this.subpathStart};
        copy.lastCubicControl = this.lastCubicControl ? {...this.lastCubicControl} : null;
        copy.lastQuadControl = this.lastQuadControl ? {...this.lastQuadControl} : null;
        copy.lengthIndexCache = null;
        return copy;
      });
      __publicField(this, "concat", (...paths) => {
        const selfSnapshot = paths.includes(this) ? {commands: [...this.pathData], segments: cloneSegments(this.segments)} : null;
        let appended = false;
        for (const path of paths) {
          if (!(path instanceof _Path2))
            continue;
          const isSelf = path === this && selfSnapshot !== null;
          const commands = isSelf ? selfSnapshot.commands : [...path.pathData];
          if (commands.length === 0)
            continue;
          const segments = cloneSegments(isSelf ? selfSnapshot.segments : path.segments);
          this.pathData.push(...commands);
          this.segments.push(...segments);
          appended = true;
        }
        if (!appended)
          return this;
        this.lengthIndexCache = null;
        this.rebuildStateFromSegments();
        return this;
      });
      __publicField(this, "add", (...paths) => this.concat(...paths));
      __publicField(this, "reverse", () => {
        if (this.segments.length === 0)
          return this;
        this.segments = reverseSegments(this.segments);
        this.pathData = segmentsToAbsoluteCommands(this.segments);
        this.lengthIndexCache = null;
        this.rebuildStateFromSegments();
        return this;
      });
      __publicField(this, "toAbsolute", () => {
        this.pathData = segmentsToAbsoluteCommands(this.segments);
        return this;
      });
      __publicField(this, "toRelative", () => {
        this.pathData = segmentsToRelativeCommands(this.segments);
        return this;
      });
      __publicField(this, "translate", (dx, dy) => this.applyTransform(createTranslationMatrix(dx, dy)));
      __publicField(this, "scale", (sx, sy = sx, originX = 0, originY = 0) => this.applyTransform(createScaleMatrix(sx, sy, originX, originY)));
      __publicField(this, "rotate", (degrees, originX = 0, originY = 0) => this.applyTransform(createRotationMatrix(degrees, originX, originY)));
      __publicField(this, "transform", (a, b = 0, c = 0, d = 1, e = 0, f = 0) => {
        const matrix = typeof a === "number" ? [a, b, c, d, e, f] : [a[0], a[1], a[2], a[3], a[4], a[5]];
        return this.applyTransform(matrix);
      });
      __publicField(this, "applyTransform", (matrix) => {
        if (this.segments.length === 0)
          return this;
        this.segments = transformSegments(this.segments, matrix);
        this.pathData = segmentsToAbsoluteCommands(this.segments);
        this.lengthIndexCache = null;
        this.rebuildStateFromSegments();
        return this;
      });
      __publicField(this, "rebuildStateFromSegments", () => {
        this.pen = {x: 0, y: 0};
        this.subpathStart = {x: 0, y: 0};
        this.lastCubicControl = null;
        this.lastQuadControl = null;
        for (const segment of this.segments) {
          switch (segment.type) {
            case "move":
              this.pen = {...segment.end};
              this.subpathStart = {...segment.end};
              this.resetControls();
              break;
            case "quad":
              this.pen = {...segment.end};
              this.lastQuadControl = {...segment.control};
              this.lastCubicControl = null;
              break;
            case "cubic":
              this.pen = {...segment.end};
              this.lastCubicControl = {...segment.control2};
              this.lastQuadControl = null;
              break;
            case "close":
              this.pen = {...this.subpathStart};
              this.resetControls();
              break;
            default:
              this.pen = {...segment.end};
              this.resetControls();
              break;
          }
        }
      });
      __publicField(this, "down", (px) => this.v(px));
      __publicField(this, "up", (px) => this.v(px * -1));
      __publicField(this, "right", (px) => this.h(px));
      __publicField(this, "left", (px) => this.h(px * -1));
      __publicField(this, "toArray", () => this.pathData);
      __publicField(this, "toString", () => this.pathData.join(""));
      __publicField(this, "toCommands", () => {
        return this.pathData.map((cmd) => {
          const result = [cmd.substr(0, 1)];
          const args = cmd.substr(1);
          if (args.length) {
            result.push(...args.split(" ").map(Number));
          }
          return result;
        });
      });
      __publicField(this, "toAnnotatedCommands", () => {
        const commands = this.toCommands();
        const mapped = commands.map((cmd) => {
          const fn = String(cmd.shift());
          const args = docs_default2[fn]?.args;
          if (args.length) {
            return {
              fn,
              args: args.reduce((acc, argName, index) => {
                acc[argName] = cmd[index];
                return acc;
              }, {})
            };
          } else {
            return {fn};
          }
        });
        return mapped;
      });
      __publicField(this, "toCanvas", (ctx, options = {}) => {
        renderSegmentsToCanvas(this.segments, ctx, options);
        return this;
      });
      __publicField(this, "toPath2D", (Path2DConstructor) => {
        const ctor = Path2DConstructor ?? (typeof Path2D !== "undefined" ? Path2D : void 0);
        if (typeof ctor !== "function") {
          throw new Error("Path.toPath2D() requires a Path2D constructor. Pass one explicitly with toPath2D(Path2D), or use toCanvas() / toString() instead.");
        }
        return this.pathData.length === 0 ? new ctor() : new ctor(this.toString());
      });
      __publicField(this, "resolveDocument", (options) => {
        if (options.document)
          return options.document;
        if (typeof document !== "undefined" && document)
          return document;
        throw new Error("Path.toElement() requires a DOM document, which is not available in this environment. Pass one explicitly with toElement(attributes, { document }) or use toString() / toDescriptor() instead.");
      });
      __publicField(this, "toElement", (attributes = {}, options = {}) => {
        const doc = this.resolveDocument(options);
        const addAttributes = {...attributes};
        const el = doc.createElementNS("http://www.w3.org/2000/svg", "path");
        Object.keys(addAttributes).forEach((key) => {
          el.setAttribute(key, String(addAttributes[key]));
        });
        el.setAttribute("d", this.toString());
        return el;
      });
      __publicField(this, "toDescriptor", (attributes = {}) => ({
        d: this.toString(),
        attributes: {...attributes},
        bbox: this.getBBox(),
        length: this.getTotalLength(),
        segments: cloneSegments(this.segments)
      }));
      __publicField(this, "circle", (size, cx, cy, centerEnd = true) => this.ellipse(size, size, cx, cy, centerEnd));
      __publicField(this, "ellipse", (width, height, cx, cy, centerEnd = true) => {
        const rx = width / 2;
        const ry = height / 2;
        this.M(cx + rx, cy).A(rx, ry, 0, 0, 1, cx - rx, cy).A(rx, ry, 0, 0, 1, cx + rx, cy).close();
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "kite", (width, height, dh, cx, cy, centerEnd = true) => {
        dh = dh || Math.round(height * 0.33);
        const [t, _, b] = _Path2.radialPoints(height / 2, cx, cy, 4);
        const h = Number(t[1]) + dh;
        const points = [
          [Number(t[0]), Number(t[1])],
          [cx - width / 2, h],
          [Number(b[0]), Number(b[1])],
          [cx + width / 2, h]
        ];
        this.polyline(points).close();
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "polygon", (points) => {
        this.polyline(points).close();
        return this;
      });
      __publicField(this, "polygram", (size, points, cx, cy, vertexSkip = 2, centerEnd = true) => {
        this.polygon(_Path2.radialPoints(size / 2, cx, cy, points, void 0, vertexSkip));
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "polyline", (points, relative = false) => {
        const clone = [...points];
        const start = clone.shift();
        const move = relative ? this.m : this.M;
        const line = relative ? this.l : this.L;
        move.apply(null, start);
        clone.forEach((val) => {
          line.apply(null, val);
        });
        return this;
      });
      __publicField(this, "rect", (width, height, cx, cy, centerEnd = true) => {
        this.M(cx - width / 2, cy - height / 2).right(width).down(height).left(width).up(height);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "regPolygon", (size, sides, cx, cy, centerEnd = true) => {
        this.polygon(_Path2.radialPoints(size / 2, cx, cy, sides));
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "roundedRect", (width, height, radius, cx, cy, centerEnd = true) => {
        const top = cy - height / 2;
        const left = cx - width / 2;
        const right = left + width;
        const bottom = top + height;
        let rx = Math.min(radius, width / 2);
        rx = rx < 0 ? 0 : rx;
        let ry = Math.min(radius, height / 2);
        ry = ry < 0 ? 0 : ry;
        const wr = Math.max(width - rx * 2, 0);
        const hr = Math.max(height - ry * 2, 0);
        this.M(left + rx, top).right(wr).A(rx, ry, 0, 0, 1, right, top + ry).down(hr).A(rx, ry, 0, 0, 1, right - rx, bottom).left(wr).A(rx, ry, 0, 0, 1, left, bottom - ry).up(hr).A(rx, ry, 0, 0, 1, left + rx, top).M(left, top);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "roundedSquare", (size, radius, cx, cy, centerEnd = true) => {
        return this.roundedRect(size, size, radius, cx, cy, centerEnd);
      });
      __publicField(this, "square", (size, cx, cy, centerEnd = true) => {
        return this.rect(size, size, cx, cy, centerEnd);
      });
      __publicField(this, "star", (outerSize, innerSize, points, cx, cy, centerEnd = true) => {
        const innerRadius = innerSize / 2;
        const outerRadius = outerSize / 2;
        const increment = 360 / (points * 2);
        const vertexIndices = Array.from({length: points * 2});
        const verts = vertexIndices.map((p, i) => {
          let radius = i % 2 == 0 ? outerRadius : innerRadius;
          let degrees = increment * i;
          const {x, y} = _Path2.clockwisePoint(cx, cy, radius, degrees);
          return [x, y];
        });
        this.polygon(verts);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "triangle", (size, cx, cy, centerEnd = true) => {
        const sq3 = Math.sqrt(3);
        const a = [cx, cy - sq3 / 3 * size];
        const b = [cx - size / 2, cy + sq3 / 6 * size];
        const c = [cx + size / 2, cy + sq3 / 6 * size];
        this.polygon([a, b, c]);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "sector", (cx, cy, size, startAngle, endAngle, centerEnd = true) => {
        const radius = size / 2;
        const start = _Path2.clockwisePoint(cx, cy, radius, endAngle);
        const end = _Path2.clockwisePoint(cx, cy, radius, startAngle);
        const arcSweep = endAngle - startAngle <= 180 ? 0 : 1;
        this.M(start.x, start.y).A(radius, radius, 0, arcSweep, 0, end.x, end.y).L(cx, cy).L(start.x, start.y);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "segment", (cx, cy, size, startAngle, endAngle, centerEnd = true) => {
        const radius = size / 2;
        const start = _Path2.clockwisePoint(cx, cy, radius, endAngle);
        const end = _Path2.clockwisePoint(cx, cy, radius, startAngle);
        const arcSweep = endAngle - startAngle <= 180 ? 0 : 1;
        this.M(start.x, start.y).A(radius, radius, 0, arcSweep, 0, end.x, end.y);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "radialLines", (outerSize, innerSize, points, cx, cy, centerEnd = true) => {
        const inner = _Path2.radialPoints(innerSize / 2, cx, cy, points);
        const outer = _Path2.radialPoints(outerSize / 2, cx, cy, points);
        inner.forEach((coords, index) => {
          this.M(coords[0], coords[1]).L(outer[index][0], outer[index][1]);
        });
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "lens", (width, height, cx, cy, centerEnd = true) => {
        this.M(cx - width / 2, cy).Q(cx, cy - height, cx + width / 2, cy).Q(cx, cy + height, cx - width / 2, cy);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "omino", (size, shape, sx, sy, lined = false) => {
        const arrangement = _Path2.positionByArray(size, shape, sx, sy);
        arrangement.forEach((r, _, arr) => {
          const {cx, cy, ri, ci, size: size2} = r;
          const halfSize = size2 / 2;
          const hasLeftSib = arr.find((a) => a.ri === ri && a.ci === ci - 1);
          const hasRightSib = arr.find((a) => a.ri === ri && a.ci === ci + 1);
          const hasUpSib = arr.find((a) => a.ri === ri - 1 && a.ci === ci);
          const hasDownSib = arr.find((a) => a.ri === ri + 1 && a.ci === ci);
          const left = cx - halfSize;
          const right = cx + halfSize;
          const top = cy - halfSize;
          const bottom = cy + halfSize;
          if (!hasLeftSib || lined) {
            this.M(left, top);
            this.v(size2);
          }
          if (!hasRightSib) {
            this.M(right, top);
            this.v(size2);
          }
          if (!hasUpSib || lined) {
            this.M(left, top);
            this.h(size2);
          }
          if (!hasDownSib) {
            this.M(left, bottom);
            this.h(size2);
          }
        });
        return this;
      });
      __publicField(this, "isocube", (size, cx, cy, centerEnd = true) => {
        this.regPolygon(size, 6, cx, cy, centerEnd);
        const inner = _Path2.radialPoints(0 / 2, cx, cy, 6);
        const outer = _Path2.radialPoints(size / 2, cx, cy, 6);
        const top = [1, 3, 5];
        top.forEach((index) => {
          this.M(Number(inner[index][0]), Number(inner[index][1])).L(Number(outer[index][0]), Number(outer[index][1]));
        });
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "cross", (width, height, cx, cy, centerEnd = true) => {
        const l = cx - width / 2;
        const r = l + width;
        const t = cy - height / 2;
        const b = t + height;
        this.M(l, cy).L(r, cy).M(cx, b).L(cx, t);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "symH", (width, height, cx, cy, centerEnd = true) => {
        const l = cx - width / 2;
        const r = l + width;
        const t = cy - height / 2;
        const b = t + height;
        this.M(l, t).L(l, b).M(l, cy).L(r, cy).M(r, t).L(r, b);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "symI", (width, height, cx, cy, centerEnd = true) => {
        const l = cx - width / 2;
        const r = l + width;
        const t = cy - height / 2;
        const b = t + height;
        this.M(l, t).L(r, t).M(cx, t).L(cx, b).M(l, b).L(r, b);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "symV", (width, height, cx, cy, centerEnd = true) => {
        const l = cx - width / 2;
        const r = l + width;
        const t = cy - height / 2;
        const b = t + height;
        this.M(l, t).L(cx, b).L(r, t);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      __publicField(this, "symX", (width, height, cx, cy, centerEnd = true) => {
        const l = cx - width / 2;
        const r = l + width;
        const t = cy - height / 2;
        const b = t + height;
        this.M(l, t).L(r, b).M(l, b).L(r, t);
        if (centerEnd) {
          this.M(cx, cy);
        }
        return this;
      });
      this.pathData = [];
      this.segments = [];
      this.pen = {x: 0, y: 0};
      this.subpathStart = {x: 0, y: 0};
      this.lastCubicControl = null;
      this.lastQuadControl = null;
      this.lengthIndexCache = null;
      return this;
    }
    get currentPoint() {
      return {...this.pen};
    }
    get startPoint() {
      return {...this.subpathStart};
    }
  };
  __publicField(_Path, "angleInRadians", angleInRadians);
  __publicField(_Path, "polarToCartesian", polarToCartesian);
  __publicField(_Path, "clockwisePoint", clockwisePoint);
  __publicField(_Path, "radialPoints", radialPoints);
  __publicField(_Path, "positionByArray", positionByArray);
  __publicField(_Path, "macro", (name, fn) => {
    _Path.prototype[name] = fn;
    return fn;
  });
  var Path = _Path;

  // src/basic/index.js
  var parseArgs = (args) => {
    return args.map((ar) => {
      if (ar instanceof Array) {
        return `[${parseArgs(ar)}]`;
      }
      return ar;
    }).join(", ");
  };
  var makeBasicShapes = (target) => {
    Object.keys(docs_default).forEach((k) => {
      const shape = docs_default[k];
      const demo = shape.demo;
      const span = document.createElement("span");
      const s = svg(demo.w, demo.h);
      demo.args.forEach((a) => {
        const p = new Path();
        s.appendChild(p[shape.method].apply(p, [...a]).toElement());
      });
      const title = document.createElement("h3");
      title.className = "ui-header";
      title.innerHTML = `<span class="func">.${shape.method}</span>(<i class="args">${shape.args}</i>)`;
      const description = document.createElement("p");
      description.innerText = shape.description;
      const source = document.createElement("pre");
      source.className = "language-js";
      const code = document.createElement("code");
      const builders = [];
      demo.args.forEach((a, i, arr) => {
        const innerArgs = parseArgs(a);
        const n = arr.length > 1 ? `${shape.method}_${i}` : shape.method;
        builders.push(`const ${n} = new Path().${shape.method}(${innerArgs});`);
        builders.push(`svg.appendChild(${n}.toElement());`);
      });
      code.innerHTML = builders.join("\n");
      span.appendChild(title);
      span.appendChild(description);
      span.appendChild(s);
      span.appendChild(source);
      source.appendChild(code);
      target.appendChild(span);
    });
  };
  var basic_default = makeBasicShapes;

  // src/macros/customMacro.js
  Path.macro("squareTest", function(size, x, y) {
    if (x && y) {
      this.M(x, y);
    }
    this.right(size).down(size).left(size).up(size);
    return this;
  });
  Path.macro("circleTest", function(radius, x, y) {
    if (x && y) {
      this.M(x, y);
    }
    this.m(-radius, 0).a(radius, radius, 0, 1, 0, -(radius * 2), 0).a(radius, radius, 0, 1, 0, radius * 2, 0);
    return this;
  });
  Path.macro("triangleTest", function(w, h, x, y) {
    this.M(x, y).l(-w / 2, h).right(w).L(x, y);
    return this;
  });
  var customMacros = () => {
    const p = new Path();
    p.squareTest(30, 25, 25).squareTest(50, 60, 15).circleTest(15, 160, 40).circleTest(25, 225, 40).triangleTest(25, 25, 220, 30).triangleTest(65, 50, 265, 15);
    return p.toElement({stroke: "#222"});
  };
  var customMacro_default = customMacros;

  // src/complex/donut.js
  var donut = ({size, width, cx, cy, data}) => {
    const percentToDegree = (p) => p / 100 * 360;
    const segments = [];
    let total = 0;
    data.forEach((d, i) => {
      const startAngle = percentToDegree(total);
      const endAngle = percentToDegree(total + d.percent);
      const p = new Path();
      p.segment(cx, cy, size - width, startAngle, endAngle);
      segments.push(p.toElement({
        "stroke-width": width,
        stroke: d.color,
        fill: "none"
      }));
      total = total + d.percent;
    });
    return segments;
  };
  var donut_default = donut;

  // src/complex/pie.js
  var pie = ({size, cx, cy, data}) => {
    const percentToDegree = (p) => p / 100 * 360;
    const sectors = [];
    let total = 0;
    data.forEach((d, i) => {
      const startAngle = percentToDegree(total);
      const endAngle = percentToDegree(total + d.percent);
      const p = new Path();
      p.sector(cx, cy, size, startAngle, endAngle);
      sectors.push(p.toElement({fill: d.color}));
      total = total + d.percent;
    });
    return sectors;
  };
  var pie_default = pie;

  // src/complex/grid.js
  var grid = ({x, y, width, height, cols, rows, close = true}) => {
    const lines = new Path().M(x, y);
    const extra = close ? 1 : 0;
    const colWidth = width / cols;
    const rowHeight = height / rows;
    Array.from({length: cols + extra}).map((_, index) => lines.M(x + index * colWidth, y).down(height));
    Array.from({length: rows + extra}).map((_, index) => lines.M(x, y + index * rowHeight, y).right(width));
    return lines.toElement({stroke: "#ddd"});
  };
  var grid_default = grid;

  // src/complex/sparkline.js
  var sparkline = ({width, height, data}) => {
    const line = new Path();
    const zero = height / 2;
    const pointDistance = parseInt(width / data.length);
    const points = data.map((d, index) => {
      if (index !== 0) {
        const prev = data[index - 1];
        return [pointDistance, prev - d];
      } else {
        return [pointDistance, d];
      }
    });
    points.unshift([0, zero + data.reduce((a, b) => a + b) / 2 - 10]);
    return line.polyline(points, true).toElement({stroke: "red", fill: "none"});
  };
  var sparkline_default = sparkline;

  // src/macros.js
  var pieData = [
    {
      color: "#086972",
      percent: 20,
      nested: [
        {color: "rgba(0,100,25,0.9)", percent: 10},
        {color: "rgba(0,100,25,0.8)", percent: 10}
      ]
    },
    {
      color: "#01a9b4",
      percent: 30,
      nested: [
        {color: "rgba(0,100,25,0.7)", percent: 10},
        {color: "rgba(0,100,25,0.6)", percent: 10},
        {color: "rgba(0,100,25,0.5)", percent: 10}
      ]
    },
    {
      color: "#87dfd6",
      percent: 50,
      nested: [
        {color: "rgba(0,100,25,0.4)", percent: 25},
        {color: "rgba(0,100,25,0.3)", percent: 25}
      ]
    }
  ];
  basic_default(document.getElementById("basic-shapes"));
  var d4 = customMacro_default();
  var s4 = svg(760, 80);
  s4.appendChild(d4);
  document.getElementById("custom-macros").appendChild(s4);
  var piePaths = pie_default({
    size: 150,
    cx: 80,
    cy: 80,
    data: pieData
  });
  var s5 = svg(250, 160);
  piePaths.forEach((pp) => s5.appendChild(pp));
  document.getElementById("pie").appendChild(s5);
  var donutPaths = donut_default({
    width: 25,
    size: 150,
    cx: 80,
    cy: 80,
    data: pieData
  });
  var s6 = svg(250, 160);
  donutPaths.forEach((dp) => s6.appendChild(dp));
  document.getElementById("donut").appendChild(s6);
  var donutPaths2 = donut_default({
    width: 20,
    size: 175,
    cx: 90,
    cy: 90,
    data: pieData.map((pd) => pd.nested).flat()
  });
  var piePaths2 = pie_default({
    size: 130,
    cx: 90,
    cy: 90,
    data: pieData
  });
  var s7 = svg(180, 180);
  donutPaths2.forEach((dp) => s7.appendChild(dp));
  piePaths2.forEach((pp) => s7.appendChild(pp));
  document.getElementById("combined").appendChild(s7);
  var gridLines = grid_default({
    x: 0,
    y: 0,
    width: 300,
    height: 150,
    rows: 10,
    cols: 20
  });
  var s8 = svg(301, 151);
  s8.appendChild(gridLines);
  document.getElementById("grid").appendChild(s8);
  var gridLines2 = grid_default({
    x: 0,
    y: 0,
    width: 300,
    height: 150,
    rows: 10,
    cols: 20
  });
  var spark = sparkline_default({
    width: 300,
    height: 150,
    data: [-10, -45, 10, 0, 35, 10, -9, 25, 15, 75]
  });
  var s9 = svg(301, 151);
  s9.appendChild(gridLines2);
  s9.appendChild(spark);
  document.getElementById("spark").appendChild(s9);
})();
