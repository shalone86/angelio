// Hands the page what the microphone hears, with the exact moment of each piece on the page's sound clock
// (so a take lines up with the guide to the sample). Used by the Studio's Hymns page.
class TakeRec extends AudioWorkletProcessor {
  process(inputs) {
    const ch = inputs[0];
    if (ch?.length) {
      const n = ch[0].length, mono = new Float32Array(n);
      for (const c of ch) for (let i = 0; i < n; i++) mono[i] += c[i] / ch.length;
      this.port.postMessage({ frame: currentFrame, data: mono }, [mono.buffer]);
    }
    return true;
  }
}
registerProcessor("take-rec", TakeRec);
