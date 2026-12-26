// The people of the page: node cells.mjs > cells.json
import { figureCells } from '../../../scripts/three.mjs';
const kid = { '#3399cc': 'skin' };
const WHO = { uncle: ['old-man-lying', { hair: '#b4b4b4', eyes: '#2a1a10', skin: '#a8703e' }, true], boy: ['child-idle', { eyes: '#2a1a10', hair: '#33200f', skin: '#f0c69a', shirt: '#5a9a5a', shoes: '#3a2a20' }], girl: ['child-girl-idle', { eyes: '#2a1a10', hair: '#1a1210', skin: '#8a5a36', dress: '#c84a5a', shoes: '#3a2a20' }], man: ['old-man-idle', { hair: '#b4b4b4', eyes: '#2a1a10', skin: '#8a5638', shirt: '#8c3b46', belt: '#3a2820', shoes: '#3a2a20' }] };
const out = {};
for (const [k, [f, look, lying]] of Object.entries(WHO)) out[k] = { look, lying: !!lying, cells: figureCells(f, look).map((fr) => fr.map((c) => (String(c[3]).toLowerCase() === '#3399cc' ? [c[0], c[1], c[2], look.skin, ...c.slice(4)] : c))) };
console.log(JSON.stringify(out));
