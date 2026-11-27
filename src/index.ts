import docs from "./docs";
import * as mathUtils from "./utils/math";
import {
  buildLengthIndex,
  cloneSegments,
  computeBoundingBox,
  createRotationMatrix,
  createScaleMatrix,
  createTranslationMatrix,
  normalizePoint,
  pointAtLength,
  renderSegmentsToCanvas,
  reverseSegments,
  segmentsToAbsoluteCommands,
  segmentsToRelativeCommands,
  tangentAtLength,
  transformSegments,
  type BoundingBox,
  type CanvasPathSink,
  type DocumentLike,
  type LengthIndex,
  type Matrix,
  type PathDescriptor,
  type PathSegment,
  type Point,
  type SegmentType,
  type Subpath,
  type Tangent,
  type ToCanvasOptions,
  type ToElementOptions,
} from "./utils/geometry";

/**
 * Path Class - A comprehensive SVG path builder
 *
 * This class provides a fluent interface for building SVG path data strings.
 * It supports all standard SVG path commands (move, line, curve, arc) as well as
 * convenient shape methods (circle, rectangle, polygon, etc.).
 *
 * The class maintains internal state for path data, allowing
 * for method chaining and easy manipulation of SVG paths.
 *
 * @example
 * const path = new Path()
 *   .M(10, 10)           // Move to absolute position
 *   .l(50, 0)            // Draw line relative to current position
 *   .l(0, 50)            // Draw line relative to current position
 *   .close()             // Close the path
 */
export default class Path {
  /** Array to store SVG path command strings */
  private pathData: string[];

  /** Parsed geometry mirroring every command, used for pen tracking and metrics */
  private segments: PathSegment[];

  /** Instantaneous pen position */
  private pen: Point;

  /** Anchor of the current subpath, established by the most recent move */
  private subpathStart: Point;

  /** Last cubic control point, reflected by smooth cubic commands */
  private lastCubicControl: Point | null;

  /** Last quadratic control point, reflected by smooth quadratic commands */
  private lastQuadControl: Point | null;

  /** Cached arc-length index, keyed by the number of recorded segments */
  private lengthIndexCache: { version: number; index: LengthIndex } | null;

  /**
   * Constructor - Initializes a new Path instance
   *
   * Creates an empty path with no commands or attributes.
   * Returns the instance for method chaining.
   *
   * @returns {Path} The initialized Path instance
   */
  constructor() {
    this.pathData = [];
    this.segments = [];
    this.pen = { x: 0, y: 0 };
    this.subpathStart = { x: 0, y: 0 };
    this.lastCubicControl = null;
    this.lastQuadControl = null;
    this.lengthIndexCache = null;
    return this;
  }

  // ============================================================================
  // INTERNAL STATE HELPERS
  // ============================================================================

  /** Resolve command coordinates against the current pen position */
  private resolvePoint = (
    x: number,
    y: number,
    relative: boolean
  ): Point =>
    normalizePoint(
      relative ? { x: this.pen.x + x, y: this.pen.y + y } : { x, y }
    );

  /** Reflect the previous control point for smooth (S/s, T/t) commands */
  private reflectControl = (control: Point | null): Point =>
    control
      ? { x: 2 * this.pen.x - control.x, y: 2 * this.pen.y - control.y }
      : { ...this.pen };

  /** Forget control points after a command that breaks curve continuity */
  private resetControls = (): void => {
    this.lastCubicControl = null;
    this.lastQuadControl = null;
  };

  // ============================================================================
  // STATIC UTILITY METHODS
  // ============================================================================

  /** Convert angle from degrees to radians */
  static angleInRadians = mathUtils.angleInRadians;

  /** Convert polar coordinates (radius, angle) to Cartesian coordinates (x, y) */
  static polarToCartesian = mathUtils.polarToCartesian;

  /** Calculate point position clockwise from center at given angle and radius */
  static clockwisePoint = mathUtils.clockwisePoint;

  /** Generate array of points in a circle at given radius and center */
  static radialPoints = mathUtils.radialPoints;

  /** Position elements in a grid based on array configuration */
  static positionByArray = mathUtils.positionByArray;

  /**
   * Macro system - Dynamically add methods to Path prototype
   *
   * This allows for runtime extension of the Path class with custom methods.
   * Useful for adding domain-specific path building functionality.
   *
   * @param {string} name - The name of the method to add
   * @param {Function} fn - The function to add as a method
   * @returns {Function} The added function
   *
   * @example
   * Path.macro('zigzag', function(width, height) {
   *   return this.M(0, 0).l(width/2, height).l(width/2, -height);
   * });
   */
  static macro = (name: string, fn: (...args: any[]) => any): Function => {
    (this.prototype as any)[name] = fn;
    return fn;
  };

  // ============================================================================
  // SVG PATH COMMANDS - SHORTCUT METHODS
  // ============================================================================

  /** Move to position (x, y) - relative coordinates */
  m = (x: number, y: number): Path => this.moveTo(x, y, true);

  /** Move to position (x, y) - absolute coordinates */
  M = (x: number, y: number): Path => this.moveTo(x, y);

  /** Draw line to position (x, y) - relative coordinates */
  l = (x: number, y: number): Path => this.lineTo(x, y, true);

  /** Draw line to position (x, y) - absolute coordinates */
  L = (x: number, y: number): Path => this.lineTo(x, y);

  /** Draw horizontal line to x - absolute coordinates */
  H = (x: number): Path => this.horizontalTo(x);

  /** Draw horizontal line to x - relative coordinates */
  h = (x: number): Path => this.horizontalTo(x, true);

  /** Draw vertical line to y - absolute coordinates */
  V = (y: number): Path => this.verticalTo(y);

  /** Draw vertical line to y - relative coordinates */
  v = (y: number): Path => this.verticalTo(y, true);

  /** Draw quadratic curve - absolute coordinates */
  Q = (cx: number, cy: number, ex: number, ey: number): Path =>
    this.qCurve(cx, cy, ex, ey);

  /** Draw quadratic curve - relative coordinates */
  q = (cx: number, cy: number, ex: number, ey: number): Path =>
    this.qCurve(cx, cy, ex, ey, true);

