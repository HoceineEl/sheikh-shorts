import * as R from '../real.js';
import { THREE, mix } from '../base.js';
import * as X from './a6.js';
import { jamaah } from './salah.js';

// the congregation in the mosque: high on the rows, or low on the shoulders and feet
export function prayerShot(at, { low = false } = {}) {
  return { at, sky: 'kloofendal_43d_clear_puresky', bg: '#14100c', env: 0.35, exp: 1.3, lens: 0.006, bloom: 0.08, fog: null, sun: { az: -60, el: 40, power: 2.5, color: '#ffd9a8', area: 5, at: [0, 0, -4] },
    async build(g) {
      await X.hall(g, {});
      const pray = await jamaah(g, { z: -3.8 });
      R.lamp(g, 0, 2.2, -6.6, { color: '#ffb469', power: 14, far: 8, shadow: true });
      R.lamp(g, -2, 2.4, -2.4, { color: '#ffd9ae', power: 6, far: 7 });
      const beam = R.shaft(g, [-5, 3.8, -5], [0.3, 0, -4.4], 0.5, 1.0, { alpha: 0.12 }), dust = R.dust(g, 140, 0.006, [5, 3, 8], [0, 1.6, -4]);
      return { frame(t) { pray(t); beam(t); dust(t); } };
    },
    cam: low ? (t, l, p) => [mix(2.3, 1.9, p), mix(1.05, 0.95, p), mix(1.0, 0.6, p), -0.1, 0.62, -3.3, 36]
      : (t, l, p) => [mix(0.9, 0.35, p), mix(3.2, 2.9, p), mix(1.6, 1.0, p), 0, 0.55, -4.0, 40] };
}
