// The Studio page (/studio/): the site's words, courses, lessons, quizzes and pictures, edited here and saved through
// /api/studio/ (worker/studio.js). Plain script: nothing is written inside the page, nothing comes from other sites.
(function () {
  "use strict";
  var KEY = "courses:studio-key", LIVE = "Saved. Live on the site in about a minute.";
  var main = document.getElementById("main"), tabs = document.getElementById("tabs");
  var key = "", all = null;                 // the key, and what the site has: { site, index, lessons, their versions }
  var editor = null;                        // the open editor, if any: { changes, saved, draft… }
  var shownHash = "";

  // ---------------------------------------------------------------- small helpers
  /** h("div", { class: "x", onclick: f }, child, "text") makes an element. */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value" || k === "checked") e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    [].slice.call(arguments, 2).flat(9).forEach(function (c) { if (c || c === 0) e.append(c); });
    return e;
  }
  var button = function (label, onclick, cls) { return h("button", { type: "button", class: cls, onclick: onclick }, label); };
  var field = function (label, control, hint) { return h("label", { class: "field" }, h("span", null, label), control, hint && h("small", null, hint)); };
  var input = function (value, oninput, attrs) { return h("input", Object.assign({ type: "text", value: value || "", oninput: function (e) { oninput(e.target.value); } }, attrs)); };
  var area = function (value, oninput) { return h("textarea", { rows: 3, value: value || "", oninput: function (e) { oninput(e.target.value); } }); };
  var check = function (label, on, onchange) { return h("label", { class: "check" }, h("input", { type: "checkbox", checked: !!on, onchange: function (e) { onchange(e.target.checked); } }), label); };
  var select = function (value, options, onchange) {
    var s = h("select", { onchange: function (e) { onchange(e.target.value); } }, options.map(function (o) { return h("option", { value: o[0] }, o[1]); }));
    s.value = value;
    return s;
  };
  /** Set a field, or take it away when it is emptied. */
  function put(obj, k, v) { if (v === "") delete obj[k]; else obj[k] = v; }
  function swap(list, i, by) { var j = i + by; if (j < 0 || j >= list.length) return false; var t = list[i]; list[i] = list[j]; list[j] = t; return true; }
  /** The ▲ ▼ ✕ buttons of a row in a list. */
  function movers(list, i, after, remove) {
    var up = button("▲", function () { if (swap(list, i, -1)) after(); }, "small"), down = button("▼", function () { if (swap(list, i, 1)) after(); }, "small");
    up.disabled = !i; down.disabled = i === list.length - 1;
    up.setAttribute("aria-label", "Move up"); down.setAttribute("aria-label", "Move down");
    var out = remove !== false && button("✕", function () { if (typeof remove === "function") remove(); else { list.splice(i, 1); after(); } }, "small");
    if (out) out.setAttribute("aria-label", "Remove");
    return h("span", { class: "movers" }, up, down, out);
  }
  function slugify(title, taken) {
    var base = String(title).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "new";
    var slug = base, n = 1;
    while (taken(slug)) slug = base + "-" + ++n;
    return slug;
  }
  var today = function () { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  var KIND = { lesson: "Lesson", course: "Long read", blog: "Blog" };
  var isGroup = function (slug) { return all.index.categories.some(function (c) { return c.slug === slug; }); };
  var topic = function (slug) { return all.index.topics.find(function (t) { return t.slug === slug; }); };
  var thumb = function (src) { return h("span", { class: "thumb" }, src && h("img", { src: src, alt: "", loading: "lazy" })); };

  // ---------------------------------------------------------------- talking to the server
  async function api(path, opts) {
    opts = opts || {};
    var r;
    try { r = await fetch("/api/studio" + path, Object.assign({}, opts, { headers: Object.assign({ "x-admin-key": key }, opts.headers) })); }
    catch (e) { throw new Error("No connection. Check the internet and try again."); }
    var j = await r.json().catch(function () { return {}; });
    if (r.status === 401) { askKey("That key isn't right."); throw new Error("That key isn't right."); }
    if (!r.ok) throw Object.assign(new Error(j.error || "Something went wrong (" + r.status + ")."), { status: r.status, errors: j.errors });
    return j;
  }
  var send = function (path, data) { return api(path, { method: "POST", headers: { "content-type": "application/json" }, body: data === undefined ? undefined : JSON.stringify(data) }); };
  var postQuery = function (kind, slug) { return "kind=" + kind + "&slug=" + encodeURIComponent(slug); };

  // ---------------------------------------------------------------- uploading (in 20 MB parts)
  var TYPE_OF = { mp4: "video/mp4", webm: "video/webm", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", pdf: "application/pdf" };
  async function upload(file, progress) {
    var type = TYPE_OF[file.name.split(".").pop().toLowerCase()] || file.type;
    var start = await send("/upload/start", { name: file.name, type: type });
    var q = "?key=" + encodeURIComponent(start.key) + "&uploadId=" + encodeURIComponent(start.uploadId), SIZE = 20 * 1024 * 1024, parts = [];
    try {
      for (var i = 0, n = 1; i < file.size || n === 1; i += SIZE, n++) {
        parts.push(await api("/upload/part" + q + "&n=" + n, { method: "PUT", body: file.slice(i, i + SIZE) }));
        progress(Math.min(1, (i + SIZE) / (file.size || 1)));
      }
      return (await send("/upload/done" + q, { parts: parts })).url;
    } catch (e) { send("/upload/abort" + q).catch(function () {}); throw e; }
  }
  /** A button that picks a file, sends it with a progress bar, and hands its address to done(). */
  function uploader(label, accept, done) {
    var file = h("input", { type: "file", accept: accept, hidden: true }), fill = h("i"), bar = h("div", { class: "prog", hidden: true }, fill), said = h("p", { class: "errors", role: "alert", hidden: true });
    var go = button(label, function () { file.click(); });
    file.addEventListener("change", async function () {
      var f = file.files[0];
      file.value = "";
      if (!f) return;
      go.disabled = true; bar.hidden = false; said.hidden = true; fill.style.width = "0";
      try { done(await upload(f, function (p) { fill.style.width = Math.round(p * 100) + "%"; })); }
      catch (e) { said.textContent = "The upload didn't work. " + e.message; said.hidden = false; }
      go.disabled = false; bar.hidden = true;
    });
    return h("div", { class: "upload" }, go, file, bar, said);
  }
  /** A picture that can be put in, replaced or (where optional) taken off. */
  function pictureField(label, obj, k, changed, optional) {
    var box = h("div", { class: "field" });
    (function draw() {
      box.replaceChildren(h("span", null, label));
      if (obj[k]) box.append(h("img", { class: "preview", src: obj[k], alt: "" }));
      box.append(h("div", { class: "row" },
        uploader(obj[k] ? "Replace picture" : "Upload a picture", "image/png,image/jpeg,image/webp,image/gif", function (url) { obj[k] = url; delete obj.width; delete obj.height; changed(); draw(); }),
        optional && obj[k] ? button("Take it off", function () { obj[k] = ""; changed(); draw(); }) : ""));
    })();
    return box;
  }

  // ---------------------------------------------------------------- saving
  /** The bar with Save at the bottom of an editor. `save` sends the changes; it throws if it can't. */
  function saveBar(save, view) {
    var said = h("div", { class: "said-save", role: "status" }), ed = { changes: 0, saved: 0 };
    var go = button("Save", async function () {
      var at = ed.changes;
      go.disabled = true; said.replaceChildren("Saving…");
      try {
        await save();
        ed.saved = at;
        said.replaceChildren(LIVE);
        go.disabled = false;
      } catch (e) {
        go.disabled = false;
        said.replaceChildren(h("div", { class: "errors" }, h("p", null, e.message), e.errors && h("ul", null, e.errors.map(function (x) { return h("li", null, x); })),
          e.status === 409 && button("Reload", function () { ed.saved = ed.changes; location.reload(); })));
      }
    }, "main");
    ed.changed = function () { ed.changes++; if (go.disabled === false) said.replaceChildren("Not saved yet."); };
    ed.dirty = function () { return ed.changes !== ed.saved; };
    ed.bar = h("div", { class: "savebar" }, said, h("div", { class: "row" }, go, view && h("a", { class: "view", href: view, target: "_blank", rel: "noopener" }, "View on the site")));
    return ed;
  }
  var unsaved = function () { return editor && editor.dirty(); };
  var leave = function () { return !unsaved() || confirm("You have changes that aren't saved. Leave without saving?"); };
  window.addEventListener("beforeunload", function (e) { if (unsaved()) { e.preventDefault(); e.returnValue = ""; } });

  // ---------------------------------------------------------------- words with bold, italic and links
  var escHtml = function (t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\u00a0/g, "&nbsp;"); };
  var goodHref = function (u) { return /^(https?:\/\/|mailto:|\/(?![\/\\])|#)/.test(u); };
  /** The box's contents as the little markup the site allows. */
  function toHtml(box) {
    var out = "";
    (function walk(node) {
      node.childNodes.forEach(function (c) {
        if (c.nodeType === 3) { out += escHtml(c.nodeValue); return; }
        if (c.nodeType !== 1) return;
        var tag = c.nodeName.toLowerCase();
        if (tag === "br") { out += "<br>"; return; }
        if (tag === "div" || tag === "p") { if (out && !/<br>$/.test(out)) out += "<br>"; walk(c); out += "<br>"; return; }
        var href = tag === "a" ? c.getAttribute("href") || "" : "";
        var keep = /^(strong|b|em|i|u|s|sup|sub|code)$/.test(tag) || (tag === "a" && goodHref(href));
        if (keep) out += tag === "a" ? '<a href="' + href.replace(/&/g, "&amp;").replace(/"/g, "%22").replace(/</g, "%3C").replace(/>/g, "%3E") + '">' : "<" + tag + ">";
        walk(c);
        if (keep) out += "</" + tag + ">";
      });
    })(box);
    return out.replace(/(<br>)+$/, "");
  }
  function addLink() {
    var sel = getSelection(), range = sel.rangeCount && sel.getRangeAt(0).cloneRange();
    var url = (prompt("The link's address (https://…)") || "").trim();
    if (!url || !range) return;
    if (!goodHref(url)) url = "https://" + url;
    sel.removeAllRanges(); sel.addRange(range);
    if (range.collapsed) document.execCommand("insertHTML", false, '<a href="' + escHtml(url).replace(/"/g, "%22") + '">' + escHtml(url) + "</a>");
    else document.execCommand("createLink", false, url);
  }
  /** A box for words. Its stored html is only written again once he changes it. */
  function rich(html, onchange, label) {
    var box = h("div", { class: "rich", contenteditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": label || "Words" });
    box.innerHTML = html || "";                                             // already checked by the server
    var changed = function () { onchange(toHtml(box)); };
    box.addEventListener("input", changed);
    box.addEventListener("paste", function (e) { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
    box.addEventListener("drop", function (e) { e.preventDefault(); });
    var tool = function (face, name, run) {
      var b = button(face, function () { box.focus(); document.execCommand("styleWithCSS", false, false); run(); changed(); }, "small");
      b.setAttribute("aria-label", name);
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keeps what he selected
      return b;
    };
    return h("div", { class: "richwrap" }, h("div", { class: "tools" },
      tool(h("b", null, "B"), "Bold", function () { document.execCommand("bold"); }),
      tool(h("i", null, "I"), "Italic", function () { document.execCommand("italic"); }),
      tool("Link", "Link", addLink)), box);
  }

  // ---------------------------------------------------------------- the words, as blocks
  var NAMES = { p: "Paragraph", h: "Heading", list: "List", quote: "Quote", callout: "Note", img: "Picture", video: "Video", audio: "Sound", embed: "Outside video", bookmark: "Link card", toggle: "Fold-out", hr: "Line", product: "Product box" };
  var youtubeId = function (u) { var m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/.exec(u); return m && m[1]; };
  var youtube = function (id) { return "https://www.youtube-nocookie.com/embed/" + id; };

  function blockEditor(list, changed, depth) {
    var box = h("div", { class: "blocks" }), openAt = -1;
    var redo = function () { changed(); draw(); };
    var insert = function (at, block) { list.splice(at, 0, block); openAt = -1; redo(); };
    function adder(at) {
      if (openAt !== at) return button("+ Add", function () { openAt = at; draw(); }, "add");
      var say = h("p", { class: "errors", hidden: true });
      var simple = function (name, make) { return button(name, function () { insert(at, make()); }); };
      var yt = input("", function () {}, { placeholder: "https://youtu.be/…", "aria-label": "YouTube address" });
      return h("div", { class: "chooser" },
        h("div", { class: "row" },
          simple("Paragraph", function () { return { t: "p", html: "" }; }),
          simple("Heading", function () { return { t: "h", level: 2, text: "" }; }),
          simple("List", function () { return { t: "list", ordered: false, items: [""] }; }),
          simple("Quote", function () { return { t: "quote", html: "" }; }),
          simple("Note", function () { return { t: "callout", html: "" }; }),
          simple("Link card", function () { return { t: "bookmark", url: "", title: "" }; }),
          depth < 3 && simple("Fold-out", function () { return { t: "toggle", title: "", blocks: [] }; }),
          simple("Line", function () { return { t: "hr" }; })),
        h("div", { class: "row" },
          uploader("Picture (upload)", "image/png,image/jpeg,image/webp,image/gif", function (url) { insert(at, { t: "img", src: url, alt: "" }); }),
          uploader("Video (upload MP4)", "video/mp4,video/webm", function (url) { insert(at, { t: "video", src: url }); }),
          uploader("Sound (upload)", "audio/mpeg,audio/mp4,audio/wav,.mp3,.m4a,.wav", function (url) { insert(at, { t: "audio", src: url }); })),
        h("div", { class: "row" }, yt, button("Add YouTube video", function () {
          var id = youtubeId(yt.value);
          if (id) insert(at, { t: "embed", host: "youtube", src: youtube(id) });
          else { say.textContent = "That doesn't look like a YouTube address."; say.hidden = false; }
        })), say,
        button("Close", function () { openAt = -1; draw(); }, "quiet"));
    }
    function body(b) {
      var text = function (label, k, keepEmpty) { return field(label, input(b[k], function (v) { if (keepEmpty) b[k] = v; else put(b, k, v); changed(); })); };
      switch (b.t) {
        case "p": case "quote": case "callout": return rich(b.html, function (v) { b.html = v; changed(); }, NAMES[b.t]);
        case "h": return [text("Heading", "text", true), field("Size", select(String(b.level), [["2", "Big"], ["3", "Smaller"]].concat(b.level === 4 ? [["4", "Smallest"]] : []), function (v) { b.level = +v; changed(); }))];
        case "list": return [
          check("Numbered", b.ordered, function (v) { b.ordered = v; changed(); }),
          b.items.map(function (item, i) { return h("div", { class: "item" }, rich(item, function (v) { b.items[i] = v; changed(); }, "Line " + (i + 1)), movers(b.items, i, redo)); }),
          button("+ Add a line", function () { b.items.push(""); redo(); })];
        case "img": return [pictureField("Picture", b, "src", changed), text("What it shows (for people who can't see it)", "alt", true),
          field("Caption", rich(b.caption, function (v) { put(b, "caption", v); changed(); }, "Caption"))];
        case "video": return [h("video", { controls: true, preload: "none", src: b.src, poster: b.poster }),
          uploader("Replace video", "video/mp4,video/webm", function (url) { b.src = url; redo(); }),
          pictureField("Picture shown before it plays", b, "poster", function () { if (!b.poster) delete b.poster; changed(); }, true)];
        case "audio": return [text("Title", "title"), h("audio", { controls: true, preload: "none", src: b.src }),
          uploader("Replace sound", "audio/mpeg,audio/mp4,audio/wav,.mp3,.m4a,.wav", function (url) { b.src = url; delete b.seconds; redo(); })];
        case "embed": return [text("Title", "title"), field("Address", input(b.src, function (v) {
          var id = youtubeId(v);
          b.src = id ? youtube(id) : v.trim();
          if (id) b.host = "youtube";
          changed();
        }), "A YouTube address can be pasted here.")];
        case "bookmark": return [text("Address", "url", true), text("Title", "title", true), text("Description", "about"), text("By", "by")];
        case "toggle": return [text("Title", "title", true), blockEditor(b.blocks, changed, depth + 1)];
        case "product": return [text("Title", "title", true), pictureField("Picture", b, "image", function () { if (!b.image) delete b.image; changed(); }, true),
          b.html !== undefined && field("Words", rich(b.html, function (v) { b.html = v; changed(); }, "Words")),
          b.blocks && blockEditor(b.blocks, changed, depth + 1), text("Button goes to", "url"), text("Button says", "button")];
        default: return "";
      }
    }
    function draw() {
      box.replaceChildren();
      list.forEach(function (b, i) {
        box.append(adder(i), h("div", { class: "block" }, h("div", { class: "head" }, h("strong", null, NAMES[b.t] || b.t), movers(list, i, redo)), body(b)));
      });
      box.append(adder(list.length));
    }
    draw();
    return box;
  }

  // ---------------------------------------------------------------- the quiz
  function quizEditor(post, changed) {
    var box = h("div", { class: "questions" });
    var redo = function () { changed(); draw(); };
    function answers(q, name) {
      if (q.type === "truefalse") return [true, false].map(function (v) {
        return h("label", { class: "check" }, h("input", { type: "radio", name: name, checked: q.answer === v, onchange: function () { q.answer = v; changed(); } }), v ? "True" : "False");
      });
      var list = q.type === "choice" ? q.options : q.accept;
      return [h("small", null, q.type === "choice" ? "Mark the right answer." : "Every answer that counts as right, one per line."),
        list.map(function (o, i) {
          var out = button("✕", function () {
            list.splice(i, 1);
            if (q.type === "choice") { if (q.answer > i) q.answer--; else if (q.answer === i) q.answer = 0; }
            redo();
          }, "small");
          out.setAttribute("aria-label", "Remove this answer");
          out.disabled = list.length <= (q.type === "choice" ? 2 : 1);
          return h("div", { class: "option" },
            q.type === "choice" && h("input", { type: "radio", name: name, checked: q.answer === i, "aria-label": "Right answer " + (i + 1), onchange: function () { q.answer = i; changed(); } }),
            input(o, function (v) { list[i] = v; changed(); }, { "aria-label": "Answer " + (i + 1) }), out);
        }),
        button("+ Add an answer", function () { list.push(""); redo(); })];
    }
    function retype(q, type) {
      var next = { type: type, question: q.question };
      if (type === "choice") { next.options = ["", ""]; next.answer = 0; } else if (type === "truefalse") next.answer = true; else next.accept = [""];
      next.why = q.why;
      return next;
    }
    function draw() {
      var list = post.quiz ? post.quiz.questions : [];
      box.replaceChildren.apply(box, list.map(function (q, i) {
        return h("div", { class: "block" },
          h("div", { class: "head" }, h("strong", null, "Question " + (i + 1)), movers(list, i, redo, function () { list.splice(i, 1); if (!list.length) post.quiz = null; redo(); })),
          field("Kind", select(q.type, [["choice", "Choice"], ["truefalse", "True or false"], ["blank", "Fill in the blank"]], function (v) { list[i] = retype(q, v); redo(); })),
          field("The question", area(q.question, function (v) { q.question = v; changed(); })),
          answers(q, "right-" + i),
          field("Why (shown after answering)", area(q.why, function (v) { q.why = v; changed(); })));
      }).concat(button("+ Add a question", function () {
        if (!post.quiz) post.quiz = { questions: [] };
        post.quiz.questions.push({ type: "choice", question: "", options: ["", ""], answer: 0, why: "" });
        redo();
      })));
    }
    draw();
    return box;
  }

  // ---------------------------------------------------------------- front page
  function frontPage() {
    var site = structuredClone(all.site);
    editor = saveBar(async function () {
      var r = await send("/site?base=" + encodeURIComponent(all.siteVersion), site);
      all.site = structuredClone(site); all.siteVersion = r.version;
    }, "/");
    main.append(h("h1", null, "Front page"),
      field("Title", input(site.title, function (v) { site.title = v; editor.changed(); })),
      field("The line under it", area(site.lead, function (v) { site.lead = v; editor.changed(); })),
      editor.bar);
  }

  // ---------------------------------------------------------------- courses
  function courseRow(href, image, title, meta, hidden, move) {
    return h("li", { class: "line" }, h("a", { href: href }, thumb(image), h("span", null, h("span", { class: "name" }, title), h("span", { class: "meta" }, meta, hidden && h("em", { class: "tag" }, "hidden")))), move);
  }
  var lessonsIn = function (n) { return n === 1 ? "1 lesson" : n + " lessons"; };

  function courseList() {
    var site = structuredClone(all.site), index = structuredClone(all.index), siteTouched = false, indexTouched = false;
    var order = index.order.concat(index.topics.map(function (t) { return t.slug; }).filter(function (s) { return index.order.indexOf(s) < 0; })).filter(function (s) { return !isGroup(s); });
    editor = saveBar(async function () {
      if (siteTouched) { var a = await send("/site?base=" + encodeURIComponent(all.siteVersion), site); all.site = structuredClone(site); all.siteVersion = a.version; siteTouched = false; }
      if (indexTouched) { var b = await send("/index?base=" + encodeURIComponent(all.indexVersion), index); all.index = structuredClone(index); all.indexVersion = b.version; indexTouched = false; }
    }, "/courses/");
    var list = h("ul", { class: "lines" });
    function draw() {
      list.replaceChildren.apply(list, site.courses.map(function (c, i) {
        var n = all.lessons.filter(function (l) { return l.courseSlug === c.slug; }).length;
        return courseRow("#courses/3d:" + c.slug, c.image, c.title, lessonsIn(n) + " · 3D lessons", false,
          movers(site.courses, i, function () { siteTouched = true; editor.changed(); draw(); }, false));
      }).concat(order.map(function (slug, i) {
        var t = index.topics.find(function (x) { return x.slug === slug; });
        return courseRow("#courses/" + slug, t.image, t.title, lessonsIn(t.items.length), t.hidden,
          movers(order, i, function () { index.order = order.slice(); indexTouched = true; editor.changed(); draw(); }, false));
      })));
    }
    draw();
    main.append(h("h1", null, "Courses"), h("div", { class: "row" }, h("a", { class: "button", href: "#courses/new" }, "+ New course")), list,
      h("h2", null, "Groups"),
      h("ul", { class: "lines" }, index.categories.map(function (c) { var t = topic(c.slug); return courseRow("#courses/group:" + c.slug, t && t.image, c.title, c.list.length + " in it"); })),
      editor.bar);
  }

  function threeDCourse(slug) {
    var site = structuredClone(all.site), c = site.courses.find(function (x) { return x.slug === slug; });
    if (!c) return gone();
    editor = saveBar(async function () {
      var r = await send("/site?base=" + encodeURIComponent(all.siteVersion), site);
      all.site = structuredClone(site); all.siteVersion = r.version;
    }, "/topic/" + slug + "/");
    main.append(back("#courses", "Courses"), h("h1", null, "3D course"), h("p", { class: "meta" }, "Its lessons come from the Lesson Studio."),
      field("Title", input(c.title, function (v) { c.title = v; editor.changed(); })),
      pictureField("Picture", c, "image", function () { if (!c.image) delete c.image; editor.changed(); }, true),
      editor.bar);
  }

  function groupEditor(slug) {
    var index = structuredClone(all.index), c = index.categories.find(function (x) { return x.slug === slug; });
    if (!c) return gone();
    var t = index.topics.find(function (x) { return x.slug === slug; });
    editor = saveBar(async function () {
      var r = await send("/index?base=" + encodeURIComponent(all.indexVersion), index);
      all.index = structuredClone(index); all.indexVersion = r.version;
    }, "/topic/" + slug + "/");
    main.append(back("#courses", "Courses"), h("h1", null, "Group"), h("p", { class: "meta" }, "Put a course in this group from the course's own page."),
      field("Title", input(c.title, function (v) { c.title = v; if (t) t.title = v; editor.changed(); })),
      t ? field("Description", area(t.about, function (v) { t.about = v; editor.changed(); })) : "",
      t ? pictureField("Picture", t, "image", editor.changed, true) : "",
      editor.bar);
  }

  /** A course: an old one by its web name, or a new one (slug "") that is not stored until Save. */
  function courseEditor(slug) {
    var index = structuredClone(all.index), isNew = !slug;
    var t = isNew ? { slug: "", title: "", about: "", image: "", updated: today(), categories: [], items: [] } : index.topics.find(function (x) { return x.slug === slug; });
    if (!t) return gone();
    var view = h("a", { class: "view", target: "_blank", rel: "noopener" }, "View on the site"), groups = {};   // groups he ticked or unticked
    editor = saveBar(async function () {
      if (isNew) {
        if (!t.title.trim()) throw new Error("Give the course a title first.");
        if (!t.slug) t.slug = slugify(t.title, function (s) { return all.index.topics.concat(all.site.courses).some(function (x) { return x.slug === s; }); });
        if (index.topics.indexOf(t) < 0) { index.topics.push(t); index.order.push(t.slug); }
      }
      index.categories.forEach(function (c) {
        if (!Object.hasOwn(groups, c.slug)) return;
        c.list = c.list.filter(function (x) { return !(x.kind === "topic" && x.slug === t.slug); });
        if (groups[c.slug]) c.list.push({ kind: "topic", slug: t.slug });
      });
      var r = await send("/index?base=" + encodeURIComponent(all.indexVersion), index);
      all.index = structuredClone(index); all.indexVersion = r.version;
      view.href = "/topic/" + t.slug + "/";
      if (isNew) { isNew = false; shownHash = "#courses/" + t.slug; history.replaceState(null, "", shownHash); editor.bar.querySelector(".row").append(view); }
    }, isNew ? "" : "/topic/" + slug + "/");

    var items = h("ul", { class: "lines" }), results = h("ul", { class: "lines" });
    var drawItems = function () {
      items.replaceChildren.apply(items, t.items.map(function (x, i) {
        var hidden = index.posts[x.kind][x.slug] && index.posts[x.kind][x.slug].hidden;
        return h("li", { class: "line" }, h("a", { href: "#lessons/" + x.kind + "/" + x.slug }, h("span", null, h("span", { class: "name" }, x.title), h("span", { class: "meta" }, KIND[x.kind], hidden && h("em", { class: "tag" }, "hidden")))),
          movers(t.items, i, function () { editor.changed(); drawItems(); }));
      }));
    };
    var search = input("", function (q) {
      var words = q.trim().toLowerCase();
      results.replaceChildren.apply(results, words ? everyPost(index).filter(function (p) {
        return p.title.toLowerCase().indexOf(words) >= 0 && !t.items.some(function (x) { return x.kind === p.kind && x.slug === p.slug; });
      }).slice(0, 8).map(function (p) {
        return h("li", { class: "line" }, button(p.title + " · " + KIND[p.kind], function () {
          t.items.push({ kind: p.kind, slug: p.slug, title: p.title });
          editor.changed(); drawItems(); search.value = ""; results.replaceChildren();
        }, "pick"));
      }) : []);
    }, { type: "search", placeholder: "Search by title", "aria-label": "Add a lesson" });
    drawItems();

    main.append(back("#courses", "Courses"), h("h1", null, isNew ? "New course" : "Course"),
      isNew ? h("p", { class: "meta" }, "It shows in the list of courses once it has a lesson.") : "",
      field("Title", input(t.title, function (v) { t.title = v; editor.changed(); })),
      field("Description", area(t.about, function (v) { t.about = v; editor.changed(); })),
      pictureField("Picture", t, "image", editor.changed, true),
      check("Hidden (nobody can see this course)", t.hidden, function (v) { if (v) t.hidden = true; else delete t.hidden; editor.changed(); }),
      h("fieldset", null, h("legend", null, "Groups it is in"), index.categories.map(function (c) {
        var listed = c.list.some(function (x) { return x.kind === "topic" && x.slug === t.slug; });
        return check(c.title, t.categories.indexOf(c.slug) >= 0 || listed, function (on) {
          t.categories = t.categories.filter(function (x) { return x !== c.slug; });
          if (on) t.categories.push(c.slug);
          groups[c.slug] = on;
          editor.changed();
        });
      })),
      h("h2", null, "Lessons"), items, field("Add a lesson", search), results,
      editor.bar);
  }

  // ---------------------------------------------------------------- lessons and pages
  function everyPost(index) {
    return ["lesson", "course", "blog"].flatMap(function (kind) {
      return Object.keys(index.posts[kind]).map(function (slug) { return Object.assign({ kind: kind, slug: slug }, index.posts[kind][slug]); });
    }).sort(function (a, b) { return b.date.localeCompare(a.date) || a.title.localeCompare(b.title); });
  }
  var query = "";
  function lessonList() {
    var posts = everyPost(all.index), list = h("ul", { class: "lines" }), count = h("p", { class: "meta" });
    var draw = function () {
      var words = query.trim().toLowerCase();
      var found = posts.filter(function (p) { var c = topic(p.topic); return (p.title + " " + (c ? c.title : "") + " " + KIND[p.kind]).toLowerCase().indexOf(words) >= 0; });
      count.textContent = found.length + " of " + posts.length;
      list.replaceChildren.apply(list, found.map(function (p) {
        var c = topic(p.topic);
        return h("li", { class: "line" }, h("a", { href: "#lessons/" + p.kind + "/" + p.slug }, h("span", null, h("span", { class: "name" }, p.title),
          h("span", { class: "meta" }, (c ? c.title + " · " : "") + KIND[p.kind], p.hidden && h("em", { class: "tag" }, "hidden")))));
      }));
    };
    main.append(h("h1", null, "Lessons"), h("div", { class: "row" }, h("a", { class: "button", href: "#lessons/new" }, "+ New lesson")),
      field("Search", input(query, function (v) { query = v; draw(); }, { type: "search" })), count, list);
    draw();
  }

  function pageList() {
    main.append(h("h1", null, "Pages"), h("ul", { class: "lines" }, all.index.pages.map(function (p) {
      return h("li", { class: "line" }, h("a", { href: "#pages/" + p.slug }, h("span", null, h("span", { class: "name" }, p.title), h("span", { class: "meta" }, "/" + p.slug + "/"))));
    })));
  }

  /** A lesson, long read, blog post or plain page. slug "" is a new lesson, not stored until Save. */
  async function postEditor(kind, slug) {
    var isNew = !slug, isPage = kind === "page", post, version = "new", hash = shownHash;
    if (isNew) post = { slug: "", title: "", topic: "", date: today(), image: "", about: "", blocks: [{ t: "p", html: "" }], quiz: null };
    else {
      main.append(h("p", { class: "meta" }, "Loading…"));
      var got = await api("/post?" + postQuery(kind, slug));
      if (shownHash !== hash) return;                                       // he has gone elsewhere meanwhile
      post = got.post; version = got.version;
    }
    var listed = !isNew && !isPage && all.index.posts[kind][slug], hidden = !!(listed && listed.hidden), wasHidden = hidden;
    var path = function () { return isPage ? "/" + post.slug + "/" : "/" + kind + "/" + post.slug + "/"; };
    var view = h("a", { class: "view", target: "_blank", rel: "noopener" }, "View on the site");
    editor = saveBar(async function () {
      if (isNew) {
        if (!post.title.trim()) throw new Error("Give it a title first.");
        post.slug = slugify(post.title, function (s) { return ["lesson", "course", "blog"].some(function (k) { return Object.hasOwn(all.index.posts[k], s); }) || all.lessons.some(function (l) { return l.slug === s; }); });
      }
      var r = await send("/post?" + postQuery(kind, post.slug) + "&base=" + encodeURIComponent(version), post);
      version = r.version; all.index = r.index; all.indexVersion = r.indexVersion;
      if (hidden !== wasHidden) {
        var x = await send("/hide?" + postQuery(kind, post.slug) + "&hidden=" + hidden);
        all.index = x.index; all.indexVersion = x.indexVersion; wasHidden = hidden;
      }
      view.href = path();
      if (isNew) { isNew = false; shownHash = "#lessons/" + kind + "/" + post.slug; history.replaceState(null, "", shownHash); editor.bar.querySelector(".row").append(view); }
    }, isNew ? "" : path());

    var form = h("div");
    var courses = all.index.topics.filter(function (t) { return !isGroup(t.slug); }).map(function (t) { return [t.slug, t.title]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); });
    function draw() {
      var changed = editor.changed, choices = [["", "(none)"]].concat(courses);
      if (post.topic && !courses.some(function (c) { return c[0] === post.topic; })) choices.push([post.topic, post.topic]);
      form.replaceChildren();
      form.append(field("Title", input(post.title, function (v) { post.title = v; changed(); })));
      if (!isPage) form.append(
        field("Description", area(post.about, function (v) { post.about = v; changed(); })),
        field("Date", input(post.date, function (v) { post.date = v; changed(); }, { type: "date" })),
        field("Course", select(post.topic, choices, function (v) { post.topic = v; changed(); }), "A new course gets it at the end of its list. To take it out of another one, open that course."),
        pictureField("Picture", post, "image", changed, true),
        check("Hidden (nobody can see it)", hidden, function (v) { hidden = v; changed(); }));
      form.append(h("h2", null, "The words"), blockEditor(post.blocks, changed, 1));
      if (!isPage) form.append(h("h2", null, "The quiz"), quizEditor(post, changed));
    }
    draw();

    var versions = h("ul", { class: "lines" });
    var older = button("Older versions", async function () {
      var doc = "post/" + kind + "/" + post.slug;
      try {
        var list = (await api("/history?doc=" + encodeURIComponent(doc))).versions;
        versions.replaceChildren.apply(versions, list.length ? list.map(function (v) {
          return h("li", { class: "line" }, h("span", null, "Saved over on " + new Date(v.at).toLocaleString()), button("Bring back", async function () {
            if (editor.dirty() && !confirm("Replace your unsaved changes with this older version?")) return;
            try {
              post = await api("/version?doc=" + encodeURIComponent(doc) + "&key=" + encodeURIComponent(v.key));
              draw(); editor.changed();
              versions.replaceChildren(h("li", null, "Brought back. Press Save to put it on the site."));
            } catch (e) { versions.replaceChildren(h("li", { class: "errors" }, e.message)); }
          }));
        }) : [h("li", null, "No older versions yet.")]);
      } catch (e) { versions.replaceChildren(h("li", { class: "errors" }, e.message)); }
    });

    main.replaceChildren(back(isPage ? "#pages" : "#lessons", isPage ? "Pages" : "Lessons"),
      h("h1", null, isNew ? "New lesson" : isPage ? "Page" : KIND[kind]), form,
      isNew ? "" : h("div", { class: "older" }, older, versions), editor.bar);
  }

  // ---------------------------------------------------------------- which screen (kept in the address, after #)
  var back = function (href, label) { return h("p", { class: "crumbs" }, h("a", { href: href }, "‹ " + label)); };
  var gone = function () { main.append(h("p", null, "That isn't here any more.")); };
  async function show() {
    var hash = location.hash || "#front", parts = hash.slice(1).split("/"), tab = parts[0], name = parts.slice(1);
    shownHash = location.hash; editor = null;
    main.replaceChildren();
    tabs.querySelectorAll("a").forEach(function (a) { if (a.getAttribute("href") === "#" + tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
    try {
      if (tab === "courses") {
        var n = name[0] || "";
        if (!n) courseList();
        else if (n === "new") courseEditor("");
        else if (n.indexOf("3d:") === 0) threeDCourse(n.slice(3));
        else if (n.indexOf("group:") === 0) groupEditor(n.slice(6));
        else courseEditor(n);
      } else if (tab === "lessons") {
        if (name[0] === "new") await postEditor("lesson", "");
        else if (name[1]) await postEditor(name[0], name[1]);
        else lessonList();
      } else if (tab === "pages") {
        if (name[0]) await postEditor("page", name[0]); else pageList();
      } else frontPage();
    } catch (e) { main.replaceChildren(h("p", { class: "errors" }, e.message)); }
  }
  window.addEventListener("hashchange", function () {
    if (!all || location.hash === shownHash) return;
    if (!leave()) { history.replaceState(null, "", shownHash || "#front"); return; }
    show();
  });

  // ---------------------------------------------------------------- the key, and starting
  function askKey(message) {
    if (main.querySelector(".keybox")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    var typed = input("", function () {}, { type: "password", autocomplete: "current-password", "aria-label": "Your Studio key" });
    var go = function () {
      key = typed.value.trim();
      if (!key) return;
      try { localStorage.setItem(KEY, key); } catch (e) {}
      box.remove();
      if (all) [].forEach.call(main.children, function (c) { c.hidden = false; }); else start();   // unsaved work is still there
    };
    typed.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    var box = h("div", { class: "keybox block" }, h("h1", null, "Your Studio key"), h("p", { class: "meta" }, "The same one as your Angelio Studio."),
      message && h("p", { class: "errors" }, message), typed, button("Open the Studio", go, "main"));
    if (!all) main.replaceChildren(); else [].forEach.call(main.children, function (c) { c.hidden = true; });
    main.append(box);
    typed.focus();
  }
  async function start() {
    main.replaceChildren(h("p", { class: "meta" }, "Loading…"));
    try { all = await api("/all"); }
    catch (e) { if (!main.querySelector(".keybox")) main.replaceChildren(h("p", { class: "errors" }, e.message), button("Try again", start)); return; }
    tabs.hidden = false;
    show();
  }
  try { key = localStorage.getItem(KEY) || ""; } catch (e) {}
  if (key) start(); else askKey("");
})();
