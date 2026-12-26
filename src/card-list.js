import { normalizeWord } from "./game.js";

export function analyzeCardList(values, { maxCards = 500, maxLength = 100 } = {}) {
  if (!Array.isArray(values)) throw new Error("Las tarjetas deben ser una lista de textos.");
  const cards = [];
  const errors = [];
  const seen = new Set();
  let duplicates = 0;
  values.forEach((value, index) => {
    if (typeof value !== "string") {
      errors.push(`Línea ${index + 1}: la tarjeta debe ser texto.`);
      return;
    }
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) {
      errors.push(`Línea ${index + 1}: contiene caracteres no admitidos.`);
      return;
    }
    const text = value.normalize("NFC").replace(/\s+/gu, " ").trim();
    if (!text) return;
    if (text.length > maxLength) {
      errors.push(`Línea ${index + 1}: usá hasta ${maxLength} caracteres.`);
      return;
    }
    const key = normalizeWord(text);
    if (seen.has(key)) { duplicates++; return; }
    seen.add(key);
    cards.push(text);
  });
  if (cards.length > maxCards) errors.push(`El mazo admite hasta ${maxCards} tarjetas. Hay ${cards.length}.`);
  return { cards, errors, duplicates };
}
export function validCardList(values, options) {
  const result = analyzeCardList(values, options);
  if (result.errors.length) throw new Error(result.errors.slice(0, 3).join(" "));
  return result.cards;
}
