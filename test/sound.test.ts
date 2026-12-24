import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORM, SONGS, STRAIN_WARN, catchKind, clickGap, strainGap, writeMelody } from "../src/tune";

/** A plain repeatable dice for the melody. */
const dice = (seed: number) => (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;

test("every chord is in its place's key", () => {
  for (const [place, s] of Object.entries(SONGS)) for (const chord of s.chords) for (const m of chord)
    {
    assert.ok(s.scale.includes(m % 12), `${place} ${m}`);
    assert.ok(s.scale.includes((chord[0]! + 7) % 12), `${place} fifth over ${chord[0]}`);   // the fight's pulse plays it
  }
});

test("melodies stay in key and in range, and resting sections are silent", () => {
  for (const [place, s] of Object.entries(SONGS)) for (let seed = 1; seed < 200; seed++) for (const section of FORM) {
    const notes = writeMelody(s, section, dice(seed * 977));
    assert.equal(notes.length === 0, section === "rest");
    for (const n of notes) {
      assert.ok(s.scale.includes(n.midi % 12) && n.midi >= s.range[0] && n.midi <= s.range[1], `${place} ${n.midi}`);
      assert.ok(n.bar < s.chords.length && n.beat + n.len <= 4);
    }
  }
});

test("the melody is not the same every time round", () => {
  const all = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(writeMelody(SONGS.dock, "tune", dice(i * 7919 + 3)))));
  assert.ok(all.size > 15, String(all.size));
});

test("warning buzzes only near the limit, spaced out, quicker as it nears", () => {
  assert.equal(strainGap(0), null); assert.equal(strainGap(STRAIN_WARN - 0.01), null);
  assert.ok(strainGap(0.99)! < strainGap(STRAIN_WARN)!);
  assert.ok(strainGap(1)! >= 0.2);
});

test("the reel clicks faster while the line is coming in", () => {
  for (const p of [0, 0.5, 1]) assert.ok(clickGap(true, p) < clickGap(false, p) && clickGap(true, p) > 0.04);
});

test("the cheer fits the catch", () => {
  assert.equal(catchKind({ junk: true, tier: "Easy" }, false, true), "catchJunk");
  assert.equal(catchKind({ junk: false, tier: "Fair" }, false, false), "catchFish");
  assert.equal(catchKind({ junk: false, tier: "Fair" }, true, false), "catchBig");
  assert.equal(catchKind({ junk: false, tier: "Fair" }, false, true), "catchBig");
  assert.equal(catchKind({ junk: false, tier: "Abyssal" }, false, false), "catchBig");
});

test("sound never rolls the game's dice", () => {
  for (const f of ["audio", "voices", "music", "nature", "sfx", "tune", "haptics"])
    assert.doesNotMatch(readFileSync(`src/${f}.ts`, "utf8"), /\b(rng|rand)\b[^;\n]*from "\.\/util"/, f);
});
