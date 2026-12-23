// Light (the missal page) or dark (candlelight): the device's own setting, unless the visitor chose one here.
// Loaded first, in the head, so a page never flashes the other look.
(function () {
  var want = null;
  try { want = localStorage.getItem("courses:theme"); } catch (e) {}
  if (want === "dark" || want === "light") document.documentElement.setAttribute("data-theme", want);
})();
