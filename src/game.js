export function normalizeWord(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es-AR");
}

export function chooseCards(
  categories,
  selected,
  count = 3,
  random = Math.random,
) {
  const unique = new Map();
  for (const category of categories.filter((item) =>
    selected.includes(item.id),
  )) {
    for (const word of category.cards) {
      const key = normalizeWord(word);
      if (!unique.has(key)) unique.set(key, { word, category: category.name });
    }
  }
  const pool = [...unique.values()];
  if (pool.length < count)
    throw new Error("Elegí categorías con al menos tres tarjetas diferentes.");
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function remainingSeconds(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function validSession(value) {
  return (
    !!value &&
    Array.isArray(value.cards) &&
    value.cards.length === 3 &&
    value.cards.every(
      (card) =>
        typeof card.word === "string" &&
        card.word.length > 0 &&
        card.word.length <= 100 &&
        typeof card.category === "string",
    ) &&
    Number.isInteger(value.round) &&
    value.round >= 0 &&
    value.round <= 2 &&
    Number.isInteger(value.duration) &&
    value.duration >= 10 &&
    value.duration <= 600 &&
    ["ready", "running", "expired"].includes(value.phase) &&
    (value.phase !== "running" || Number.isFinite(value.deadline))
  );
}
