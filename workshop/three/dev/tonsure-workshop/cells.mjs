// The four men of the page, in every style: node cells.mjs > cells.json
import { figureCells } from '../../../scripts/three.mjs';
import { TONSURES, tonsure } from '../../../scripts/tonsure.mjs';
const WHO = { thomas: ['monk-white-idle', { hair: '#33200f', eyes: '#2a1a10', skin: '#e0b48c' }], francis: ['saint-francis-idle', { hair: '#4a3020', eyes: '#2a1a10', skin: '#d8a878' }, ['#3b82f6', '#60a5fa']], benedict: ['saint-benedict-plain-idle', { hair: '#aaaaaa', eyes: '#2a1a10', skin: '#d8a070' }], monk: ['monk-black-idle', { hair: '#1a1210', eyes: '#2a1a11', skin: '#6f4329' }] };
const out = {};
for (const [k, [f, look, off = []]] of Object.entries(WHO)) { const base = figureCells(f, look).map((fr) => fr.filter((c) => !off.includes(String(c[3]).toLowerCase()))); out[k] = { look, styles: Object.fromEntries(Object.keys(TONSURES).map((s) => [s, base.map((fr) => tonsure(fr, s, look))])) }; }
console.log(JSON.stringify(out));