  /** Draw smooth quadratic curve - absolute coordinates */
  T = (ex: number, ey: number): Path => this.tCurveTo(ex, ey);

  /** Draw smooth quadratic curve - relative coordinates */
  t = (ex: number, ey: number): Path => this.tCurveTo(ex, ey, true);

  /** Draw cubic curve - absolute coordinates */
  C = (
    cx1: number,
    cy1: number,
    cx2: number,
    cy2: number,
    ex: number,
    ey: number
  ): Path => this.cCurve(cx1, cy1, cx2, cy2, ex, ey);

  /** Draw cubic curve - relative coordinates */
  c = (
    cx1: number,
    cy1: number,
    cx2: number,
    cy2: number,
    ex: number,
    ey: number
  ): Path => this.cCurve(cx1, cy1, cx2, cy2, ex, ey, true);

  /** Draw smooth cubic curve - absolute coordinates */
  S = (cx: number, cy: number, ex: number, ey: number): Path =>
    this.sCurveTo(cx, cy, ex, ey);

  /** Draw smooth cubic curve - relative coordinates */
  s = (cx: number, cy: number, ex: number, ey: number): Path =>
    this.sCurveTo(cx, cy, ex, ey, true);

  /** Draw arc - absolute coordinates */
  A = (
    rx: number,
    ry: number,
    rotation: number,
    arc: 1 | 0,
    sweep: 1 | 0,
    ex: number,
    ey: number
  ): Path => this.arc(rx, ry, rotation, arc, sweep, ex, ey);

  /** Draw arc - relative coordinates */
  a = (
    rx: number,
    ry: number,
    rotation: number,
    arc: 1 | 0,
    sweep: 1 | 0,
    ex: number,
    ey: number
  ): Path => this.arc(rx, ry, rotation, arc, sweep, ex, ey, true);

  /** Close path - absolute coordinates */
  Z = (): Path => this.close();

  /** Close path - relative coordinates */
  z = (): Path => this.close();

  // ============================================================================
  // FRIENDLY PATH COMMAND METHODS
  // ============================================================================

  /**
   * Move SVG cursor to position (x, y)
   *
   * This is the foundation command that sets the starting point for subsequent
   * drawing operations. If relative is true, coordinates are relative to the
   * current cursor position.
   *
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  moveTo = (x: number, y: number, relative = false): Path => {
    const end = this.resolvePoint(x, y, relative);
    this.segments.push({ type: "move", cmd: "M", start: { ...this.pen }, end });
    this.pen = end;
    this.subpathStart = { ...end };
    this.resetControls();
    this.pathData.push(`${relative ? "m" : "M"}${x} ${y}`);
    return this;
  };

  /**
   * Draw a straight line to position (x, y)
   *
   * Creates a line segment from the current cursor position to the specified
   * coordinates. If relative is true, coordinates are relative to current position.
   *
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  lineTo = (x: number, y: number, relative = false): Path => {
    const end = this.resolvePoint(x, y, relative);
    this.segments.push({ type: "line", cmd: "L", start: { ...this.pen }, end });
    this.pen = end;
    this.resetControls();
    this.pathData.push(`${relative ? "l" : "L"}${x} ${y}`);
    return this;
  };

  /**
   * Draw a horizontal line to x coordinate
   *
   * Creates a horizontal line segment from the current cursor position.
   * Only the x coordinate changes; y remains the same.
   *
   * @param {number} x - X coordinate
   * @param {boolean} relative - Whether x is relative to current position (default: false)
   * @returns {Path} The Path instance for chaining
   */
  horizontalTo = (x: number, relative = false): Path => {
    const end = normalizePoint({
      x: relative ? this.pen.x + x : x,
      y: this.pen.y,
    });
    this.segments.push({ type: "line", cmd: "H", start: { ...this.pen }, end });
    this.pen = end;
    this.resetControls();
    this.pathData.push(`${relative ? "h" : "H"}${x}`);
    return this;
  };

  /**
   * Draw a vertical line to y coordinate
   *
   * Creates a vertical line segment from the current cursor position.
   * Only the y coordinate changes; x remains the same.
   *
   * @param {number} x - Y coordinate (parameter name is x for consistency)
   * @param {boolean} relative - Whether y is relative to current position (default: false)
   * @returns {Path} The Path instance for chaining
   */
  verticalTo = (x: number, relative = false): Path => {
    const end = normalizePoint({
      x: this.pen.x,
      y: relative ? this.pen.y + x : x,
    });
    this.segments.push({ type: "line", cmd: "V", start: { ...this.pen }, end });
    this.pen = end;
    this.resetControls();
    this.pathData.push(`${relative ? "v" : "V"}${x}`);
    return this;
  };

