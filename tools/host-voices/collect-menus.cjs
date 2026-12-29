// Menu lines: every card's speaker (data-say) on the home page and each app's own first pages, every prize's name and goal ("St. Agatha. Get 3★ in Change Ringing."),
// and "Blue, pick your chef!". Writes lines-menus.json, { sentences: { id: words } }, without the ones a voice already has.
//   PLAYWRIGHT=<playwright folder> node tools/host-voices/collect-menus.cjs      then record-main.py with LIST=lines-menus.json
const { chromium } = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs"), path = require("path"), R = path.join(__dirname, "../../");
const T = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml" }, UA = { headers: { "User-Agent": "angelio-lesson-studio/1.0" } }, SITE = "https://angelio.org/";
const apps = fs.readdirSync(R + "apps").filter((a) => fs.existsSync(`${R}apps/${a}/public/index.html`) && a !== "articulate");   // Articulate has its own voice files
(async () => {
  const lib = await (await fetch(`${SITE}watch/data/library.json`, UA)).text(), { splitSentences, lineId, lineKey, countKeys } = await import(R + "kit/tts.js"), { spoken } = await import(R + "kit/speech.js"), out = new Map(), from = {};
  const mine = async (f) => { try { return new Set(Object.values((await import(R + f)).HOST_LINES).flatMap((x) => x.split(" "))); } catch { return new Set(); } }, main = await mine("hub/public/voices/js/host-lines.js"), own = {};
  const add = (app, text) => { for (const s of splitSentences(String(text ?? "")).map((x) => x.trim())) { const id = lineId(lineKey(s)), k = id.slice(5); if (/[\p{L}\p{N}]/u.test(s) && !letters(s) && !main.has(k) && !own[app]?.has(k) && !countKeys(s)?.every((c) => main.has(lineId(c).slice(5))) && !out.has(id)) { out.set(id, words(s)); from[app] = (from[app] ?? 0) + 1; } } };
  // letters and letter teams wait for Mom's and Dad's own recordings, never a copied voice (the owner's rule): "Short a", "Letters s a t p i n", "igh and y", "-ful, -less"
  const waits = new Set(), letters = (s) => (/(^|[\s,(])-\p{Ll}|\b(short|long|letters|soft|silent) [a-z]\b|(^|[\s,(])(?!a\b)\p{Ll}(?=[\s,.!?)]|$)|\b(sh|ch|th|wh|ck|ll|ss|ff|zz|oa|ow|ai|ay|ee|ea|igh|oo|ew|ue|au|aw|ou|oi|oy|ie|ei|ph|gh|ar|er|ir|ur|kn|wr|gn|mb|dge|tch)\b|\b[B-HJ-Z]\b(?!\.)/u.test(s) && !/Grades? K/.test(s) ? Boolean(waits.add(s)) : false);
  const words = (s) => spoken(s.replace(/\b1 ?★/g, "1 star").replace(/(\d) ?★/g, "$1 stars")).replace(/!\./g, "!");   // the id is of the words as the app says them; the star is said
  const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
  await Promise.all(["", ...apps].map(async (a) => {
    own[a] = a ? await mine(`apps/${a}/public/js/host-lines.js`) : new Set();
    const p = await (await b.newContext({ serviceWorkers: "block", viewport: { width: 900, height: 900 }, reducedMotion: "reduce" })).newPage();
    await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.origin + "/" !== SITE) return r.abort(); const [, x] = u.pathname.split("/"); let f = apps.includes(x) || x === "articulate" ? `${R}apps/${x}/public/${u.pathname.slice(x.length + 2)}` : `${R}hub/public${u.pathname}`; if (f.endsWith("/")) f += "index.html";
      if (u.pathname.endsWith("data/library.json")) return r.fulfill({ contentType: "application/json", body: lib }); if (u.pathname.includes("/api/") || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: "" }); return r.fulfill({ contentType: T[f.split(".").pop()] ?? "application/octet-stream", body: fs.readFileSync(f) }); });
    await p.goto(SITE + (a ? `${a}/` : "")); await p.waitForTimeout(2500);
    const say = () => p.evaluate(() => [...document.querySelectorAll("[data-say]")].map((e) => e.dataset.say));
    for (const t of await say()) add(a, t);
    // every grade's and topic's page (#/t/…), and the pages those lead to
    const done = new Set(), next = () => p.evaluate(() => [...document.querySelectorAll('a[href^="#/t/"]')].map((e) => e.getAttribute("href"))), todo = await next();
    while (todo.length && done.size < 40) { const h = todo.shift(); if (done.has(h)) continue; done.add(h); await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(250); for (const t of await say()) add(a, t); todo.push(...await next()); }
    if (!a) return;
    // prizes: any object with a name and a goal, in any of the app's modules
    const files = fs.readdirSync(`${R}apps/${a}/public/js`).filter((f) => f.endsWith(".js") && !/^(app|worker|main|host-lines)\.js$/.test(f)).concat(["kit/stickers.js"]);
    for (const t of await p.evaluate(async ([a, files]) => { const L = [], seen = new Set(), walk = (o, d) => { if (!o || typeof o !== "object" || seen.has(o) || d > 6 || o instanceof Node) return; seen.add(o); if (typeof o.name === "string" && typeof o.goal?.text === "string") { L.push(`${o.name}. ${o.goal.text}`, `${o.name} unlocked!`); if (typeof o.say === "string") L.push(o.say); } for (const v of Object.values(o)) walk(v, d + 1); };
      for (const f of files) { try { for (const [k, v] of Object.entries(await import(`/${a}/js/${f}`))) walk(typeof v === "function" && /Items$/.test(k) && !v.length ? v() : v, 0); } catch { /* a page of its own */ } } return L; }, [a, files])) add(a, t);
    const src = files.concat(["app.js"]).map((f) => { try { return fs.readFileSync(`${R}apps/${a}/public/js/${f}`, "utf8"); } catch { return ""; } }).join("\n");
    for (const m of src.matchAll(/thing: "([^"]+)"/g)) for (const who of ["Blue", "Red"]) add(a, `${who}, pick your ${m[1]}!`);
    for (const m of src.matchAll(/\bask: "([^"$]+)"/g)) add(a, m[1]);
    for (const m of src.matchAll(/\blabel: "(Your [^"]+)"/g)) add(a, `Pick ${m[1].toLowerCase()} together!`);
  }));
  add("", "A surprise!");
  // said in ways the pages above don't show
  for (let n = 1; n <= 10; n++) add("doubles", `${n}. Double ${n} is ${n * 2}.`);
  const M = await import(R + "apps/match/public/js/stages.js"); M.STAGES.forEach((s, i) => { const was = s.after ? M.stageById(s.after) : M.STAGES[i - 1]; if (was) add("match", `Get two stars in ${was.name} to open ${s.name}.`); });
  const B = await import(R + "apps/belltower/public/js/ringers.js"), F = await import(R + "apps/belltower/public/js/floors.js"); for (const r of B.RINGERS) { add("belltower", `${r.name}.`); if (r.opens?.floor) add("belltower", `Get ${r.opens.stars}★ in ${F.floorById(r.opens.floor).name}`); if (r.opens?.amens) add("belltower", `Ring ${r.opens.amens} Amens`); }
  add("belltower", "Tap the big button to start."); add("candles", "Can you get the church ready?"); add("match", "Now tap another card to find its partner!"); add("match", "Blue and Red race on two boards!"); add("maps", "It takes up one cubic unit of space."); add("watch", "Friends and Martyrs.");
  for (const t of ["Someone is knocking at the convent gate!", "Blue keeps the left gate.", "Red keeps the right gate."]) add("porter", t);
  for (const p of (await import(R + "apps/porter/public/js/porters.js")).PORTERS ?? []) { add("porter", `${p.name}.`); if (p.opens) { const { stageById } = await import(R + "apps/porter/public/js/stages.js"); add("porter", `Get ${p.opens.stars} stars in ${stageById(p.opens.stage).name}.`); } }
  for (const t of ["Read the story.", "Tap any word to sound it out!"]) add("read", t);
  for (const t of ["The mean is what each one gets when everything is shared equally.", "Add the numbers, then divide by how many numbers there are.", "2 plus 4 plus 6 is 12.", "12 divided by 3 is 4.", "Answer multi-step fraction questions from stacked X marks on eighth- and quarter-inch line plots!", "Add the decimal prices together first, then find or build the exact change back!", "Use the conversion clue on each card to convert between feet, inches, meters, centimeters, hours, pounds, and liters!", "Big to small, multiply.", "Small to big, divide."]) add("measure", t);
  await b.close(); fs.writeFileSync(path.join(__dirname, "lines-menus.json"), JSON.stringify({ sentences: Object.fromEntries([...out].sort(([x], [y]) => x.localeCompare(y))) }, null, 1) + "\n");
  console.log("waiting for real letter recordings:", [...waits].join(" | "));
  console.log(out.size, "sentences", JSON.stringify(from), Math.round([...out.values()].join("").length / 1000), "thousand letters");
})();
