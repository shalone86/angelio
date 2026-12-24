// How the learning apps' front pages look (kit/front.js draws them; Articulate, which isn't on the kit, uses this file alone).
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const starsHtml = (n) => `<span class="stars" aria-label="${n} of 3 stars">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;

export const TINTS = ["#fff1c4", "#ffe0dc", "#d9f1df", "#e9defa", "#d8ecff", "#ffe6c9", "#d5f1f0", "#fbe0ee"];
const svg = (body, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${body}</svg>`;
const GEAR='.nav [data-nav=grownups], .nav [data-nav=settings]'; // the grown-ups' button (Articulate calls it settings)
export const ICON = {
  say: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
  back: svg('<path d="M14.500 5l-7 7 7 7"/>', ' stroke-width="3"'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3.500v17a1 1 0 0 0 1.500.9l14-8.500a1 1 0 0 0 0-1.800l-14-8.500a1 1 0 0 0-1.500.9z"/></svg>',
  watch: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.200v5.600l4.800-2.800z" fill="currentColor"/>'),
  settings: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>'),
};
// Always the light sky, like the hub, Watch and Games (the colors are set here, not taken from the app's theme).
const CSS = `
body.front{--text:#183153;--muted:#4b6584;--surface:#fff;--surface-2:#eaf5ff;--border:#cfe6fb;color:var(--text);color-scheme:light;background:linear-gradient(#7cc4ff 0,#bfe3ff 460px,#f2f9ff 1000px) #f2f9ff no-repeat;overflow-x:clip}
body.front .topbar{position:static;display:flex;flex-wrap:nowrap;gap:10px;background:none;border:0;backdrop-filter:none;box-shadow:none;width:100%;max-width:952px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 0}
body.front .topbar .brand,body.front .top-search,body.front .topbar .nav a:not([data-gear]){display:none}
body.front .topbar .nav{margin-left:auto;width:auto;flex:none;overflow:visible}
body.front .hub-link{width:50px;height:50px;border-radius:15px;border:3px solid #fff;background:none;box-shadow:0 3px 0 #3a8fd955;overflow:hidden;padding:0}
body.front .hub-link img{width:100%;height:100%;border-radius:0;display:block}
body.front .topbar .nav a[data-gear],.fr-back{width:48px;height:48px;padding:0;border-radius:50%;background:#fff;color:#4b6584;display:grid;place-items:center;box-shadow:0 4px 0 #cfe6fb;flex:none}
body.front .nav a[data-gear] svg,.fr-back svg{width:25px;height:25px}
body.front #app{max-width:952px;margin:0 auto;padding:0 16px 60px;position:relative}
.fr h1,.fr h2,.fr h3,.fr b{font-family:"Baloo 2",var(--font-display,Nunito),sans-serif;font-weight:800;line-height:1.12;margin:0;color:#183153;text-wrap:balance}
.fr{position:relative;z-index:1;font-family:Nunito,system-ui,sans-serif}
.fr a{text-decoration:none;color:inherit}.fr :focus-visible{outline:4px solid #0b4f94;outline-offset:3px}
.fr-sky{position:absolute;left:0;right:0;top:0;height:560px;overflow:hidden;pointer-events:none;z-index:0}
.fr-sky i{position:absolute;background:#fff;border-radius:99px;opacity:.85}.fr-sky i:before,.fr-sky i:after{content:"";position:absolute;background:#fff;border-radius:50%}
.fr-sky .c1{width:130px;height:40px;left:-34px;top:150px}.fr-sky .c1:before{width:58px;height:58px;left:34px;top:-28px}.fr-sky .c1:after{width:40px;height:40px;left:78px;top:-16px}
.fr-sky .c2{width:120px;height:38px;right:-26px;top:236px}.fr-sky .c2:before{width:52px;height:52px;left:20px;top:-26px}.fr-sky .c2:after{width:38px;height:38px;left:62px;top:-16px}
.fr-hero{text-align:center;padding-top:8px}
.fr-hero h1{color:#fff;font-size:clamp(38px,12.500vw,68px);text-shadow:0 3px 0 #2f7fc4,0 0 18px #145ab499}
.fr-hero p{margin:3px auto 0;max-width:36ch;text-wrap:balance;font-weight:700;font-size:17px;line-height:1.35;color:#183153}
.fr-hero img{display:block;width:min(108%,720px);height:auto;margin:2px 0 0 50%;transform:translateX(-50%)}
.fr-keep{max-width:520px;margin:-14px auto 0;position:relative}
.fr .fr-keep .keep-going{display:flex;align-items:center;gap:6px;margin:0;max-width:none;background:#fff;border-radius:26px;padding:10px 12px 10px 10px;box-shadow:0 7px 0 #cfe6fb,0 16px 30px #1a5f9c26}
.fr .fr-keep .kg-go{all:unset;cursor:pointer;flex:1;min-width:0;display:flex;align-items:center;gap:12px}
.fr .fr-keep .kg-go:focus-visible{outline:4px solid #0b4f94;outline-offset:3px;border-radius:20px}
.fr .fr-keep .kp{width:104px;height:78px;border-radius:18px;background:#fff1c4;display:grid;place-items:center;flex:none}.fr .fr-keep .kp img{width:96px;height:auto}
.fr .fr-keep .kt{flex:1;min-width:0;color:#4b6584;font:700 15px/1.25 Nunito,sans-serif}.fr .fr-keep .kt b{display:block;font-size:21px;overflow-wrap:break-word}
@media(max-width:480px){.fr .fr-keep .keep-going{gap:0;padding-right:4px}.fr .fr-keep .kg-go{gap:10px}.fr .fr-keep .kp{width:84px;height:66px}.fr .fr-keep .kp img{width:78px}.fr .fr-keep .kt b{font-size:18px;line-height:1.15}.fr .fr-keep .kb{width:50px;height:50px}}
body.front .tabbar{background:#fff;border-color:#cfe6fb}
.fr .fr-keep .kb{width:56px;height:56px;border-radius:50%;background:#ff8a00;color:#fff;display:grid;place-items:center;flex:none;box-shadow:0 5px 0 #c96a00}.fr .fr-keep .kb svg{width:26px;margin-left:4px}
.fr .kg-hear{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#183153;flex:none}.fr .kg-hear svg{width:22px}
.fr h2{font-size:27px;margin:34px 0 14px}.fr h3{font-size:21px;margin:26px 0 12px}.fr h3 small{display:block;font:700 15px/1.35 Nunito,sans-serif;color:#4b6584}
.fr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.fr-card{position:relative;background:#fff;border-radius:26px;box-shadow:0 6px 0 #cfe6fb;overflow:hidden;display:flex;flex-direction:column;transition:transform .15s;scroll-margin:90px}
.fr-card:active{transform:translateY(3px)}
.fr-main{flex:1;text-align:center;padding-bottom:13px;border-radius:26px}
.fr-pic{display:grid;place-items:center;height:124px;background:var(--t)}.fr-pic img{width:calc(100% - 20px);max-width:210px;max-height:112px;height:auto;object-fit:contain;margin:6px 14px 0 0}
.fr-main b{display:block;font-size:19px;padding:11px 8px 0;overflow-wrap:break-word}.fr-main small{display:block;color:#4b6584;font-weight:700;font-size:15px;padding:2px 8px 0}
.fr-main .stars{display:block;font-size:20px;line-height:1.3;color:#ffb800;padding-top:2px}.fr-main .stars .off{color:#dbe6f0}
.fr .fr-say{all:unset;cursor:pointer;position:absolute;right:7px;top:7px;width:44px;height:44px;display:grid;place-items:center}.fr-say span{width:34px;height:34px;border-radius:50%;background:#ffffffe0;color:#183153;display:grid;place-items:center}.fr-say svg{width:19px}
.fr .fr-say:focus-visible{outline:4px solid #0b4f94;border-radius:50%}
.fr-watch{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;border-top:2px solid #eaf5ff;color:#1d639f!important;font-weight:800;font-size:15px}.fr-watch svg{width:21px}
.fr-intro{position:absolute;left:10px;top:12px;background:#fff;border-radius:99px;padding:2px 10px;font-weight:800;font-size:14px;color:#1d639f}
.fr-card.next{outline:4px solid #ff8a00;outline-offset:-4px}
.fr-band{display:flex;align-items:center;gap:14px;background:var(--t);border-radius:28px;padding:14px 16px;margin-top:16px;box-shadow:0 6px 0 #3a8fd926}.fr-band img{width:118px;height:auto;flex:none}.fr-band h1{font-size:29px}.fr-band p{margin:5px 0 0;font-size:16px;line-height:1.35;font-weight:600}
.fr-note{text-align:center;margin:16px 0 0}.fr .search-box{max-width:520px;margin:18px auto 0;background:#fff;border:0;border-radius:24px;box-shadow:0 5px 0 #cfe6fb}
.fr .sticker-book{margin-top:28px;background:#fff;border:0;border-radius:26px;padding:16px 18px;box-shadow:0 6px 0 #cfe6fb;text-align:center}.fr .sticker-book h2,.fr .sticker-book h3{font-size:23px;margin:0 0 4px}
@media(max-width:719px){.fr-card:last-child:nth-child(odd){grid-column:1/-1;width:calc(50% - 7px);justify-self:center}}
@media(min-width:720px){.fr-sky .c1{left:4%;top:300px}.fr-sky .c2{right:5%;top:330px}.fr-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.fr-grid.few{grid-template-columns:repeat(var(--n),minmax(0,216px));justify-content:center}.fr-grid.n5{grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.fr-grid.n6{grid-template-columns:repeat(3,minmax(0,1fr))}.fr-hero h1{margin-top:-30px}.fr-pic{height:140px}.fr-band img{width:170px}}
@media(hover:hover){.fr-card:hover{transform:translateY(-3px)}}
@media(prefers-reduced-motion:reduce){.fr-card{transition:none}}`;

export const pic = (src) => `<img src="${esc(src)}" alt="" width="480" height="320" decoding="async">`;
/** One card: picture, name, stars or a small line, a speaker, and Watch how when there is one. */
export function lessonHtml(x, tint, next) {
  return `<div class="fr-card${x.id === next ? " next" : ""}" data-lesson="${esc(x.id)}" style="--t:${tint}">
    <a class="fr-main" href="${esc(x.href ?? `#/play/${x.id}`)}"><span class="fr-pic">${pic(x.pic ?? A(`pics/${x.id}.webp`))}</span><b>${esc(x.title)}</b>${x.stars == null ? x.sub ? `<small>${esc(x.sub)}</small>` : "" : starsHtml(x.stars)}</a>
    ${x.intro ? `<span class="fr-intro">New idea</span>` : ""}
    <button type="button" class="fr-say" data-say="${esc(x.say ?? x.title)}" aria-label="Hear: ${esc(x.title)}"><span>${ICON.say}</span></button>
    ${x.watch ? `<a class="fr-watch" href="${esc(x.watch === true ? `#/watch/${x.id}` : x.watch)}" aria-label="Watch how: ${esc(x.title)}">${ICON.watch}Watch how</a>` : ""}</div>`;
}
export const grid = (cards) => `<div class="fr-grid${cards.length < 4 ? " few" : cards.length === 5 || cards.length === 6 ? ` n${cards.length}` : ""}" style="--n:${cards.length}">${cards.join("")}</div>`;

export const onFront = (hash) => /^#?\/?$/.test(hash) || /^#\/t\//.test(hash);
/** The sky look on: header buttons, colors, no old menu. */
export function dress(doc) {
  if (!doc.getElementById("front-css")) { const s = doc.createElement("style"); s.id = "front-css"; s.textContent = CSS; doc.head.append(s); }
  doc.body.classList.remove("in-game");
  doc.body.classList.add("front");
  const g = doc.querySelector(GEAR);
  if (g && !g.dataset.plain) { g.dataset.plain = g.innerHTML; g.dataset.gear = ""; g.innerHTML = ICON.settings; }
}
/** Leaving for a lesson or a grown-ups page: the app's own colors and header come back. */
export function undress(doc) {
  doc.body.classList.remove("front");
  doc.querySelector(".fr-back")?.remove();
  const g = doc.querySelector(GEAR);
  if (g?.dataset.plain) { g.innerHTML = g.dataset.plain; delete g.dataset.plain; delete g.dataset.gear; }
}

/** The clouds behind a front page. */
export function clouds(doc) {
  const sky = doc.createElement("div");
  sky.className = "fr-sky"; sky.setAttribute("aria-hidden", "true"); sky.innerHTML = '<i class="c1"></i><i class="c2"></i>';
  return sky;
}
