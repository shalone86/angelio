// Reading the sources a quotation is checked against: a page (fetched once and cached as text in cacheDir) or a book
// kept on this Mac (src.file). Shared by check-quotes.mjs (lessons) and check-song-quotes.mjs (the songs' quotes).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');   // not from lib.mjs: that needs `yaml`, which GitHub's test run doesn't install

// (the Bible site sets LORD in small capitals, which comes through as "L ORD")
export const norm = (s) => s.replace(/\bL ORD\b/g, 'LORD').normalize('NFKD').toLowerCase().replace(/[‘’]/g, "'")
  .replace(/[^a-z0-9']+/g, ' ').replace(/\s+/g, ' ').trim();

export function textOf(html) {
  return html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<sup[\s\S]*?<\/sup>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&rsquo;|&#8217;/g, "'")
    .replace(/\s\*\s/g, ' '); // Bible footnote markers
}

// Each page is asked for once on this Mac: its text is kept outside the repo (never committed) for every lesson and every
// chat's checkout. The Bible site turned us away when each lesson asked for the same chapters again (Dec 23, 2026).
const SHARED = process.env.ANGELIO_SOURCES || path.join(os.homedir(), '.cache', 'angelio-sources');
export const sharedFile = (url) => path.join(SHARED, createHash('sha1').update(url).digest('hex') + '.txt');
const refused = new Set();   // sites that turned us away in this run: not asked again until the next one

export async function fetchSource(src, cacheDir) {
  // A book kept on this Mac (e.g. sources-local/ugcc-catechism.txt, extracted from the PDF).
  if (src.file) {
    const local = path.resolve(ROOT, src.file);
    if (!fs.existsSync(local)) throw new Error(`${src.file} isn't on this computer`);
    return fs.readFileSync(local, 'utf8');
  }
  const file = path.join(cacheDir, `${src.id}.txt`);
  const shared = sharedFile(src.url);
  const keep = (to, text) => { fs.mkdirSync(path.dirname(to), {recursive: true}); fs.writeFileSync(to, text); return text; };
  if (fs.existsSync(file)) { const text = fs.readFileSync(file, 'utf8'); if (!fs.existsSync(shared)) keep(shared, text); return text; }
  if (fs.existsSync(shared)) return keep(file, fs.readFileSync(shared, 'utf8'));
  let url = src.url;
  const site = new URL(url).host;
  if (refused.has(site)) throw new Error(`${site} is turning us away; not asked again`);
  const wiki = url.match(/^https:\/\/en\.wikipedia\.org\/wiki\/(.+)$/);
  if (wiki) url = `https://en.wikipedia.org/api/rest_v1/page/html/${wiki[1]}`;
  // bible.usccb.org sometimes turns scripts away for a minute or two (403):
  // wait politely and ask again rather than fail. Pages are cached after one success.
  let res;
  for (const wait of [0, 20, 60]) {
    if (wait) { console.warn(`  … ${src.label} didn't answer; asking again in ${wait} s`); await new Promise((r) => setTimeout(r, wait * 1000)); }
    res = await fetch(url, {headers: {'User-Agent': 'sdcourses-quote-check/1.0'}});
    if (res.ok || ![403, 429, 503].includes(res.status)) break;
  }
  if (!res.ok) { if ([403, 429].includes(res.status)) refused.add(site); throw new Error(`HTTP ${res.status}`); }
  const buf = Buffer.from(await res.arrayBuffer());
  const ctype = res.headers.get('content-type') ?? '';
  const html = buf.toString(/8859-1|windows-1252/i.test(ctype) || /vatican\.va/.test(url) ? 'latin1' : 'utf8');
  const text = textOf(html);
  keep(shared, text);
  return keep(file, text);
}
