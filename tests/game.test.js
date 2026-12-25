import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  chooseCards,
  normalizeWord,
  remainingSeconds,
  validSession,
} from "../src/game.js";
const catalog = JSON.parse(
  await readFile(
    new URL("../public/data/catalog.json", import.meta.url),
    "utf8",
  ),
);
test("el catálogo original contiene 160 consignas únicas y categorías utilizables", () => {
  assert.equal(catalog.categories.length, 8);
  const words = catalog.categories.flatMap((c) => c.cards);
  assert.equal(words.length, 160);
  assert.equal(new Set(words.map(normalizeWord)).size, 160);
  for (const c of catalog.categories) {
    assert.ok(c.cards.length >= 3);
    assert.ok(c.cards.every((w) => typeof w === "string" && w.trim()));
  }
});
test("la selección respeta categorías y no repite consignas aunque se solapen", () => {
  const categories = [
    { id: "a", name: "A", cards: ["Luna", "Sol", "Mar", "Avión"] },
    { id: "b", name: "B", cards: ["lúna", "AVION", "Nube"] },
  ];
  const cards = chooseCards(categories, ["a", "b"], 5, () => 0.42);
  assert.equal(cards.length, 5);
  assert.equal(new Set(cards.map((c) => normalizeWord(c.word))).size, 5);
  assert.ok(chooseCards(categories, ["a"]).every((c) => c.category === "A"));
  assert.throws(() => chooseCards(categories, []));
});
test("el cronómetro recupera el tiempo real tras suspenderse la pestaña", () => {
  const start = 100000;
  const deadline = start + 60000;
  assert.equal(remainingSeconds(deadline, start), 60);
  assert.equal(remainingSeconds(deadline, start + 32001), 28);
  assert.equal(remainingSeconds(deadline, start + 90000), 0);
});
test("se descartan partidas guardadas corruptas o sin fecha de fin", () => {
  const game = {
    cards: [1, 2, 3].map((n) => ({ word: "Tarjeta " + n, category: "Prueba" })),
    round: 0,
    duration: 60,
    phase: "running",
    deadline: 100000,
  };
  assert.equal(validSession(game), true);
  assert.equal(validSession({ ...game, deadline: null }), false);
  assert.equal(validSession({ ...game, round: 4 }), false);
  assert.equal(validSession({ ...game, duration: 0 }), false);
  assert.equal(validSession(null), false);
});