  /**
   * Draw a quadratic Bézier curve
   *
   * Creates a quadratic curve using a single control point (cx, cy) to define
   * the curve shape, ending at (ex, ey). The curve will pass through the
   * control point's influence area.
   *
   * @param {number} cx - Control point X coordinate
   * @param {number} cy - Control point Y coordinate
   * @param {number} ex - End point X coordinate
   * @param {number} ey - End point Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  qCurve = (
    cx: number,
    cy: number,
    ex: number,
    ey: number,
    relative = false
  ): Path => {
    const control = this.resolvePoint(cx, cy, relative);
    const end = this.resolvePoint(ex, ey, relative);
    this.segments.push({
      type: "quad",
      cmd: "Q",
      start: { ...this.pen },
      control,
      end,
    });
    this.pen = end;
    this.lastQuadControl = control;
    this.lastCubicControl = null;
    this.pathData.push(`${relative ? "q" : "Q"}${cx} ${cy} ${ex} ${ey}`);
    return this;
  };

  /**
   * Draw a smooth quadratic Bézier curve
   *
   * Creates a quadratic curve that smoothly continues from the previous curve.
   * The control point is automatically calculated based on the previous curve's
   * end point, creating a smooth transition.
   *
   * @param {number} ex - End point X coordinate
   * @param {number} ey - End point Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  tCurveTo = (ex: number, ey: number, relative = false): Path => {
    const control = this.reflectControl(this.lastQuadControl);
    const end = this.resolvePoint(ex, ey, relative);
    this.segments.push({
      type: "quad",
      cmd: "T",
      start: { ...this.pen },
      control,
      end,
    });
    this.pen = end;
    this.lastQuadControl = control;
    this.lastCubicControl = null;
    this.pathData.push(`${relative ? "t" : "T"}${ex} ${ey}`);
    return this;
  };

  /**
   * Draw a cubic Bézier curve
   *
   * Creates a cubic curve using two control points (cx1, cy1) and (cx2, cy2)
   * to define the curve shape, ending at (ex, ey). This provides more control
   * over the curve than quadratic curves.
   *
   * @param {number} cx1 - First control point X coordinate
   * @param {number} cy1 - First control point Y coordinate
   * @param {number} cx2 - Second control point X coordinate
   * @param {number} cy2 - Second control point Y coordinate
   * @param {number} ex - End point X coordinate
   * @param {number} ey - End point Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  cCurve = (
    cx1: number,
    cy1: number,
    cx2: number,
    cy2: number,
    ex: number,
    ey: number,
    relative = false
  ): Path => {
    const control1 = this.resolvePoint(cx1, cy1, relative);
    const control2 = this.resolvePoint(cx2, cy2, relative);
    const end = this.resolvePoint(ex, ey, relative);
    this.segments.push({
      type: "cubic",
      cmd: "C",
      start: { ...this.pen },
      control1,
      control2,
      end,
    });
    this.pen = end;
    this.lastCubicControl = control2;
    this.lastQuadControl = null;
    this.pathData.push(
      `${relative ? "c" : "C"}${cx1} ${cy1} ${cx2} ${cy2} ${ex} ${ey}`
    );
    return this;
  };

  /**
   * Draw a smooth cubic Bézier curve
   *
   * Creates a cubic curve that smoothly continues from the previous curve.
   * The first control point is automatically calculated, while the second
   * control point (cx, cy) is explicitly specified.
   *
   * @param {number} cx - Second control point X coordinate
   * @param {number} cy - Second control point Y coordinate
   * @param {number} ex - End point X coordinate
   * @param {number} ey - End point Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  sCurveTo = (
    cx: number,
    cy: number,
    ex: number,
    ey: number,
    relative = false
  ): Path => {
    const control1 = this.reflectControl(this.lastCubicControl);
    const control2 = this.resolvePoint(cx, cy, relative);
    const end = this.resolvePoint(ex, ey, relative);
    this.segments.push({
      type: "cubic",
      cmd: "S",
      start: { ...this.pen },
      control1,
      control2,
      end,
    });
    this.pen = end;
    this.lastCubicControl = control2;
    this.lastQuadControl = null;
    this.pathData.push(`${relative ? "s" : "S"}${cx} ${cy} ${ex} ${ey}`);
    return this;
  };

  /**
   * Draw an elliptical arc
   *
   * Creates an arc segment of an ellipse. The arc is defined by:
   * - rx, ry: x and y radius of the ellipse
   * - rotation: rotation of the ellipse in degrees
   * - arc: large arc flag (0 = small arc, 1 = large arc)
   * - sweep: sweep flag (0 = counterclockwise, 1 = clockwise)
   * - ex, ey: end point coordinates
   *
   * @param {number} rx - X radius of the ellipse
   * @param {number} ry - Y radius of the ellipse
   * @param {number} rotation - Rotation of the ellipse in degrees
   * @param {1|0} arc - Large arc flag (0 = small, 1 = large)
   * @param {1|0} sweep - Sweep flag (0 = counterclockwise, 1 = clockwise)
   * @param {number} ex - End point X coordinate
   * @param {number} ey - End point Y coordinate
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  arc = (
    rx: number,
    ry: number,
    rotation: number,
    arc: 1 | 0,
    sweep: 1 | 0,
    ex: number,
    ey: number,
    relative = false
  ): Path => {
    const end = this.resolvePoint(ex, ey, relative);
    this.segments.push({
      type: "arc",
      cmd: "A",
      start: { ...this.pen },
      end,
      rx,
      ry,
      rotation,
      arc,
      sweep,
    });
    this.pen = end;
    this.resetControls();
    this.pathData.push(
      `${
        relative ? "a" : "A"
      }${rx} ${ry} ${rotation} ${arc} ${sweep} ${ex} ${ey}`
    );
    return this;
  };

  /**
   * Close the current path
   *
   * Draws a straight line from the current position back to the starting point
   * of the current subpath, effectively closing the shape.
   *
   * @returns {Path} The Path instance for chaining
   */
  close = (): Path => {
    this.segments.push({
      type: "close",
      cmd: "Z",
      start: { ...this.pen },
      end: { ...this.subpathStart },
    });
    this.pen = { ...this.subpathStart };
    this.resetControls();
    this.pathData.push("z");
    return this;
  };

  // ============================================================================
  // CURSOR STATE & GEOMETRY METRICS
  // ============================================================================

  /**
   * The position where the pen currently rests.
   *
   * Updated after every command, and reset to `startPoint` by `close()`.
   * Defaults to `{ x: 0, y: 0 }` on a new instance.
   *
   * @returns {Point} The current pen coordinates
   */
  get currentPoint(): Point {
    return { ...this.pen };
  }

  /**
   * The anchor of the current subpath.
   *
   * Established by the most recent move command and preserved across every
   * drawing command until the next move.
   *
   * @returns {Point} The subpath anchor coordinates
   */
  get startPoint(): Point {
    return { ...this.subpathStart };
  }

  /**
   * Calculate the tight mathematical bounding box of the drawn path.
   *
   * Curves contribute their true extrema and arcs their swept extrema, so the
   * result is not inflated by control points. Requires no DOM.
   *
   * @returns {BoundingBox} minX, minY, maxX, maxY, width and height
   */
  getBBox = (): BoundingBox => computeBoundingBox(this.segments);

  /**
   * Calculate the total arc length of every drawn segment.
   *
   * Invisible jumps between disjoint subpaths are excluded.
   *
   * @returns {number} Total length in user units (>= 0)
   */
  getTotalLength = (): number => this.getLengthIndex().total;

  /**
   * Get the coordinates at a given distance along the path.
   *
   * Distances below zero clamp to the start of the path and distances beyond
   * the total length clamp to its end.
   *
   * @param {number} distance - Distance from the beginning of the path
   * @returns {Point} Coordinates at that distance
   */
  getPointAtLength = (distance: number): Point => {
    const index = this.getLengthIndex();
    if (!index.samplers.length) return { ...this.pen };
    return pointAtLength(index, distance);
  };

