import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cardIllustration, illustratedWords } from "../src/card-art.js";
import { normalizeWord } from "../src/game.js";

const catalog = JSON.parse(readFileSync(new URL("../public/data/catalog.json", import.meta.url)));
test("las 24 ilustraciones pertenecen al catálogo y se asocian solo a la consigna exacta", () => {
  const words = catalog.categories.flatMap((category) => category.cards).map(normalizeWord);
  assert.equal(illustratedWords.length, 24);
  for (const word of illustratedWords) {
    assert.ok(words.includes(word), `Ilustración sin tarjeta: ${word}`);
    assert.match(cardIllustration(word), /^<svg /);
  }
  assert.equal(cardIllustration(" CAFÉ "), cardIllustration("cafe"));
  assert.equal(cardIllustration("Café con leche"), "");
  assert.equal(cardIllustration("Insomnio"), "");
});
test("las nueve categorías tienen explicación y tres ejemplos de tarjetas reales", () => {
  for (const category of catalog.categories) {
    assert.ok(category.description.trim().length > 10, category.name);
    assert.equal(category.examples.length, 3, category.name);
    assert.equal(new Set(category.examples).size, 3, category.name);
    assert.ok(category.examples.every((word) => category.cards.includes(word)), category.name);
  }
});
