import { analyzeCardList, validCardList } from "./card-list.js";
export const CUSTOM_ID = "personalizado";
export const CUSTOM_KEY = "ofcourse-custom-cards";
export const MAX_IMPORT_BYTES = 256 * 1024;

function storageOrDefault(storage) { return storage ?? globalThis.localStorage; }
export function analyzeCustomText(text) {
  if (new TextEncoder().encode(text).byteLength > MAX_IMPORT_BYTES) return { cards: [], duplicates: 0, errors: ["El texto supera los 256 KB permitidos."] };
  return analyzeCardList(text.split(/\r\n|\n|\r/u));
}
export function parseCustomImport(text) {
  if (new TextEncoder().encode(text).byteLength > MAX_IMPORT_BYTES) throw new Error("El archivo supera los 256 KB permitidos.");
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("El archivo no es un JSON válido de Personalizado."); }
  if (!data || Array.isArray(data) || data.schemaVersion !== 1 || !Array.isArray(data.cards))
    throw new Error("El archivo tiene un formato o una versión no compatible. Usá un archivo exportado desde Personalizado.");
  if (data.cards.length > 500) throw new Error("El archivo admite hasta 500 entradas.");
  const result = analyzeCardList(data.cards);
  if (result.errors.length) throw new Error(result.errors.slice(0, 3).join(" "));
  return result;
}
export function serializeCustomCards(cards) {
  return JSON.stringify({ schemaVersion: 1, cards: validCardList(cards) }, null, 2) + "\n";
}
export function loadCustomCards(storage) {
  let raw = null;
  try { raw = storageOrDefault(storage).getItem(CUSTOM_KEY); }
  catch { return { cards: [], error: "No se pudo acceder al guardado local. Podés escribir y exportar un borrador.", raw: null, locked: false }; }
  if (raw === null) return { cards: [], error: "", raw: null, locked: false };
  try { return { cards: parseCustomImport(raw).cards, error: "", raw: null, locked: false }; }
  catch { return { cards: [], error: "El mazo guardado no se pudo leer. Exportá una copia antes de restablecerlo.", raw, locked: true }; }
}
export function saveCustomCards(cards, { storage, reset = false } = {}) {
  const content = serializeCustomCards(cards);
  const state = loadCustomCards(storage);
  if (state.locked && !reset) throw new Error("Restablecé el mazo guardado antes de reemplazarlo. Podés exportar una copia para recuperarlo.");
  try { storageOrDefault(storage).setItem(CUSTOM_KEY, content); }
  catch { throw new Error("No se pudo guardar en este dispositivo. Conservamos lo escrito: podés volver a intentar o exportarlo."); }
  return JSON.parse(content).cards;
}
export function customCategory(cards) {
  return {
    id: CUSTOM_ID, name: "Personalizado", cards: [...cards],
    description: "Nombres, lugares y consignas de tu grupo. Se guardan en este navegador o PWA, sin enviarse a una IA. Exportá una copia para llevarlas a otro dispositivo.",
    examples: cards.slice(0, 3),
  };
}
