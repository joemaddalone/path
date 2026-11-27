import makeDags from './dag';
import metricsDemo from './overview/metrics';
import composeDemo from './overview/compose';
import transformsDemo from './overview/transforms';
import { clock } from './canvas/clock';

makeDags();
document.getElementById('metrics-demo').appendChild(metricsDemo());
document.getElementById('compose-demo').appendChild(composeDemo());
document.getElementById('transforms-demo').appendChild(transformsDemo());

// clock
clock(document.getElementById('canvas'));
