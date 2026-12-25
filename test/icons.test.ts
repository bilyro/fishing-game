import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS, UPGRADES } from "../src/config";
import { isCartoon } from "../src/ui-cartoons";

test("all gear and skills have a cartoon icon of their own", () => {
  const icons = [...UPGRADES, ...SKILLS].map((g) => g.icon);
  for (const i of icons) assert.ok(isCartoon(i), i);
  assert.equal(new Set(icons).size, icons.length);
});
