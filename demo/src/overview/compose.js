import Path from '@joemaddalone/path';
import { svg } from '../helpers/svg';

const composeDemo = () => {
  const width = 340;
  const height = 150;
  const el = svg(width, height);

  // Outer rounded square + reversed inner star combined into one path
  const badge = new Path().roundedSquare(110, 16, 85, 75);
  const starCutout = new Path().star(68, 30, 5, 85, 75).reverse();

  // Clone the outer shape, translate it right, and punch a reversed circle out
  const ring = badge.clone().translate(170, 0);
  const circleCutout = new Path().circle(58, 255, 75).reverse();

  const combined = new Path()
    .concat(badge, starCutout, ring, circleCutout);

  el.appendChild(
    combined.toElement({
      fill: 'rebeccapurple',
      'fill-rule': 'nonzero',
      stroke: '#222',
      'stroke-width': 1,
    }),
  );

  return el;
};

export default composeDemo;
