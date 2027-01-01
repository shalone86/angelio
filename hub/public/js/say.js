// 🔊 on a tile: the games' own voice (any app's /api/tts works through the hub), or the device voice.
let playing;
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-say]");
  if (!b) return;
  const text = b.dataset.say;
  try { playing?.pause(); speechSynthesis?.cancel(); } catch { /* ignore */ }
  b.classList.add("saying");
  const done = () => b.classList.remove("saying");
  try {
    const r = await fetch(`/snap/api/tts?${new URLSearchParams({ text, voice: "", v: "4" })}`);
    if (!r.ok) throw new Error("voice");
    playing = new Audio(URL.createObjectURL(await r.blob()));
    playing.onended = done;
    await playing.play();
  } catch {
    try { const u = new SpeechSynthesisUtterance(text); u.onend = done; speechSynthesis.speak(u); } catch { done(); }
  }
});
