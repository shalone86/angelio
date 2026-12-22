// A lesson's quiz: each question is answered once, on its own, and says right or "not quite" with the reason. When
// all are answered the score is kept in this browser (the same record js/site.js reads), and nowhere else.
(function () {
  "use strict";
  var KEY = "courses:v1", box = document.querySelector(".quiz");
  if (!box) return;
  var slug = box.getAttribute("data-quiz"), items = box.querySelectorAll("li[data-type]"), answered = 0, right = 0;
  // small differences in typing do not count: capitals, accents, punctuation, a leading "the"
  function plain(t) {
    t = String(t).toLowerCase();
    if (t.normalize) t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return t.replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an) /, "");
  }
  function done(li, ok, correct) {
    var said = li.querySelector(".said"), why = li.getAttribute("data-why");
    li.className = ok ? "right" : "wrong";
    said.textContent = (ok ? "Right. " : "Not quite. It is: " + correct + ". ") + why;
    said.hidden = false;
    answered++; if (ok) right++;
    if (answered < items.length) return;
    var score = box.querySelector(".score");
    score.textContent = right + " of " + items.length + " right the first time";
    score.hidden = false;
    var all = {};
    try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    all.done = all.done || {};
    var old = all.done[slug];
    if (!old || !old.total || right >= old.right) all.done[slug] = { at: new Date().toISOString().slice(0, 10), right: right, total: items.length };
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  }
  Array.prototype.forEach.call(items, function (li) {
    if (li.getAttribute("data-type") === "blank") {
      var accept = JSON.parse(li.getAttribute("data-accept")), form = li.querySelector("form"), input = form.querySelector("input");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (input.disabled || !plain(input.value)) return;
        input.disabled = true; form.querySelector("button").disabled = true;
        done(li, accept.some(function (a) { return plain(a) === plain(input.value); }), accept[0]);
      });
      return;
    }
    var options = li.querySelector(".options"), buttons = Array.prototype.slice.call(options.children), answer = li.getAttribute("data-answer");
    // the first choice is very often the right one as written, so the order is mixed
    if (li.getAttribute("data-type") === "choice") {
      for (var i = buttons.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = buttons[i]; buttons[i] = buttons[k]; buttons[k] = t; }
      buttons.forEach(function (b) { options.appendChild(b); });
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var correct = buttons.filter(function (x) { return x.getAttribute("data-value") === answer; })[0];
        buttons.forEach(function (x) { x.disabled = true; });
        correct.classList.add("is");
        if (b !== correct) b.classList.add("picked");
        done(li, b === correct, correct.textContent);
      });
    });
  });
})();
