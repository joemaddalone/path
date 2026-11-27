(() => {
  // src/api.js
  var pathCommands = {
    primitives: [
      {cmd: "A", args: "rx, ry, rotation, arc, sweep, ex, ey", description: "Absolute elliptical arc"},
      {cmd: "a", args: "rx, ry, rotation, arc, sweep, ex, ey", description: "Relative elliptical arc"},
      {cmd: "C", args: "cx1, cy1, cx2, cy2, ex, ey", description: "Absolute cubic B\xE9zier curve"},
      {cmd: "c", args: "cx1, cy1, cx2, cy2, ex, ey", description: "Relative cubic B\xE9zier curve"},
      {cmd: "H", args: "x", description: "Absolute horizontal line"},
      {cmd: "h", args: "x", description: "Relative horizontal line"},
      {cmd: "L", args: "x, y", description: "Absolute line"},
      {cmd: "l", args: "x, y", description: "Relative line"},
      {cmd: "M", args: "x, y", description: "Absolute move"},
      {cmd: "m", args: "x, y", description: "Relative move"},
      {cmd: "Q", args: "cx, cy, ex, ey", description: "Absolute quadratic B\xE9zier curve"},
      {cmd: "q", args: "cx, cy, ex, ey", description: "Relative quadratic B\xE9zier curve"},
      {cmd: "S", args: "cx, cy, ex, ey", description: "Absolute smooth cubic B\xE9zier curve"},
      {cmd: "s", args: "cx, cy, ex, ey", description: "Relative smooth cubic B\xE9zier curve"},
      {cmd: "T", args: "ex, ey", description: "Absolute smooth quadratic B\xE9zier curve"},
      {cmd: "t", args: "ex, ey", description: "Relative smooth quadratic B\xE9zier curve"},
      {cmd: "V", args: "y", description: "Absolute vertical line"},
      {cmd: "v", args: "y", description: "Relative vertical line"},
      {cmd: "Z", args: "", description: "Close path (absolute)"},
      {cmd: "z", args: "", description: "Close path (relative)"}
    ],
    friendly: [
      {
        cmd: "arc",
        args: "rx, ry, rotation, arc, sweep, ex, ey, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to a."
      },
      {
        cmd: "cCurve",
        args: "cx1, cy1, cx2, cy2, ex, ey, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to c."
      },
      {
        cmd: "horizontalTo",
        args: "x, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to h."
      },
      {
        cmd: "verticalTo",
        args: "y, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to v."
      },
      {
        cmd: "lineTo",
        args: "x, y, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to l."
      },
      {
        cmd: "moveTo",
        args: "x, y, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to m."
      },
      {
        cmd: "qCurve",
        args: "cx, cy, ex, ey, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to q."
      },
      {
        cmd: "sCurveTo",
        args: "cx, cy, ex, ey, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to s."
      },
      {
        cmd: "tCurveTo",
        args: "ex, ey, relative = false",
        description: "relative is optional, its default is false. Setting relative to true is equivalent to t."
      }
    ],
    helpers: [
      {
        cmd: "down",
        args: "px",
        description: "Draw line from current position down by px."
      },
      {
        cmd: "up",
        args: "px",
        description: "Draw line from current position up by px."
      },
      {
        cmd: "right",
        args: "px",
        description: "Draw line from current position right by px."
      },
      {
        cmd: "left",
        args: "px",
        description: "Draw line from current position left by px."
      },
      {
        cmd: "close",
        args: "",
        description: 'Produces a "Z" command which draws a straight line back to the start of the current subpath.'
      }
    ],
    metrics: [
      {
        cmd: "currentPoint",
        signature: "path.currentPoint // => { x, y }",
        description: "Getter returning the current pen coordinates. Updated after every command and reset to startPoint by close(). Defaults to { x: 0, y: 0 }."
      },
      {
        cmd: "startPoint",
        signature: "path.startPoint // => { x, y }",
        description: "Getter returning the anchor coordinates of the active subpath, established by the most recent move command."
      },
      {
        cmd: "getBBox",
        signature: ".getBBox() // => { minX, minY, maxX, maxY, width, height }",
        description: "Calculates the tight mathematical bounding box of all drawn geometry using true curve and arc extrema rather than control points."
      },
      {
        cmd: "getTotalLength",
        signature: ".getTotalLength() // => number",
        description: "Calculates the total arc length in user units across all drawn segments, excluding invisible jumps between disjoint subpaths."
      },
      {
        cmd: "getPointAtLength",
        signature: ".getPointAtLength(distance) // => { x, y }",
        description: "Returns the coordinates at distance along the path. Distances below 0 clamp to the start and distances beyond total length clamp to the end."
      },
      {
        cmd: "getTangentAt",
        signature: ".getTangentAt(distance) // => { angle, x, y }",
        description: "Returns the trajectory direction at distance along the path: angle in degrees (-180 to 180, 0 along +X) and normalized direction vector (x, y)."
      }
    ],
    composition: [
      {
        cmd: "clone",
        signature: ".clone() // => Path",
        description: "Returns an independent deep copy of the path, including commands, segments, and pen state."
      },
      {
        cmd: "concat",
        signature: ".concat(...paths) // => Path",
        description: "Appends the commands and subpaths of one or more Path instances to this path. Mutates and returns this instance; ignores empty paths and safely handles self-concatenation."
      },
      {
        cmd: "add",
        signature: ".add(...paths) // => Path",
        description: "Alias for concat(...paths)."
      },
      {
        cmd: "reverse",
        signature: ".reverse() // => Path",
        description: "Reverses traversal direction and winding order of every subpath in place, swapping curve control points and inverting arc sweep flags while preserving bounding box and length."
      },
      {
        cmd: "toAbsolute",
        signature: ".toAbsolute() // => Path",
        description: "Rewrites every command in place with absolute Cartesian coordinates while preserving command kinds (h -> H, s -> S, etc.)."
      },
      {
        cmd: "toRelative",
        signature: ".toRelative() // => Path",
        description: "Rewrites every command after the initial anchor in place as relative offsets while keeping the geometry unchanged."
      }
    ],
    transforms: [
      {
        cmd: "translate",
        signature: ".translate(dx, dy) // => Path",
        description: "Shifts every coordinate, control point, and the pen by (dx, dy) in place."
      },
      {
        cmd: "scale",
        signature: ".scale(sx, sy = sx, originX = 0, originY = 0) // => Path",
        description: "Scales every coordinate around (originX, originY) in place. Omitting sy scales uniformly. Negative scale factors reflect geometry and invert elliptical arc sweep flags."
      },
      {
        cmd: "rotate",
        signature: ".rotate(degrees, originX = 0, originY = 0) // => Path",
        description: "Rotates every coordinate clockwise in screen space by degrees around (originX, originY) in place. Elliptical arc rotation angles advance accordingly."
      },
      {
        cmd: "transform",
        signature: ".transform(a, b = 0, c = 0, d = 1, e = 0, f = 0)\n.transform([a, b, c, d, e, f]) // => Path",
        description: "Applies an arbitrary 2D affine transformation matrix (spread arguments or six-tuple) matching CSS matrix() and Canvas setTransform() conventions."
      }
    ],
    output: [
      {
        cmd: "toArray",
        signature: ".toArray() // => string[]",
        description: "Returns an array of SVG path command strings."
      },
      {
        cmd: "toString",
        signature: ".toString() // => string",
        description: 'Joins all commands into an SVG "d" attribute string.'
      },
      {
        cmd: "toCommands",
        signature: ".toCommands() // => Array<(string | number)[]>",
        description: 'Returns structured command tuples where the first item is the command letter and subsequent items are numeric parameters (e.g. [["M", 10, 10], ["L", 20, 20]]).'
      },
      {
        cmd: "toAnnotatedCommands",
        signature: ".toAnnotatedCommands() // => Array<{ fn: string, args?: Record<string, number> }>",
        description: 'Returns commands with named parameters for inspection or debugging (e.g. [{ fn: "M", args: { x: 10, y: 10 } }]).'
      },
      {
        cmd: "toElement",
        signature: ".toElement(attributes = {}, options?) // => SVGPathElement",
        description: "Creates an SVG <path> element with attributes applied. Throws a descriptive error if document is undefined; pass { document } in options for SSR, JSDOM, or custom DOM shims."
      },
      {
        cmd: "toCanvas",
        signature: ".toCanvas(ctx, options = { beginPath: true }) // => Path",
        description: "Replays all path segments onto a CanvasRenderingContext2D or compatible sink. Converts SVG elliptical arcs to canvas center parameters via ctx.ellipse() (with ctx.arc() fallback). Pass { beginPath: false } to append to an active subpath."
      },
      {
        cmd: "toPath2D",
        signature: ".toPath2D(Path2DConstructor?) // => Path2D",
        description: "Compiles the path into a native Path2D instance. Uses the global Path2D when available, or accepts a custom constructor in non-browser environments."
      },
      {
        cmd: "toDescriptor",
        signature: ".toDescriptor(attributes = {}) // => { d, attributes, bbox, length, segments }",
        description: "Returns a plain, JSON-serializable object containing the SVG d string, attributes, bounding box, total length, and detached segment records for React Native, Three.js, Flutter, or wire protocols."
      }
    ],
    utilities: [
      {
        title: "Path.macro",
        signature: "Path.macro(name, fn) // => Function",
        description: "Registers a custom method on Path.prototype for reusable path sequences."
      },
      {
        title: "Path.angleInRadians",
        signature: "Path.angleInRadians(angle) // => number",
        description: "Converts an angle in degrees to radians."
      },
      {
        title: "Path.polarToCartesian",
        signature: "Path.polarToCartesian(cx, cy, radius, angle) // => { x, y }",
        description: "Converts polar coordinates (radius, angle in degrees) around (cx, cy) to Cartesian { x, y }."
      },
      {
        title: "Path.clockwisePoint",
        signature: "Path.clockwisePoint(cx, cy, radius, angle) // => { x, y }",
        description: "Calculates { x, y } clockwise from top-center (12 o'clock) at the given angle in degrees and radius."
      },
      {
        title: "Path.radialPoints",
        signature: "Path.radialPoints(radius, cx, cy, numOfPoints, offsetAngle = 0, vertexSkip = 1) // => Array<[number, number]>",
        description: "Generates an array of [x, y] points distributed radially around (cx, cy)."
      },
      {
        title: "Path.positionByArray",
        signature: "Path.positionByArray(size, shape, sx, sy) // => Array<{ size, cx, cy, ri, ci, value }>",
        description: "Computes cell center positions from a 2D array layout, used internally by omino()."
      }
    ],
    shapes: [
      {
        cmd: "circle",
        args: "size, cx, cy, centerEnd = true",
        description: "Draws a circle of diameter size centered at (cx, cy). Moves the pen back to center when centerEnd is true."
      },
      {
        cmd: "cross",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws a horizontal and vertical cross intersecting at (cx, cy)."
      },
      {
        cmd: "ellipse",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws an ellipse centered at (cx, cy) with the specified width and height."
      },
      {
        cmd: "isocube",
        args: "size, cx, cy, centerEnd = true",
        description: "Draws an isometric cube centered at (cx, cy)."
      },
      {
        cmd: "kite",
        args: "width, height, dh, cx, cy, centerEnd = true",
        description: "Draws a kite shape centered at (cx, cy) with vertical shoulder offset dh (defaults to height * 0.33)."
      },
      {
        cmd: "lens",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws a pointed lens shape using quadratic curves centered at (cx, cy)."
      },
      {
        cmd: "omino",
        args: "size, shape, sx, sy, lined = false",
        description: "Draws a polyomino grid based on positive values in a 2D shape array starting at (sx, sy)."
      },
      {
        cmd: "polygon",
        args: "points",
        description: "Connects an array of [x, y] coordinates with straight lines and closes the shape back to the first point."
      },
      {
        cmd: "polygram",
        args: "size, points, cx, cy, vertexSkip = 2, centerEnd = true",
        description: "Draws a star-like polygram centered at (cx, cy) by connecting vertices with the given vertexSkip. A vertexSkip of 1 produces a regular polygon."
      },
      {
        cmd: "polyline",
        args: "points, relative = false",
        description: "Connects an array of [x, y] coordinates with open line segments. Coordinates may be absolute or relative."
      },
      {
        cmd: "radialLines",
        args: "outerSize, innerSize, points, cx, cy, centerEnd = true",
        description: "Draws lines radiating between innerSize and outerSize circles centered at (cx, cy)."
      },
      {
        cmd: "rect",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws a rectangle centered at (cx, cy)."
      },
      {
        cmd: "regPolygon",
        args: "size, sides, cx, cy, centerEnd = true",
        description: "Draws a regular polygon with the given number of sides inscribed in diameter size at (cx, cy)."
      },
      {
        cmd: "roundedRect",
        args: "width, height, radius, cx, cy, centerEnd = true",
        description: "Draws a rectangle with rounded corners of the given radius centered at (cx, cy)."
      },
      {
        cmd: "roundedSquare",
        args: "size, radius, cx, cy, centerEnd = true",
        description: "Draws a square with rounded corners of the given radius centered at (cx, cy)."
      },
      {
        cmd: "sector",
        args: "cx, cy, size, startAngle, endAngle, centerEnd = true",
        description: "Draws a closed pie sector from startAngle to endAngle (in degrees) centered at (cx, cy)."
      },
      {
        cmd: "segment",
        args: "cx, cy, size, startAngle, endAngle, centerEnd = true",
        description: "Draws an open arc segment from startAngle to endAngle (in degrees) centered at (cx, cy)."
      },
      {
        cmd: "square",
        args: "size, cx, cy, centerEnd = true",
        description: "Draws a square centered at (cx, cy)."
      },
      {
        cmd: "star",
        args: "outerSize, innerSize, points, cx, cy, centerEnd = true",
        description: "Draws a star alternating between outerSize and innerSize diameters centered at (cx, cy)."
      },
      {
        cmd: "symH",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws an H-shaped symmetry guide centered at (cx, cy)."
      },
      {
        cmd: "symI",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws an I-shaped symmetry guide centered at (cx, cy)."
      },
      {
        cmd: "symV",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws a V-shaped symmetry guide centered at (cx, cy)."
      },
      {
        cmd: "symX",
        args: "width, height, cx, cy, centerEnd = true",
        description: "Draws an X-shaped symmetry guide centered at (cx, cy)."
      },
      {
        cmd: "triangle",
        args: "size, cx, cy, centerEnd = true",
        description: "Draws an equilateral triangle centered at (cx, cy)."
      }
    ]
  };
  var renderSection = (selector, items) => {
    const container = document.querySelector(selector);
    if (!container)
      return;
    items.forEach((item) => {
      const ex = document.createElement("div");
      ex.className = "example";
      const heading = item.title || `Path.${item.cmd}`;
      const code = item.signature || `.${item.cmd}(${item.args || ""})`;
      ex.innerHTML = `<h4>${heading}</h4><p>${item.description}</p><pre><code class="language-js">${code}</code></pre><hr />`;
      container.appendChild(ex);
    });
  };
  renderSection(".primitive", pathCommands.primitives);
  renderSection(".friendly", pathCommands.friendly);
  renderSection(".helpers", pathCommands.helpers);
  renderSection(".metrics", pathCommands.metrics);
  renderSection(".composition", pathCommands.composition);
  renderSection(".transforms", pathCommands.transforms);
  renderSection(".output", pathCommands.output);
  renderSection(".utilities", pathCommands.utilities);
  renderSection(".shapes", pathCommands.shapes);
})();
