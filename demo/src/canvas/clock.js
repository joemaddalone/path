import Path from '@joemaddalone/path';

export const degreeToAngle = (value, division, cx, cy, radius) => {
  const degree = (360 / division) * value;
  const { x: ex, y: ey } = Path.clockwisePoint(cx, cy, radius, degree);
  return { ex, ey };
};

export const time = () => {
  const d = new Date();
  return {
    second: d.getSeconds(),
    minute: d.getMinutes(),
    hour: d.getHours(),
  };
};

export const clock = (canvas) => {
  const w = 250;
  const h = 250;
  const cx = w / 2;
  const cy = h / 2;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const clockSize = 240;
  const clockRadius = clockSize / 2;

  // Static clock face compiled once into Path2D
  const face = new Path()
    .circle(clockSize, cx, cy)
    .radialLines(clockSize, clockSize * 0.9, 12, cx, cy)
    .radialLines(clockSize, clockSize * 0.95, 60, cx, cy)
    .toPath2D();

  const animate = () => {
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'black';
    ctx.stroke(face);

    const now = time();

    const hourEnd = degreeToAngle(now.hour, 12, cx, cy, clockRadius * 0.5);
    ctx.strokeStyle = 'green';
    new Path().M(cx, cy).lineTo(hourEnd.ex, hourEnd.ey).toCanvas(ctx);
    ctx.stroke();

    const minuteEnd = degreeToAngle(now.minute, 60, cx, cy, clockRadius * 0.75);
    ctx.strokeStyle = 'blue';
    new Path().M(cx, cy).lineTo(minuteEnd.ex, minuteEnd.ey).toCanvas(ctx);
    ctx.stroke();

    const secondEnd = degreeToAngle(now.second, 60, cx, cy, clockRadius * 0.9);
    ctx.strokeStyle = 'red';
    new Path().M(cx, cy).lineTo(secondEnd.ex, secondEnd.ey).toCanvas(ctx);
    ctx.stroke();

    requestAnimationFrame(animate);
  };

  animate();
};