  /**
   * Get the trajectory direction at a given distance along the path.
   *
   * Distances are clamped the same way as `getPointAtLength`.
   *
   * @param {number} distance - Distance from the beginning of the path
   * @returns {Tangent} Angle in degrees plus the normalized direction vector
   */
  getTangentAt = (distance: number): Tangent => {
    const index = this.getLengthIndex();
    if (!index.samplers.length) return { angle: 0, x: 1, y: 0 };
    return tangentAtLength(index, distance);
  };

  /** Lazily build and cache the cumulative arc-length table */
  private getLengthIndex = (): LengthIndex => {
    if (
      !this.lengthIndexCache ||
      this.lengthIndexCache.version !== this.segments.length
    ) {
      this.lengthIndexCache = {
        version: this.segments.length,
        index: buildLengthIndex(this.segments),
      };
    }
    return this.lengthIndexCache.index;
  };

  // ============================================================================
  // CLONING, COMPOSITION & MANIPULATION
  // ============================================================================

  /**
   * Create an independent deep copy of this path.
   *
   * Commands, segments and pen state are duplicated, so drawing on either
   * instance never affects the other. This is the immutable counterpart to the
   * mutating `concat`, `reverse`, `toAbsolute` and `toRelative` methods.
   *
   * @returns {Path} A detached copy with identical geometry
   */
  clone = (): Path => {
    const copy = new Path();
    copy.pathData = [...this.pathData];
    copy.segments = cloneSegments(this.segments);
    copy.pen = { ...this.pen };
    copy.subpathStart = { ...this.subpathStart };
    copy.lastCubicControl = this.lastCubicControl
      ? { ...this.lastCubicControl }
      : null;
    copy.lastQuadControl = this.lastQuadControl
      ? { ...this.lastQuadControl }
      : null;
    copy.lengthIndexCache = null;
    return copy;
  };

  /**
   * Append the commands and subpaths of one or more paths to this one.
   *
   * Mutates and returns this instance for chaining. Use `clone().concat(...)`
   * when the receiver must stay untouched. Empty paths contribute nothing, and
   * passing this instance appends a snapshot rather than looping.
   *
   * @param {...Path[]} paths - Paths to append, in order
   * @returns {Path} This instance
   */
  concat = (...paths: Path[]): Path => {
    const selfSnapshot = paths.includes(this)
      ? { commands: [...this.pathData], segments: cloneSegments(this.segments) }
      : null;
    let appended = false;

    for (const path of paths) {
      if (!(path instanceof Path)) continue;
      const isSelf = path === this && selfSnapshot !== null;

      const commands = isSelf ? selfSnapshot!.commands : [...path.pathData];
      if (commands.length === 0) continue;

      const segments = cloneSegments(
        isSelf ? selfSnapshot!.segments : path.segments
      );

      this.pathData.push(...commands);
      this.segments.push(...segments);
      appended = true;
    }

    if (!appended) return this;

    this.lengthIndexCache = null;
    this.rebuildStateFromSegments();
    return this;
  };

  /**
   * Alias for `concat`.
   *
   * @param {...Path[]} paths - Paths to append, in order
   * @returns {Path} This instance
   */
  add = (...paths: Path[]): Path => this.concat(...paths);

  /**
   * Reverse the traversal direction and winding order of every subpath.
   *
   * Endpoints swap, cubic control points trade places and arc sweep flags flip,
   * so the path traces identical geometry backwards. That makes punchouts for
   * compound fill rules, backwards stroke draw-in animations and end-to-end
   * stitching possible.
   *
   * @returns {Path} This instance
   */
  reverse = (): Path => {
    if (this.segments.length === 0) return this;

    this.segments = reverseSegments(this.segments);
    this.pathData = segmentsToAbsoluteCommands(this.segments);
    this.lengthIndexCache = null;
    this.rebuildStateFromSegments();
    return this;
  };

  /**
   * Convert every command to absolute coordinates.
   *
   * Command kinds are preserved (`h` becomes `H`, `s` becomes `S`, and so on)
   * and relative arguments are resolved against the pen position, so geometry is
   * unchanged while output becomes canonical and comparable.
   *
   * @returns {Path} This instance
   */
  toAbsolute = (): Path => {
    this.pathData = segmentsToAbsoluteCommands(this.segments);
    return this;
  };

  /**
   * Convert every command after the initial anchor to relative offsets.
   *
   * The first command stays absolute so the path keeps an origin. Geometry is
   * unchanged, which makes the result suitable for compact serialization.
   *
   * @returns {Path} This instance
   */
  toRelative = (): Path => {
    this.pathData = segmentsToRelativeCommands(this.segments);
    return this;
  };

  // ============================================================================
  // GEOMETRIC TRANSFORMATIONS
  // ============================================================================

  /**
   * Shift every coordinate, control point and the pen by `(dx, dy)`.
   *
   * Baked into the geometry rather than wrapped in an SVG group, so the path
   * stays a single flat `d` string.
   *
   * @param {number} dx - Horizontal displacement
   * @param {number} dy - Vertical displacement
   * @returns {Path} This instance
   */
  translate = (dx: number, dy: number): Path =>
    this.applyTransform(createTranslationMatrix(dx, dy));

  /**
   * Scale every coordinate by `sx` and `sy`, anchored at `(originX, originY)`.
   *
   * Omitting `sy` scales uniformly and omitting the pivot scales around the
   * origin. Negative factors mirror the geometry, and elliptical arcs invert
   * their sweep flag so they keep their curvature.
   *
   * @param {number} sx - Horizontal scale factor
   * @param {number} [sy=sx] - Vertical scale factor
   * @param {number} [originX=0] - Horizontal pivot
   * @param {number} [originY=0] - Vertical pivot
   * @returns {Path} This instance
   */
  scale = (
    sx: number,
    sy: number = sx,
    originX = 0,
    originY = 0
  ): Path => this.applyTransform(createScaleMatrix(sx, sy, originX, originY));

