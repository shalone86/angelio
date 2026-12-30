// Hands every block of microphone sound to the page, untouched.
class Rec extends AudioWorkletProcessor {
  process(inputs) { const c = inputs[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; }
}
registerProcessor("rec", Rec);
