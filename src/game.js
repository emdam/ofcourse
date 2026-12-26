export function normalizeWord(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es-AR");
}

export function createDeck(categories, selected, random = Math.random) {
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
  if (pool.length < 3)
    throw new Error("Elegí categorías con al menos tres tarjetas diferentes.");
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function chooseCards(
  categories,
  selected,
  count = 3,
  random = Math.random,
) {
  const pool = createDeck(categories, selected, random);
  if (pool.length < count)
    throw new Error("Elegí categorías con suficientes tarjetas diferentes.");
  return pool.slice(0, count);
}

export function replaceCurrentCard(session) {
  if (session.phase === "running")
    throw new Error("Esperá a que termine el tiempo para cambiar la tarjeta.");
  if (!session.remainingCards?.length)
    throw new Error(
      "No quedan tarjetas nuevas. Podés seguir con esta o empezar otra partida.",
    );
  return {
    ...session,
    cards: session.cards.map((card, index) =>
      index === session.round ? session.remainingCards.at(-1) : card,
    ),
    remainingCards: session.remainingCards.slice(0, -1),
    phase: "ready",
    deadline: null,
  };
}

export function remainingSeconds(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function validSession(value) {
  const validCard = (card) =>
    card &&
    typeof card.word === "string" &&
    card.word.length > 0 &&
    card.word.length <= 100 &&
    typeof card.category === "string";
  return (
    !!value &&
    Array.isArray(value.cards) &&
    value.cards.length === 3 &&
    value.cards.every(validCard) &&
    (value.remainingCards === undefined ||
      (Array.isArray(value.remainingCards) &&
        value.remainingCards.every(validCard))) &&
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

export function sessionFromDeck(deck, duration, source = "classic") {
  if (!Array.isArray(deck) || deck.length < 3) throw new Error("Elegí categorías con al menos tres tarjetas diferentes.");
  const session = {
    cards: deck.slice(0, 3).map((card) => ({ ...card })),
    remainingCards: deck.slice(3).map((card) => ({ ...card })),
    source, round: 0, duration, phase: "ready", deadline: null,
  };
  if (!validSession(session)) throw new Error("El mazo o la duración no son válidos.");
  return session;
}