  /**
   * Rotate every coordinate clockwise by `degrees` around a pivot.
   *
   * Positive Y points down in screen space, so `rotate(90)` maps `(100, 0)`
   * onto `(0, 100)`. Arc ellipse angles rotate with the geometry.
   *
   * @param {number} degrees - Angle of rotation in degrees
   * @param {number} [originX=0] - Horizontal pivot
   * @param {number} [originY=0] - Vertical pivot
   * @returns {Path} This instance
   */
  rotate = (degrees: number, originX = 0, originY = 0): Path =>
    this.applyTransform(createRotationMatrix(degrees, originX, originY));

  /**
   * Apply an arbitrary 2D affine matrix, either spread or as a six-tuple.
   *
   * Uses the same `[a, b, c, d, e, f]` convention as CSS `matrix()` and canvas
   * `setTransform()`, so shear, skew and non-uniform projections all work.
   *
   * @param {number|Matrix} a - Matrix `a` component, or the whole six-tuple
   * @param {number} [b=0] - Matrix `b` component
   * @param {number} [c=0] - Matrix `c` component
   * @param {number} [d=1] - Matrix `d` component
   * @param {number} [e=0] - Matrix `e` component
   * @param {number} [f=0] - Matrix `f` component
   * @returns {Path} This instance
   */
  transform = (
    a: number | Matrix,
    b = 0,
    c = 0,
    d = 1,
    e = 0,
    f = 0
  ): Path => {
    const matrix: Matrix =
      typeof a === "number"
        ? [a, b, c, d, e, f]
        : [a[0], a[1], a[2], a[3], a[4], a[5]];
    return this.applyTransform(matrix);
  };

  /** Bake a matrix into the segments, then resync path data and metrics */
  private applyTransform = (matrix: Matrix): Path => {
    if (this.segments.length === 0) return this;

    this.segments = transformSegments(this.segments, matrix);
    this.pathData = segmentsToAbsoluteCommands(this.segments);
    this.lengthIndexCache = null;
    this.rebuildStateFromSegments();
    return this;
  };

  /** Re-derive pen, anchor and reflected control state from the segment stream */
  private rebuildStateFromSegments = (): void => {
    this.pen = { x: 0, y: 0 };
    this.subpathStart = { x: 0, y: 0 };
    this.lastCubicControl = null;
    this.lastQuadControl = null;

    for (const segment of this.segments) {
      switch (segment.type) {
        case "move":
          this.pen = { ...segment.end };
          this.subpathStart = { ...segment.end };
          this.resetControls();
          break;
        case "quad":
          this.pen = { ...segment.end };
          this.lastQuadControl = { ...segment.control };
          this.lastCubicControl = null;
          break;
        case "cubic":
          this.pen = { ...segment.end };
          this.lastCubicControl = { ...segment.control2 };
          this.lastQuadControl = null;
          break;
        case "close":
          this.pen = { ...this.subpathStart };
          this.resetControls();
          break;
        default:
          this.pen = { ...segment.end };
          this.resetControls();
          break;
      }
    }
  };

  // ============================================================================
  // CONVENIENCE DIRECTIONAL METHODS
  // ============================================================================

  /** Move down by specified pixels (positive y direction) */
  down = (px: number): Path => this.v(px);

  /** Move up by specified pixels (negative y direction) */
  up = (px: number): Path => this.v(px * -1);

  /** Move right by specified pixels (positive x direction) */
  right = (px: number): Path => this.h(px);

  /** Move left by specified pixels (negative x direction) */
  left = (px: number): Path => this.h(px * -1);

  // ============================================================================
  // UTILITY AND OUTPUT METHODS
  // ============================================================================

  /**
   * Get the path data as an array of command strings
   *
   * Returns the internal pathData array containing all SVG path commands
   * that have been added to this path instance.
   *
   * @returns {string[]} Array of SVG path command strings
   */
  toArray = (): string[] => this.pathData;

  /**
   * Convert the path to an SVG path data string
   *
   * Joins all path commands into a single string suitable for use
   * as the 'd' attribute of an SVG path element.
   *
   * @returns {string} SVG path data string
   */
  toString = (): string => this.pathData.join("");

  /**
   * Convert path commands to structured array format
   *
   * Parses the path data into an array where each element contains:
   * - First element: the command letter (M, L, Q, etc.)
   * - Subsequent elements: the numeric parameters for that command
   *
   * @returns {Array<(string|number)[]>} Array of command arrays
   *
   * @example
   * // For path "M10 10 L20 20"
   * // Returns: [["M", 10, 10], ["L", 20, 20]]
   */
  toCommands = (): Array<(string | number)[]> => {
    return this.pathData.map((cmd) => {
      const result: (string | number)[] = [cmd.substr(0, 1)];
      const args = cmd.substr(1);
      if (args.length) {
        result.push(...args.split(" ").map(Number));
      }
      return result;
    });
  };

  /**
   * Convert path commands to annotated format with named parameters
   *
   * Uses the docs mapping to convert numeric parameters to named parameters
   * based on the command type. This makes the path data more readable
   * and self-documenting.
   *
   * @returns {Array<{fn: string, args?: Record<string, number>}>} Array of annotated commands
   *
   * @example
   * // For path "M10 10 L20 20"
   * // Returns: [{fn: "M", args: {x: 10, y: 10}}, {fn: "L", args: {x: 20, y: 20}}]
   */
  toAnnotatedCommands = (): Array<{
    fn: string;
    args?: Record<string, number>;
  }> => {
    const commands = this.toCommands();
    const mapped = commands.map((cmd) => {
      const fn = String(cmd.shift());
      const args = docs[fn as keyof typeof docs]?.args;
      if (args.length) {
        return {
          fn,
          args: args.reduce<Record<string, number>>((acc, argName, index) => {
            acc[argName] = cmd[index] as number;
            return acc;
          }, {}),
        };
      } else {
        return { fn };
      }
    });
    return mapped;
  };

  // ============================================================================
  // OUTPUT ADAPTERS
  // ============================================================================

