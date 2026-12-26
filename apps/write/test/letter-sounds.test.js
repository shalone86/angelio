// One letter is always Mom's or Dad's recording, never a computer voice (the owner's rule).
import test from "node:test";
import assert from "node:assert/strict";
import { aloud, letterSound } from "../public/js/writing-check.js";
import { LEVELS } from "../public/js/writing.js";
test("letters to sound out are the family's recordings", () => {
  assert.equal(letterSound("T"), "{{tuh}}");
  assert.equal(aloud("Say the sounds: duh, aw, guh — d, o, g."), "Say the sounds: {{duh}}, {{aw}}, {{guh}}.");
  assert.equal(aloud("She picked a shiny red apple."), "She picked a shiny red apple.");
  for (const l of LEVELS) for (const i of l.items) if ((i.type ?? l.kind) === "type-word") for (const t of [i.say, i.hint]) assert.doesNotMatch(aloud(t).replace(/\ba (?=\w{2})/g, ""), /(^|[\s,])[b-z]([,.:]|$)/, t);
});
