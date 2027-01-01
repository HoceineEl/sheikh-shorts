// helpers for the four one-shot films masaib, shakwa, dua, istighfar
import * as R from '../real.js';
import * as S from './os.js';

// smooth one-take camera: keys = [[t, [x,y,z, lx,ly,lz]], ...]; Hermite spline, eases in and out at the ends
export function path(t, keys, fov = 36) {
  const n = keys.length;
  if (t <= keys[0][0]) return [...keys[0][1], fov];
  if (t >= keys[n - 1][0]) return [...keys[n - 1][1], fov];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], d = t1 - t0, u = (t - t0) / d, u2 = u * u, u3 = u2 * u;
  const slope = (k, c) => {
    if (k === 0 || k === n - 1) return 0;
    const l = (keys[k][1][c] - keys[k - 1][1][c]) / (keys[k][0] - keys[k - 1][0]), r = (keys[k + 1][1][c] - keys[k][1][c]) / (keys[k + 1][0] - keys[k][0]);
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  };
  return [...a.map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * slope(i, c) + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * d * slope(i + 1, c)), fov];
}
// the walking man of os.js in a visible boucle weave
export const man = (g, opt = {}) => S.man(g, { cloth: 'wool_boucle', ...opt });