  /**
   * Replay the path onto an HTML5 Canvas 2D context or any compatible sink.
   *
   * The path itself is untouched, so the same instance can keep drawing to SVG,
   * Canvas and `Path2D` targets. Arcs are converted from SVG endpoint
   * parameters to canvas center parameters on the way.
   *
   * @param {CanvasPathSink} ctx - Canvas 2D context, Path2D or compatible sink
   * @param {ToCanvasOptions} [options] - Set `beginPath: false` to draw onto the current subpath
   * @returns {Path} This instance for chaining
   */
  toCanvas = (ctx: CanvasPathSink, options: ToCanvasOptions = {}): Path => {
    renderSegmentsToCanvas(this.segments, ctx, options);
    return this;
  };

  /**
   * Compile the path into a native `Path2D` object.
   *
   * Falls back to the global `Path2D` when one exists; pass a constructor in
   * environments that do not expose it.
   *
   * @param {any} [Path2DConstructor] - Custom Path2D constructor
   * @returns {any} Initialized Path2D instance
   */
  toPath2D = (Path2DConstructor?: any): any => {
    const ctor =
      Path2DConstructor ??
      (typeof Path2D !== "undefined" ? Path2D : undefined);
    if (typeof ctor !== "function") {
      throw new Error(
        "Path.toPath2D() requires a Path2D constructor. Pass one explicitly with toPath2D(Path2D), or use toCanvas() / toString() instead."
      );
    }
    return this.pathData.length === 0 ? new ctor() : new ctor(this.toString());
  };

  /** Resolve the document used for element creation, or explain the gap */
  private resolveDocument = (options: ToElementOptions): DocumentLike => {
    if (options.document) return options.document;
    if (typeof document !== "undefined" && document) return document;
    throw new Error(
      "Path.toElement() requires a DOM document, which is not available in this environment. " +
        "Pass one explicitly with toElement(attributes, { document }) or use toString() / toDescriptor() instead."
    );
  };

  /**
   * Create an SVG path element from the current path.
   *
   * Uses the ambient document when one exists, and accepts an explicit document
   * so server rendering, JSDOM and tests never hit an unguarded `document`
   * reference.
   *
   * @param {Record<string, unknown>} attributes - Additional attributes to apply to the element
   * @param {ToElementOptions} [options] - Custom document implementation
   * @returns {SVGPathElement} SVG path element
   */
  toElement = (
    attributes: Record<string, unknown> = {},
    options: ToElementOptions = {}
  ) => {
    const doc = this.resolveDocument(options);
    const addAttributes = { ...attributes };
    const el = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    Object.keys(addAttributes).forEach((key) => {
      el.setAttribute(key, String(addAttributes[key]));
    });
    el.setAttribute("d", this.toString());
    return el;
  };

  /**
   * Export a plain, JSON-serializable descriptor of the path.
   *
   * React Native, Flutter, Three.js and wire protocols can traverse the
   * segment records directly; no DOM, parsing or library internals needed.
   *
   * @param {Record<string, unknown>} attributes - Attributes to bundle with the geometry
   * @returns {PathDescriptor} Serializable descriptor with `d`, attributes, bbox, length and segments
   */
  toDescriptor = (
    attributes: Record<string, unknown> = {}
  ): PathDescriptor => ({
    d: this.toString(),
    attributes: { ...attributes },
    bbox: this.getBBox(),
    length: this.getTotalLength(),
    segments: cloneSegments(this.segments),
  });

  // ============================================================================
  // BASIC SHAPE METHODS
  // ============================================================================

  /**
   * Create a circle
   *
   * Draws a perfect circle using two arc commands. The circle is centered
   * at (cx, cy) with the specified size as diameter.
   *
   * @param {number} size - Diameter of the circle
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  circle = (size: number, cx: number, cy: number, centerEnd = true): Path =>
    this.ellipse(size, size, cx, cy, centerEnd);

  /**
   * Create an ellipse
   *
   * Draws an ellipse using two arc commands. The ellipse is centered
   * at (cx, cy) with the specified width and height as dimensions.
   *
   * @param {number} width - Width of the ellipse
   * @param {number} height - Height of the ellipse
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  ellipse = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const rx = width / 2;
    const ry = height / 2;

    this.M(cx + rx, cy)
      .A(rx, ry, 0, 0, 1, cx - rx, cy)
      .A(rx, ry, 0, 0, 1, cx + rx, cy)
      .close();
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a kite shape
   *
   * Draws a kite (diamond-like shape) with adjustable height offset.
   * The kite has four points: top, left, bottom, and right.
   *
   * @param {number} width - Width of the kite
   * @param {number} height - Height of the kite
   * @param {number} dh - Height offset for left/right points (defaults to height * 0.33)
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  kite = (
    width: number,
    height: number,
    dh: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    dh = dh || Math.round(height * 0.33);
    const [t, _, b] = Path.radialPoints(height / 2, cx, cy, 4);
    const h = Number(t[1]) + dh;
    const points: [number, number][] = [
      [Number(t[0]), Number(t[1])],
      [cx - width / 2, h],
      [Number(b[0]), Number(b[1])],
      [cx + width / 2, h],
    ];
    this.polyline(points).close();
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a polygon from an array of points
   *
   * Draws a closed polygon by connecting the provided points in sequence.
   * The polygon automatically closes by drawing a line back to the first point.
   *
   * @param {number[][]} points - Array of [x, y] coordinate pairs
   * @returns {Path} The Path instance for chaining
   */
  polygon = (points: number[][]): Path => {
    this.polyline(points).close();
    return this;
  };

  /**
   * Create a polygram (star-like polygon)
   *
   * Draws a polygram by connecting vertices with a specified skip pattern.
   * For example, with vertexSkip=2, it connects every other vertex, creating
   * a star pattern.
   *
   * @param {number} size - Size of the polygram
   * @param {number} points - Number of vertices
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {number} vertexSkip - How many vertices to skip when connecting (default: 2)
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  polygram = (
    size: number,
    points: number,
    cx: number,
    cy: number,
    vertexSkip = 2,
    centerEnd = true
  ): Path => {
    this.polygon(
      Path.radialPoints(size / 2, cx, cy, points, undefined, vertexSkip)
    );
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a polyline from an array of points
   *
   * Draws a series of connected line segments through the provided points.
   * Unlike polygon, this does not automatically close the shape.
   *
   * @param {number[][]} points - Array of [x, y] coordinate pairs
   * @param {boolean} relative - Whether coordinates are relative (default: false)
   * @returns {Path} The Path instance for chaining
   */
  polyline = (points: number[][], relative = false): Path => {
    const clone = [...points];
    const start = clone.shift();
    const move = relative ? this.m : this.M;
    const line = relative ? this.l : this.L;
    move.apply(null, start as [number, number]);
    clone.forEach((val) => {
      line.apply(null, val as [number, number]);
    });
    return this;
  };

