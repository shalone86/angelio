// the two hosts he picked, as they are in the library (host-dad, host-mom); the eight choices of the first round are on the first version of his page
import { figureCells } from "../../../scripts/three.mjs";
export const DAD = { hair: "#0e0c0d", eyes: "#120d0b", skin: "#94694e" }, MOM = { hair: "#1b1719", eyes: "#120d0b", skin: "#bd9068" };
const one = (id, name, about, look, fig) => ({ id, name, about, look, frames: figureCells(fig, look).map((f) => f.map((c) => c.slice(0, 4))) });
export const LOOKS = { dad: [one("dad", "Dad", "Regular short hair, beard with a few gray spots, black hoodie.", DAD, "host-dad-idle")], mom: [one("mom", "Mom", "Black hair down with a gray streak, green dress.", MOM, "host-mom-idle")] };
