import Path from '@joemaddalone/path';
import { svg } from '../helpers/svg';

const transformsDemo = () => {
  const width = 420;
  const height = 140;
  const el = svg(width, height);

  const base = new Path().kite(36, 54, 18, 0, 0);

  const variants = [
    {
      label: 'translate',
      path: base.clone().translate(55, 60),
    },
    {
      label: 'rotate(35)',
      path: base.clone().rotate(35).translate(155, 60),
    },
    {
      label: 'scale(1.3, 0.7)',
      path: base.clone().scale(1.3, 0.7).translate(260, 60),
    },
    {
      label: 'transform',
      path: base.clone().transform(1, 0, -0.35, 1, 0, 0).translate(365, 60),
    },
  ];

  // Combine all transformed variants into a single flat path
  const flat = new Path().concat(...variants.map((v) => v.path));
  el.appendChild(
    flat.toElement({
      fill: 'none',
      stroke: 'rebeccapurple',
      'stroke-width': 1.5,
    }),
  );

  variants.forEach(({ label, path }) => {
    const bbox = path.getBBox();
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', bbox.minX + bbox.width / 2);
    text.setAttribute('y', height - 14);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-family', 'monospace');
    text.setAttribute('font-size', '11');
    text.setAttribute('fill', '#666');
    text.textContent = label;
    el.appendChild(text);
  });

  return el;
};

export default transformsDemo;