  /**
   * Create a rectangle
   *
   * Draws a rectangle centered at (cx, cy) with the specified width and height.
   * Uses the convenience directional methods for clean, readable code.
   *
   * @param {number} width - Width of the rectangle
   * @param {number} height - Height of the rectangle
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  rect = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    this.M(cx - width / 2, cy - height / 2)
      .right(width)
      .down(height)
      .left(width)
      .up(height);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a regular polygon
   *
   * Draws a regular polygon with equal sides and angles. The polygon is
   * centered at (cx, cy) and inscribed in a circle of the specified size.
   *
   * @param {number} size - Diameter of the circumscribed circle
   * @param {number} sides - Number of sides in the polygon
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  regPolygon = (
    size: number,
    sides: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    this.polygon(Path.radialPoints(size / 2, cx, cy, sides));
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a rounded rectangle
   *
   * Draws a rectangle with rounded corners. The radius is automatically
   * adjusted if it exceeds half the width or height of the rectangle.
   *
   * @param {number} width - Width of the rectangle
   * @param {number} height - Height of the rectangle
   * @param {number} radius - Corner radius
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  roundedRect = (
    width: number,
    height: number,
    radius: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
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

    this.M(left + rx, top)
      .right(wr)
      .A(rx, ry, 0, 0, 1, right, top + ry)
      .down(hr)
      .A(rx, ry, 0, 0, 1, right - rx, bottom)
      .left(wr)
      .A(rx, ry, 0, 0, 1, left, bottom - ry)
      .up(hr)
      .A(rx, ry, 0, 0, 1, left + rx, top)
      .M(left, top);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a rounded square
   *
   * Convenience method for creating a square with rounded corners.
   *
   * @param {number} size - Size of the square
   * @param {number} radius - Corner radius
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  roundedSquare = (
    size: number,
    radius: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    return this.roundedRect(size, size, radius, cx, cy, centerEnd);
  };

  /**
   * Create a square
   *
   * Convenience method for creating a square (equal width and height).
   *
   * @param {number} size - Size of the square
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  square = (size: number, cx: number, cy: number, centerEnd = true): Path => {
    return this.rect(size, size, cx, cy, centerEnd);
  };

  /**
   * Create a star shape
   *
   * Draws a star by alternating between inner and outer radius points.
   * The star has the specified number of points and uses two different
   * radii to create the characteristic star appearance.
   *
   * @param {number} outerSize - Diameter of outer circle for star points
   * @param {number} innerSize - Diameter of inner circle for star valleys
   * @param {number} points - Number of star points
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  star = (
    outerSize: number,
    innerSize: number,
    points: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const innerRadius = innerSize / 2;
    const outerRadius = outerSize / 2;
    const increment = 360 / (points * 2);
    const vertexIndices = Array.from({ length: points * 2 });
    const verts = vertexIndices.map((p, i) => {
      let radius = i % 2 == 0 ? outerRadius : innerRadius;
      let degrees = increment * i;
      const { x, y } = Path.clockwisePoint(cx, cy, radius, degrees);
      return [x, y];
    });
    this.polygon(verts);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a triangle
   *
   * Draws an equilateral triangle centered at (cx, cy) with the specified size.
   * The triangle points upward by default.
   *
   * @param {number} size - Size of the triangle (length of each side)
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  triangle = (size: number, cx: number, cy: number, centerEnd = true): Path => {
    const sq3 = Math.sqrt(3);
    const a = [cx, cy - (sq3 / 3) * size];
    const b = [cx - size / 2, cy + (sq3 / 6) * size];
    const c = [cx + size / 2, cy + (sq3 / 6) * size];
    this.polygon([a, b, c]);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  // ============================================================================
  // COMPLEX SHAPE METHODS
  // ============================================================================

  /**
   * Create a sector (pie slice)
   *
   * Draws a pie slice from startAngle to endAngle. The sector is filled
   * and includes lines from the center to both edges.
   *
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {number} size - Diameter of the circle
   * @param {number} startAngle - Starting angle in degrees
   * @param {number} endAngle - Ending angle in degrees
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  sector = (
    cx: number,
    cy: number,
    size: number,
    startAngle: number,
    endAngle: number,
    centerEnd = true
  ): Path => {
    const radius = size / 2;
    const start = Path.clockwisePoint(cx, cy, radius, endAngle);
    const end = Path.clockwisePoint(cx, cy, radius, startAngle);
    const arcSweep = endAngle - startAngle <= 180 ? 0 : 1;

    this.M(start.x, start.y)
      .A(radius, radius, 0, arcSweep, 0, end.x, end.y)
      .L(cx, cy)
      .L(start.x, start.y);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a segment (arc without center lines)
   *
   * Draws an arc segment from startAngle to endAngle without filling
   * the center area. This creates just the curved edge.
   *
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {number} size - Diameter of the circle
   * @param {number} startAngle - Starting angle in degrees
   * @param {number} endAngle - Ending angle in degrees
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  segment = (
    cx: number,
    cy: number,
    size: number,
    startAngle: number,
    endAngle: number,
    centerEnd = true
  ): Path => {
    const radius = size / 2;
    const start = Path.clockwisePoint(cx, cy, radius, endAngle);
    const end = Path.clockwisePoint(cx, cy, radius, startAngle);
    const arcSweep = endAngle - startAngle <= 180 ? 0 : 1;

    this.M(start.x, start.y).A(radius, radius, 0, arcSweep, 0, end.x, end.y);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create radial lines pattern
   *
   * Draws lines radiating from inner to outer circles at regular intervals.
   * Creates a sunburst or starburst effect.
   *
   * @param {number} outerSize - Diameter of outer circle
   * @param {number} innerSize - Diameter of inner circle
   * @param {number} points - Number of radial lines
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  radialLines = (
    outerSize: number,
    innerSize: number,
    points: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const inner = Path.radialPoints(innerSize / 2, cx, cy, points);
    const outer = Path.radialPoints(outerSize / 2, cx, cy, points);

    inner.forEach((coords, index) => {
      this.M(coords[0], coords[1]).L(outer[index][0], outer[index][1]);
    });
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a lens shape
   *
   * Draws a lens (oval with pointed ends) using quadratic curves.
   * The lens is centered at (cx, cy) with the specified width and height.
   *
   * @param {number} width - Width of the lens
   * @param {number} height - Height of the lens
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  lens = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    this.M(cx - width / 2, cy)
      .Q(cx, cy - height, cx + width / 2, cy)
      .Q(cx, cy + height, cx - width / 2, cy);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create an omino pattern
   *
   * Draws a pattern based on a grid arrangement where each cell can be
   * connected to its neighbors. The shape array defines which cells are
   * occupied, and the method draws lines between adjacent cells.
   *
   * @param {number} size - Size of each grid cell
   * @param {any[]} shape - 2D array defining the pattern (1 = occupied, 0 = empty)
   * @param {number} sx - Starting X coordinate
   * @param {number} sy - Starting Y coordinate
   * @param {boolean} lined - Whether to always draw lines (default: false)
   * @returns {Path} The Path instance for chaining
   */
  omino = (
    size: number,
    shape: any[],
    sx: number,
    sy: number,
    lined = false
  ): Path => {
    const arrangement = Path.positionByArray(size, shape, sx, sy);
    arrangement.forEach((r, _, arr) => {
      const { cx, cy, ri, ci, size } = r;
      const halfSize = size / 2;
      const hasLeftSib = arr.find((a) => a.ri === ri && a.ci === ci - 1);
      const hasRightSib = arr.find((a) => a.ri === ri && a.ci === ci + 1);
      const hasUpSib = arr.find((a) => a.ri === ri - 1 && a.ci === ci);
      const hasDownSib = arr.find((a) => a.ri === ri + 1 && a.ci === ci);
      const left = cx - halfSize;
      const right = cx + halfSize;
      const top = cy - halfSize;
      const bottom = cy + halfSize;
      if (!hasLeftSib || lined) {
        // draw left line
        this.M(left, top);
        this.v(size);
      }
      if (!hasRightSib) {
        // draw right line
        this.M(right, top);
        this.v(size);
      }
      if (!hasUpSib || lined) {
        // draw top line
        this.M(left, top);
        this.h(size);
      }
      if (!hasDownSib) {
        // draw bottom line
        this.M(left, bottom);
        this.h(size);
      }
    });
    return this;
  };

