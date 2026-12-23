// The site's few moving parts: the light / dark button, the lesson that plays in its page, and "what I have finished",
// which is kept in this browser only (nothing about a visitor goes to a server).
(function () {
  "use strict";
  var KEY = "courses:v1", root = document.documentElement;
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  // light / dark
  var btn = document.getElementById("theme"), dark = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function isDark() { var t = root.getAttribute("data-theme"); return t ? t === "dark" : !!(dark && dark.matches); }
  function label() { btn.textContent = isDark() ? "Light" : "Dark"; btn.setAttribute("aria-label", isDark() ? "Light look" : "Dark look"); }
  if (btn) {
    btn.hidden = false; label();
    btn.addEventListener("click", function () {
      var to = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", to);
      try { localStorage.setItem("courses:theme", to); } catch (e) {}
      label();
    });
    if (dark && dark.addEventListener) dark.addEventListener("change", label);
  }

  // a video from another service: nothing of theirs is loaded until the tap
  Array.prototype.forEach.call(document.querySelectorAll("a[data-embed]"), function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var f = document.createElement("iframe"), src = a.getAttribute("href");
      f.src = src + (/youtube-nocookie/.test(src) ? "?autoplay=1" : "");
      f.title = a.getAttribute("data-title");
      f.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
      f.allowFullscreen = true;
      a.parentNode.replaceChild(f, a);
      f.focus();
    });
  });

  // what I have finished: a mark on each lesson done, one line on the front page, and the list on My learning
  var mine = read().done || {};
  var post = document.querySelector("[data-mark]");
  if (post && mine[post.getAttribute("data-mark")]) post.hidden = false;
  var cards = document.querySelectorAll("[data-slug]");
  for (var i = 0; i < cards.length; i++) {
    var d = mine[cards[i].getAttribute("data-slug")], m = cards[i].querySelector(".done");
    if (d && m) m.hidden = false;
    var score = d && cards[i].querySelector(".score-of");
    if (score) {
      cards[i].hidden = false; document.getElementById("nothing").hidden = true;
      score.textContent = d.total ? d.right + " of " + d.total + " right" : "done";
    }
  }
  var line = document.getElementById("mine"), n = Object.keys(mine).length;
  if (line && n) {
    var best = null;
    for (var k in mine) if (mine[k].total && (!best || mine[k].right / mine[k].total > best.right / best.total)) best = mine[k];
    line.textContent = (n === 1 ? "1 lesson finished" : n + " lessons finished") + (best ? " · best " + best.right + " of " + best.total : "") + (document.getElementById("learned") ? "" : " · saved in this browser only");
    line.hidden = false;
  }

  // the lesson: the first tap puts the player in the page and starts it
  var slug = document.body.getAttribute("data-lesson"), box = document.getElementById("player"), shot = box && box.querySelector("a.shot");
  if (!slug || !shot) return;
  var result = document.getElementById("result"), frame = null, started = false, shown = false;
  // The picture stays, with a turning ring, until the player has loaded: no empty dark box in between.
  function show() {
    if (shown || !frame) return;
    shown = true;
    if (shot.parentNode) shot.parentNode.removeChild(shot);
    frame.classList.remove("wait"); box.classList.add("on");
  }
  function showResult(d) {
    if (!result || !d) return;
    result.textContent = d.total ? "Finished: " + d.right + " of " + d.total + " right the first time." : "Finished.";
    result.hidden = false;
  }
  showResult(mine[slug]);
  shot.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;                 // a new tab is still theirs to open
    e.preventDefault();
    frame = document.createElement("iframe");
    frame.src = shot.getAttribute("href");
    frame.title = shot.getAttribute("aria-label").replace(/^Play the lesson: /, "");
    frame.allow = "autoplay; fullscreen";
    frame.style.height = Math.round(box.clientWidth * 9 / 16 + 150) + "px";
    frame.className = "wait";
    shot.classList.add("wait"); shot.setAttribute("aria-busy", "true"); shot.removeAttribute("href");
    box.appendChild(frame);
    setTimeout(show, 20000);                                           // whatever happens, the player is not kept hidden
  }, { once: true });
  window.addEventListener("message", function (e) {
    if (!frame || e.origin !== location.origin || e.source !== frame.contentWindow || !e.data || typeof e.data.three !== "string") return;
    var d = e.data;
    if (d.three === "size" && isFinite(d.h)) {
      frame.style.height = Math.min(2000, Math.max(200, Math.ceil(d.h))) + "px";
      if (!started) {                                                  // the tap that opened it also starts it, where the browser lets it
        var big = null; try { big = frame.contentDocument.getElementById("bigplay"); } catch (x) {}
        if (big && frame.contentWindow.LessonPlayer) { started = true; big.click(); show(); }
      }
    }
    if (d.three === "end") {
      var all = read(); all.done = all.done || {};
      var total = Math.max(0, d.total | 0), right = Math.max(0, Math.min(total, d.right | 0)), old = all.done[slug];
      if (!old || !old.total || right >= old.right) all.done[slug] = { at: new Date().toISOString().slice(0, 10), right: right, total: total };
      save(all); showResult(all.done[slug]);
    }
    if (d.three === "error") { show(); if (result) { result.textContent = String(d.message || "This lesson couldn't load."); result.hidden = false; } }
  });
})();
