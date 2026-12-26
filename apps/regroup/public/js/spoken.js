// Turn on-screen text into something nice to hear (pure, so it is tested in Node).
//   "$4.75 + $2.68" → "4 dollars and 75 cents plus 2 dollars and 68 cents"; "50,003" → "50003".
export function spoken(text) {
  return String(text)
    .replace(/<[^>]+>/g, "")
    .replace(/\p{Extended_Pictographic}|️/gu, "")
    .replace(/\$(\d[\d,]*)\.(\d\d)/g, (_, d, c) => {
      const dollars = d.replace(/,/g, "");
      const cents = Number(c);
      const dw = `${dollars} ${dollars === "1" ? "dollar" : "dollars"}`;
      if (dollars === "0" && cents) return `${cents} ${cents === 1 ? "cent" : "cents"}`;
      return cents ? `${dw} and ${cents} ${cents === 1 ? "cent" : "cents"}` : dw;
    })
    .replace(/\$(\d[\d,]*)/g, (_, d) => `${d.replace(/,/g, "")} dollars`)
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/(\d+)\.(\d+)/g, (_, i, f) => `${i} point ${f.split("").join(" ")}`)
    .replace(/\s*=\s*\?/g, " equals what?")
    .replace(/\s*−\s*/g, " minus ")
    .replace(/\s*\+\s*/g, " plus ")
    .replace(/\s*=\s*/g, " equals ")
    .replace(/[⬅➡]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
