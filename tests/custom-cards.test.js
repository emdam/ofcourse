import test from "node:test";
import assert from "node:assert/strict";
import { analyzeCustomText, CUSTOM_KEY, loadCustomCards, parseCustomImport, saveCustomCards, serializeCustomCards } from "../src/custom-cards.js";
import { createDeck, sessionFromDeck, replaceCurrentCard } from "../src/game.js";
const memory = (raw = null) => {
  let value = raw;
  return { getItem: () => value, setItem: (_, next) => { value = next; } };
};
test("limpia líneas y duplicados conservando nombres, frases, números y escritura visible", () => {
  const value = analyzeCustomText("  Nicolás  \nNICOLAS\n\nLa   casa de Ana\r\nEl 32\n<x>");
  assert.deepEqual(value.cards, ["Nicolás", "La casa de Ana", "El 32", "<x>"]);
  assert.equal(value.duplicates, 1);
  assert.deepEqual(value.errors, []);
});
test("valida longitudes, cantidad y archivos sin truncar ni aceptar esquemas desconocidos", () => {
  assert.match(analyzeCustomText("a".repeat(101)).errors[0], /100/);
  assert.match(analyzeCustomText(Array.from({ length: 501 }, (_, i) => `Tarjeta ${i}`).join("\n")).errors[0], /500/);
  assert.throws(() => parseCustomImport("x"), /JSON válido/);
  assert.throws(() => parseCustomImport('{"schemaVersion":2,"cards":[]}'), /versión/);
  assert.throws(() => parseCustomImport('{"schemaVersion":1,"cards":[1]}'), /texto/);
  assert.throws(() => parseCustomImport(" ".repeat(262145)), /256 KB/);
});
test("guardar, cargar y exportar conservan el mazo local versionado", () => {
  const storage = memory();
  assert.deepEqual(loadCustomCards(storage).cards, []);
  const cards = saveCustomCards(["Nico", "  La   plaza  ", "NICO"], { storage });
  assert.deepEqual(cards, ["Nico", "La plaza"]);
  assert.deepEqual(loadCustomCards(storage).cards, cards);
  assert.deepEqual(parseCustomImport(serializeCustomCards(cards)).cards, cards);
});
test("un mazo corrupto se conserva hasta un restablecimiento explícito", () => {
  const raw = '{"schemaVersion":99,"cards":["Se conserva"]}';
  const storage = memory(raw);
  assert.equal(loadCustomCards(storage).locked, true);
  assert.equal(loadCustomCards(storage).raw, raw);
  assert.throws(() => saveCustomCards(["Otra"], { storage }), /Restablecé/);
  assert.equal(storage.getItem(CUSTOM_KEY), raw);
  saveCustomCards([], { storage, reset: true });
  assert.deepEqual(loadCustomCards(storage).cards, []);
});
test("un fallo de almacenamiento no devuelve un guardado falso ni elimina la copia anterior", () => {
  const storage = memory(serializeCustomCards(["Anterior"]));
  storage.setItem = () => { throw new Error("Quota"); };
  assert.throws(() => saveCustomCards(["Nueva"], { storage }), /No se pudo guardar/);
  assert.deepEqual(loadCustomCards(storage).cards, ["Anterior"]);
  assert.ok(loadCustomCards({ getItem: () => { throw new Error("Denied"); } }).error);
});
test("tres tarjetas totales alcanzan, se deduplican entre categorías y la sesión queda aislada", () => {
  const local = ["Nico", "Ana"];
  const deck = createDeck([{ id: "local", name: "Personalizado", cards: local }, { id: "base", name: "Incluidas", cards: ["NICO", "Casa", "Plaza"] }], ["local", "base"], () => .5);
  assert.equal(deck.length, 4);
  const session = sessionFromDeck(deck, 10);
  const first = session.cards[0].word;
  deck[0].word = "Modificada";
  local.splice(0);
  assert.equal(session.cards[0].word, first);
  assert.ok(replaceCurrentCard(session));
  assert.equal(sessionFromDeck(deck.slice(0, 3), 10).remainingCards.length, 0);
  assert.throws(() => sessionFromDeck(deck.slice(0, 2), 10), /tres tarjetas/);
});