  /**
   * Create an isometric cube
   *
   * Draws a hexagon (top view of cube) with lines extending from inner
   * to outer points to create a 3D cube effect.
   *
   * @param {number} size - Size of the cube
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  isocube = (size: number, cx: number, cy: number, centerEnd = true): Path => {
    this.regPolygon(size, 6, cx, cy, centerEnd);

    const inner = Path.radialPoints(0 / 2, cx, cy, 6);
    const outer = Path.radialPoints(size / 2, cx, cy, 6);
    const top = [1, 3, 5];

    top.forEach((index) => {
      this.M(Number(inner[index][0]), Number(inner[index][1])).L(
        Number(outer[index][0]),
        Number(outer[index][1])
      );
    });

    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  // ============================================================================
  // SYMMETRY PATTERN METHODS
  // ============================================================================

  /**
   * Create a cross shape
   *
   * Draws a cross with horizontal and vertical lines intersecting at center.
   * The cross extends width/2 pixels left and right, height/2 pixels up and down.
   *
   * @param {number} width - Width of the cross
   * @param {number} height - Height of the cross
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  cross = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const l = cx - width / 2;
    const r = l + width;
    const t = cy - height / 2;
    const b = t + height;
    this.M(l, cy).L(r, cy).M(cx, b).L(cx, t);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create an H-shaped symmetry pattern
   *
   * Draws an H shape with vertical lines on left and right sides,
   * connected by a horizontal line in the center.
   *
   * @param {number} width - Width of the H pattern
   * @param {number} height - Height of the H pattern
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  symH = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const l = cx - width / 2;
    const r = l + width;
    const t = cy - height / 2;
    const b = t + height;
    this.M(l, t).L(l, b).M(l, cy).L(r, cy).M(r, t).L(r, b);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create an I-shaped symmetry pattern
   *
   * Draws an I shape with horizontal lines on top and bottom,
   * connected by a vertical line in the center.
   *
   * @param {number} width - Width of the I pattern
   * @param {number} height - Height of the I pattern
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  symI = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const l = cx - width / 2;
    const r = l + width;
    const t = cy - height / 2;
    const b = t + height;
    this.M(l, t).L(r, t).M(cx, t).L(cx, b).M(l, b).L(r, b);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create a V-shaped symmetry pattern
   *
   * Draws a V shape with lines from the top corners meeting at the center bottom.
   *
   * @param {number} width - Width of the V pattern
   * @param {number} height - Height of the V pattern
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  symV = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const l = cx - width / 2;
    const r = l + width;
    const t = cy - height / 2;
    const b = t + height;
    this.M(l, t).L(cx, b).L(r, t);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };

  /**
   * Create an X-shaped symmetry pattern
   *
   * Draws an X shape with diagonal lines crossing at the center.
   *
   * @param {number} width - Width of the X pattern
   * @param {number} height - Height of the X pattern
   * @param {number} cx - Center X coordinate
   * @param {number} cy - Center Y coordinate
   * @param {boolean} centerEnd - Whether to end at center (default: true)
   * @returns {Path} The Path instance for chaining
   */
  symX = (
    width: number,
    height: number,
    cx: number,
    cy: number,
    centerEnd = true
  ): Path => {
    const l = cx - width / 2;
    const r = l + width;
    const t = cy - height / 2;
    const b = t + height;
    this.M(l, t).L(r, b).M(l, b).L(r, t);
    if (centerEnd) {
      this.M(cx, cy);
    }
    return this;
  };
}

export type {
  BoundingBox,
  CanvasPathSink,
  DocumentLike,
  Matrix,
  PathDescriptor,
  PathSegment,
  Point,
  SegmentType,
  Subpath,
  Tangent,
  ToCanvasOptions,
  ToElementOptions,
};
