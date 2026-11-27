import Path from '@joemaddalone/path';
import { svg } from '../helpers/svg';

const metricsDemo = () => {
  const width = 420;
  const height = 170;
  const el = svg(width, height);

  const curve = new Path().M(30, 130).C(110, 10, 270, 210, 390, 50);
  const bbox = curve.getBBox();
  const totalLength = curve.getTotalLength();

  // Tight mathematical bounding box
  const box = new Path()
    .M(bbox.minX, bbox.minY)
    .right(bbox.width)
    .down(bbox.height)
    .left(bbox.width)
    .close();

  el.appendChild(
    box.toElement({
      fill: 'none',
      stroke: '#bbb',
      'stroke-width': 1,
      'stroke-dasharray': '4 3',
    }),
  );

  // Curve path
  el.appendChild(
    curve.toElement({
      fill: 'none',
      stroke: 'rebeccapurple',
      'stroke-width': 2,
    }),
  );

  // Sampled points and oriented tangent markers along the curve
  const samples = 7;
  const markers = new Path();
  const dots = new Path();

  for (let i = 0; i <= samples; i++) {
    const dist = (totalLength / samples) * i;
    const pt = curve.getPointAtLength(dist);
    const tangent = curve.getTangentAt(dist);

    dots.circle(6, pt.x, pt.y);

    // Small tangent arrow segment pointing in direction of travel
    const len = 14;
    markers.M(pt.x, pt.y).L(pt.x + tangent.x * len, pt.y + tangent.y * len);
  }

  el.appendChild(
    markers.toElement({
      fill: 'none',
      stroke: '#222',
      'stroke-width': 1.25,
    }),
  );
  el.appendChild(
    dots.toElement({
      fill: 'rebeccapurple',
      stroke: '#fff',
      'stroke-width': 1,
    }),
  );

  const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  label.setAttribute('x', bbox.minX);
  label.setAttribute('y', height - 10);
  label.setAttribute('font-family', 'monospace');
  label.setAttribute('font-size', '11');
  label.setAttribute('fill', '#666');
  label.textContent = `length: ${totalLength.toFixed(1)}  bbox: ${bbox.width.toFixed(0)}x${bbox.height.toFixed(0)}`;
  el.appendChild(label);

  return el;
};

export default metricsDemo;
