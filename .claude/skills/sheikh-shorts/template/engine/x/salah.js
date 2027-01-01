import * as R from '../real.js';
import { THREE } from '../base.js';

export const SAFF = 0.4;
const ROBES = ['#d8ccb4', '#a89878', '#6a5a44', '#cfc6b4', '#7a7260', '#8a6a48'];
const HEADS = [['bare', '#e8e2d4'], ['bare', '#d8ceb8'], ['bare', '#3a342c'], ['bare', '#b8a88c']];

// one man in qiyam: facing -z, hands folded on the chest, feet spread to meet his neighbours'
async function worshipper(g, x, z, i) {
  const [head, headColor] = HEADS[i % HEADS.length];
  const m = await R.person(g, { who: ['man', 'broad', 'lean', 'old'][i % 4], head, headColor, robe: ROBES[i % ROBES.length], seed: 3 + i, detail: 0.7 });
  m.root.position.set(x, 0.02, z);
  m.root.rotation.y = Math.PI;
  const feet = m.body.children.filter((c) => c.isGroup && c !== m.up), skirt = m.body.children.find((c) => c.isMesh);
  feet.forEach((f) => f.children.slice(1).forEach((sandal) => (sandal.visible = false)));
  const skin = new THREE.MeshPhysicalMaterial({ color: '#a8765a', roughness: 0.7 });
  feet.forEach((f) => R.add(f, new THREE.CylinderGeometry(0.038, 0.032, 0.2, 14), skin, 0, 0.14, 0));
  return (t) => {
    m.pose(t + i * 0.7, { wind: 0, nod: 0.24, L: [-0.03, 1.2, 0.2], R: [0.03, 1.23, 0.22], palmL: [0, 0, -1], palmR: [0, 0, -1] });
    feet.forEach((f, k) => { f.position.x = (k ? -1 : 1) * (SAFF / 2 - 0.05); f.rotation.y = 0; });
    skirt.scale.y = 0.9; skirt.position.y = 0.093;
  };
}

// straight full rows with shoulders and feet touching, the imam alone ahead at the centre
export async function jamaah(g, { z = -3.6, rows = 2, perRow = 7, gap = 1.25, imam = true } = {}) {
  const all = [];
  if (imam) all.push(await worshipper(g, 0, z - 1.5, 1));
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < perRow; k++) all.push(await worshipper(g, (k - (perRow - 1) / 2) * SAFF, z + r * gap, r * perRow + k + 2));
  return (t) => all.forEach((f) => f(t));
}
