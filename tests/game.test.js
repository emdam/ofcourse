import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  chooseCards,
  createDeck,
  replaceCurrentCard,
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
test("el catálogo contiene 200 consignas únicas y la categoría de personajes argentinos", () => {
  assert.equal(catalog.categories.length, 9);
  const words = catalog.categories.flatMap((c) => c.cards);
  assert.equal(words.length, 200);
  assert.equal(new Set(words.map(normalizeWord)).size, 200);
  const characters = catalog.categories.find(
    (c) => c.id === "personajes-argentinos",
  );
  assert.equal(characters.cards.length, 40);
  for (const name of [
    "Lionel Messi",
    "Minguito",
    "Guillermo Francella",
    "Mirtha Legrand",
  ])
    assert.ok(characters.cards.includes(name));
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

test("cambiar tarjeta respeta la ronda y agota la reserva sin repetir ni tocar las rondas futuras", () => {
  const deck = createDeck(catalog.categories, ["personajes-argentinos"]);
  let game = {
    cards: deck.slice(0, 3),
    remainingCards: deck.slice(3),
    round: 0,
    duration: 60,
    phase: "expired",
    deadline: 10,
  };
  const seen = new Set(game.cards.map((c) => normalizeWord(c.word)));
  const future = game.cards.slice(1);
  while (game.remainingCards.length) {
    game = replaceCurrentCard(game);
    const card = game.cards[0];
    assert.equal(card.category, "Personajes argentinos");
    assert.equal(seen.has(normalizeWord(card.word)), false);
    seen.add(normalizeWord(card.word));
    assert.equal(game.round, 0);
    assert.equal(game.phase, "ready");
    assert.equal(game.deadline, null);
    assert.equal(game.duration, 60);
    assert.deepEqual(game.cards.slice(1), future);
  }
  assert.equal(seen.size, 40);
  assert.throws(() => replaceCurrentCard(game), /No quedan tarjetas/);
});
test("no se puede cambiar una tarjeta mientras el cronómetro corre", () => {
  const deck = createDeck(catalog.categories, ["personajes-argentinos"]);
  const game = {
    cards: deck.slice(0, 3),
    remainingCards: deck.slice(3),
    round: 1,
    duration: 60,
    phase: "running",
    deadline: Date.now() + 10000,
  };
  const before = JSON.stringify(game);
  assert.throws(() => replaceCurrentCard(game), /termine el tiempo/);
  assert.equal(JSON.stringify(game), before);
});
