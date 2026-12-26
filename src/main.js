import "./style.css";
import { CUSTOM_ID, customCategory, loadCustomCards } from "./custom-cards.js";
import { mountCustomEditor } from "./custom-editor.js";
import { validCardList } from "./card-list.js";
import { cardIllustration } from "./card-art.js";
import { createScreenWakeLock } from "./screen-wake-lock.js";
import {
  createDeck,
  normalizeWord,
  replaceCurrentCard,
  remainingSeconds,
  validSession,
  sessionFromDeck,
} from "./game.js";

const base = import.meta.env.BASE_URL;
const app = document.querySelector("#app");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const icons = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="var(--cream)"/><circle cx="15" cy="17" r="3" fill="var(--cream)"/>',
  star: '<path d="m12 1 2.5 7.5L23 7l-6 6 4 8-8-4-6 6 1.5-8.5L1 12l8-2Z" fill="currentColor" stroke="none"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pencil: '<path d="m15 4 5 5M4 20l5-1L20 8a2.2 2.2 0 0 0-5-5L4 14Z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  refresh:
    '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 11-2l3 7M4 12l3 7a7 7 0 0 0 11-2"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.check}</svg>`;
let storageOk = true;
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    storageOk = false;
  }
}
let prefs = read("ofcourse-preferences", {});
if (!prefs || typeof prefs !== "object" || Array.isArray(prefs)) prefs = {};
let customState = loadCustomCards();
let session = read("ofcourse-session", null);
if (!validSession(session)) session = null;
let catalog;
let configuration = { ai: { enabled: false } };
let offlineReady = false;
let offlineFailed = false;
let swRegistration;
let installPrompt;
let pendingUpdate = false;
let aiBusy = false;
let mode = "classic";
let finishCards = [];
let view = location.hash.slice(1) || "home";
let screenWakeStatus = "idle";
const screenWakeLock = createScreenWakeLock({
  request: navigator.wakeLock
    ? (type) => navigator.wakeLock.request(type)
    : undefined,
  isVisible: () => document.visibilityState === "visible",
  onChange(status) {
    screenWakeStatus = status;
    updateScreenWakeStatus();
  },
});
function syncScreenWakeLock() {
  void screenWakeLock.setActive(
    session?.phase === "running" && remainingSeconds(session.deadline) > 0,
  );
}
function screenWakeMessage() {
  if (session?.phase !== "running") return "";
  if (screenWakeStatus === "active")
    return "La pantalla se mantiene encendida durante esta ronda.";
  if (screenWakeStatus === "unavailable")
    return "Este navegador no pudo mantener la pantalla encendida automáticamente.";
  return "";
}
function updateScreenWakeStatus() {
  const node = document.querySelector("#screen-wake-status");
  if (!node) return;
  const message = screenWakeMessage();
  node.classList.toggle("wake-active", screenWakeStatus === "active");
  node.classList.toggle("wake-unavailable", screenWakeStatus === "unavailable");
  node.innerHTML = screenWakeStatus === "active"
    ? `${icon("phone")}<span class="sr-only">${escape(message)}</span>`
    : escape(message);
  node.title = message;
  node.hidden = !message;
}
const persistSession = () => write("ofcourse-session", session);
function durationValue() {
  return Number.isInteger(prefs.duration) &&
    prefs.duration >= 10 &&
    prefs.duration <= 600
    ? prefs.duration
    : 60;
}
function availableCategories() {
  return [...catalog.categories, customCategory(customState.cards)];
}
function selectableCategories() { return availableCategories().filter((category) => category.cards.length); }
function selectedCategories() {
  return Array.isArray(prefs.categories)
    ? prefs.categories.filter((id) => selectableCategories().some((category) => category.id === id))
    : catalog.categories.map((category) => category.id);
}
function categorySummary() { return `${selectedCategories().length} de ${selectableCategories().length} elegidas`; }
function selectionError(ids) {
  if (!ids.length) return "Elegí al menos una categoría.";
  const words = new Set(availableCategories().filter((category) => ids.includes(category.id)).flatMap((category) => category.cards).map(normalizeWord));
  if (words.size >= 3) return "";
  if (ids.length === 1 && ids[0] === CUSTOM_ID) return `Agregá ${3 - words.size} ${3 - words.size === 1 ? "tarjeta" : "tarjetas"} a Personalizado o elegí otra categoría para mezclar.`;
  return "Elegí categorías con al menos tres tarjetas diferentes.";
}
function go(next) {
  if (location.hash === `#${next}`) render();
  else location.hash = next;
}
const back = () =>
  `<a class="back-link" href="#${session ? "game" : "home"}">${icon("back")}${session ? "Volver a la partida" : "Volver al inicio"}</a>`;
function chrome(body) {
  const compact = view === "game" && session;
  return `<header class="site-header ${compact ? "compact-header" : ""}"><div class="header-art"><span class="header-spark spark-one" aria-hidden="true">${icon("star")}</span><span class="header-spark spark-two" aria-hidden="true">${icon("star")}</span><span class="header-spark spark-three" aria-hidden="true">${icon("star")}</span><a class="brand" href="#home" aria-label="OfCourse, inicio"><img class="brand-diva" src="${base}brand/diva-party.png" alt="" width="1254" height="1254"><span class="brand-ribbon"><span class="wordmark">OfCourse</span></span><span class="brand-tagline">Coincidir suma</span></a></div></header>
  ${!storageOk ? '<p class="storage-warning" role="status">No se puede guardar la partida en este navegador. Mantené la app abierta.</p>' : ""}
  ${pendingUpdate && !session ? '<div class="update-banner"><span>Nueva versión disponible</span><button id="update-app">Actualizar</button></div>' : ""}
  ${body}
  <p id="offline-error" class="offline-error" role="status" ${offlineFailed ? "" : "hidden"}>${offlineFailed ? offlineLabel() : ""}</p>
  <footer class="site-footer"><nav class="site-nav" aria-label="Ayuda"><a href="#rules">Reglas</a><a href="#print">Planilla</a></nav>
  <details class="app-tools"><summary aria-label="Opciones de la app">${icon("settings")}</summary><div class="app-tools-panel"><p class="offline-state ${offlineReady ? "offline-ready" : ""}" id="offline-status" role="status"><i class="status-dot" aria-hidden="true"></i><span>${offlineLabel()}</span></p><button class="install-button" id="install-app">${icon("download")}Instalar app</button>
  <div class="install-help" id="install-help" hidden><p>En iPhone o iPad: Compartir → Agregar a inicio. En Android: menú del navegador → Instalar aplicación o Agregar a pantalla principal.</p><p>Antes de desconectarte, comprobá que diga «Lista para jugar sin conexión». El navegador puede liberar datos si falta espacio.</p></div></div></details></footer>`;
}
function offlineLabel() {
  if (offlineReady)
    return navigator.onLine
      ? "Lista para jugar sin conexión"
      : "Sin conexión · lista para jugar";
  if (offlineFailed)
    return "No se pudo preparar el modo offline. Reconectá e intentá de nuevo.";
  if (!import.meta.env.PROD)
    return "Vista de desarrollo · offline disponible en la versión publicada";
  return "Preparando el modo sin conexión…";
}
function home() {
  const selected = selectedCategories();
  return `<main id="main" class="content home-content"><h1 class="sr-only" tabindex="-1">Preparar partida</h1><div class="home-stack">
  ${session ? '<a class="resume-link" href="#game">Retomar partida en curso' + icon("arrow") + '</a>' : ""}
  <form id="setup-form" class="setup"><div class="setup-options">
  ${configuration.ai?.enabled ? `<div class="mode-switch" aria-label="Origen de las tarjetas"><button type="button" data-mode="classic" aria-pressed="${mode === "classic"}">Mazo incluido</button><button type="button" data-mode="ai" aria-pressed="${mode === "ai"}">Crear con IA</button></div>` : ""}
  ${mode === "classic" ? `<section class="category-summary" aria-label="Categorías"><h2><span>Categorías</span></h2><button type="button" class="configure-button" id="configure-categories" aria-haspopup="dialog" aria-describedby="category-count">Configurar${icon("arrow")}</button><p id="category-count">${categorySummary()}</p></section>` : `<div class="ai-form"><label for="ai-category">Inventá tu categoría</label><input id="ai-category" type="text" name="theme" maxlength="100" minlength="2" placeholder="Por ejemplo: verano argentino" required><label for="ai-token">Clave de acceso <small>(si tu servidor la pide)</small></label><input id="ai-token" type="password" name="token" autocomplete="off" placeholder="No se guarda en el dispositivo"><p class="fine-print">Necesita conexión con tu servicio de IA.</p></div>`}
  <div class="duration-row"><label for="duration"><span>Tiempo por ronda</span></label><div class="duration-control"><input id="duration" name="duration" type="number" min="10" max="600" step="1" value="${durationValue()}" required inputmode="numeric"><span>seg.</span></div></div>
  </div><div class="home-play-block"><div class="home-deck" aria-hidden="true">${["Mate", "Pelota", "Luna"].map((word) => `<span class="mini-card">${cardIllustration(word)}</span>`).join("")}</div>
  <p class="error" id="setup-error" role="alert"></p>
  <button class="button button-primary button-wide" type="submit" ${aiBusy ? "disabled" : ""}>${icon("star")}<span>${aiBusy ? "Generando…" : "Jugar"}</span>${icon("star")}</button>
  </div></form></div></main>`;
}
function game() {
  if (!session) return home();
  const card = session.cards[session.round];
  const seconds = session.phase === "ready" ? session.duration : session.phase === "expired" ? 0 : remainingSeconds(session.deadline);
  const expired = session.phase === "expired";
  const art = cardIllustration(card.word);
  return `<main id="main" class="content game-content ${expired ? "time-up" : ""}">
  <div class="game-topline"><button class="icon-button" id="leave-game" aria-label="Salir de la partida">${icon("back")}</button><span>Ronda ${session.round + 1}/3</span><button class="change-card" id="change-card" aria-label="Cambiar tarjeta" ${session.phase === "running" || !session.remainingCards?.length ? "disabled" : ""} title="Cambiar tarjeta">${icon("refresh")}Cambiar</button></div>
  <section class="playing-card ${art ? "illustrated-card" : "type-card"}" aria-label="Tarjeta de la ronda"><span class="card-category">${escape(card.category)}</span><div class="card-face">${art}<h1 class="card-word" tabindex="-1">${escape(card.word)}</h1></div></section>
  <div class="timer-panel"><span class="timer" id="countdown" role="timer" aria-label="${expired ? "Tiempo terminado" : "Tiempo restante"}" aria-live="off">${expired ? "¡Tiempo!" : formatTime(seconds)}</span><span id="screen-wake-status" role="status" hidden></span></div>
  <div class="game-actions">${session.phase === "ready" ? `<button id="start-timer" class="button button-primary button-wide">Iniciar</button>` : expired ? `<button id="next-round" class="button button-primary button-wide">${session.round === 2 ? "Terminar partida" : "Siguiente ronda"}</button>` : ""}</div>
  <div id="game-announcement" role="status" class="sr-only"></div><p id="game-error" class="error" role="alert"></p></main>`;
}
function rules() {
  return `<main id="main" class="content read-content">${back()}<h1 tabindex="-1">Coincidir suma.<br>Así de simple.</h1><p>Acá gana quien piensa como el resto. Un celular compartido, papel y lápiz para cada persona, y ganas de descubrir qué tienen en la cabeza.</p>
 <h2>Antes de arrancar</h2><p>Elijan las categorías y acuerden el tiempo por ronda. Configuren los segundos en la app. La partida tiene <strong>3 rondas</strong>, cada una con una tarjeta distinta.</p>
 <h2>Una ronda, paso a paso</h2><ol><li>Muestren la tarjeta y lean la consigna para todos.</li><li>Cuando estén listos, pulsen <strong>Iniciar</strong>.</li><li>Cada persona escribe en secreto <strong>hasta 6 palabras</strong> relacionadas con la consigna. Sin pistas ni miradas al papel ajeno.</li><li>Cuando la cuenta llega a cero, <strong>todos dejan de escribir</strong>.</li><li>Lean las respuestas, comparen y anoten los puntos en papel.</li><li>Cuando terminen de sumar, pasen a la siguiente ronda.</li></ol>
 <h2>¿Otra tarjeta?</h2><p>Usen <strong>Cambiar</strong>, arriba de la consigna, mientras el cronómetro esté detenido. Mantiene la ronda y prepara otra vez el tiempo completo. Si ya habían escrito, descarten esas respuestas y vuelvan a empezar la misma ronda. Las tarjetas descartadas no vuelven a salir en esa partida. Si se agota el mazo disponible, pueden seguir con la tarjeta actual.</p>
 <h2>Qué vale y qué no</h2><ul><li><strong>Una sola palabra por respuesta.</strong> Nada de frases ni expresiones de varias palabras.</li><li>La palabra tiene que estar relacionada con la tarjeta.</li><li>No vale la palabra de la tarjeta ni sus derivados: si sale <strong>Luna</strong>, no vale <strong>lunar</strong>.</li><li>Repetir una palabra en tu lista no suma otra vez. Los espacios vacíos valen cero.</li></ul>
 <h2>¿Cuándo coinciden?</h2><p>Cuando escribieron la misma palabra. No importan el orden, las mayúsculas ni las tildes. Los sinónimos y las formas distintas se cuentan por separado: <strong>auto/coche</strong> y <strong>perro/perros</strong> no coinciden.</p><p>Las dudas sobre validez y errores de escritura las resuelve el grupo antes de sumar. La app no evalúa respuestas.</p>
 <h2>Los puntos van al lado</h2><p>Cada palabra válida vale <strong>1 punto por cada otra persona</strong> que escribió lo mismo que vos.</p><div class="score-example"><div><strong>0</strong><span>La pusiste solo vos</span></div><div><strong>1</strong><span>Vos y otra persona</span></div><div><strong>2</strong><span>Vos y otras dos</span></div></div><p>Si tres personas pusieron «noche», cada una anota <strong>2</strong> al lado de esa palabra. Las respuestas inválidas valen cero.</p>
 <h2>Y la victoria es para…</h2><p>Después de las tres rondas, sumen todos sus puntos. Gana quien tenga más. Si hay empate, comparten la victoria. Estaban en la misma.</p><a class="button button-secondary" href="#print">Conseguí la planilla${icon("arrow")}</a></main>`;
}
function printView() {
  return `<main id="main" class="content read-content">${back()}<h1 tabindex="-1">El papel también<br>juega.</h1><p>Una planilla por persona, una partida completa. Imprimí en <strong>A4, blanco y negro, a tamaño real (100 %)</strong>: salen dos planillas por hoja. Cortá por la línea del medio y repartí.</p><a class="button button-primary" href="${base}planilla-ofcourse-a4.pdf" download="OfCourse-planilla-A4.pdf">${icon("download")}Descargar planilla PDF</a>
 <div class="print-sample" aria-label="Vista previa de la estructura de una planilla"><h3>OfCourse <small style="font:400 .75rem 'DM Sans',sans-serif">Coincidir suma.</small></h3><p style="font-size:.8rem">Nombre: __________________________</p><div class="print-rounds">${[1, 2, 3].map((r) => `<section><h4>RONDA ${r} · PALABRA / PTS.</h4>${[1, 2, 3, 4, 5, 6].map((n) => `<div class="print-line"><span>${n}.</span><span></span></div>`).join("")}<p style="font-size:.7rem;margin:12px 0 0">Subtotal: ______</p></section>`).join("")}</div><div class="print-total">TOTAL: __________</div></div>
 <h2>¿No tenés impresora?</h2><p>No pasa nada. En cualquier papel:</p><ol><li>Escribí tu nombre y dibujá tres columnas, una por ronda.</li><li>En cada columna, dejá seis renglones para tus palabras.</li><li>Reservá un espacio al lado de cada palabra para su puntaje.</li><li>Abajo de cada columna, anotá el subtotal. Al final, sumá los tres.</li></ol><p class="note">Para cada palabra: un punto por cada otra persona que coincidió con vos. Si nadie la puso, cero.</p></main>`;
}
function finish() {
  return `<main id="main" class="content finish"><h1 tabindex="-1">Fin de partida</h1><p>Sumen los puntos de las tres rondas.</p><ul class="finish-list">${finishCards.map((c, i) => `<li><small>Ronda ${i + 1}</small><strong>${escape(c.word)}</strong></li>`).join("")}</ul><a class="button button-primary button-wide" href="#home">Jugar otra vez</a></main>`;
}
function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
function render(focus = true) {
  if (!catalog) return;
  if (!focus && (aiBusy || document.querySelector("dialog[open]"))) return;
  document.querySelector("dialog[open]")?.close();
  if (mode === "ai" && !configuration.ai?.enabled) mode = "classic";
  const actual = ["home", "game", "rules", "print", "finish"].includes(view)
    ? view
    : "home";
  app.dataset.screen = actual === "game" && !session ? "home" : actual;
  app.innerHTML = chrome(
    actual === "game"
      ? game()
      : actual === "rules"
        ? rules()
        : actual === "print"
          ? printView()
          : actual === "finish" && finishCards.length
            ? finish()
            : home(),
  );
  bind();
  syncScreenWakeLock();
  updateScreenWakeStatus();
  if (focus) {
    document.querySelector("main h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function openDialog(markup, className, trigger, { onDismiss } = {}) {
  const openingPhase = session?.phase;
  const dialog = document.createElement("dialog");
  dialog.className = className;
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.innerHTML = markup;
  app.append(dialog);
  const dismiss = () => onDismiss ? onDismiss(dialog) : dialog.close();
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); dismiss(); });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismiss();
  });
  dialog.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", dismiss));
  dialog.addEventListener("close", () => {
    dialog.remove();
    if (openingPhase !== session?.phase) render(false);
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  }, { once: true });
  dialog.showModal();
  return dialog;
}
function confirmAction(title, action, trigger = document.activeElement) {
  return new Promise((resolve) => {
    const dialog = openDialog(`<h2 id="dialog-title">${escape(title)}</h2><div class="dialog-actions"><button class="button button-secondary" data-close autofocus>Seguir</button><button class="button button-primary" id="confirm-action">${escape(action)}</button></div>`, "confirm-dialog", trigger);
    dialog.querySelector("#confirm-action").addEventListener("click", () => dialog.close("confirm"));
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
  });
}
function configureCategories(event) {
  const selected = new Set(selectedCategories());
  let editor;
  let inEditor = false;
  const dialog = openDialog("", "category-drawer", event.currentTarget, {
    onDismiss: () => inEditor ? editor.requestLeave(true) : dialog.close(),
  });
  function showList(focus = "close-categories") {
    editor?.dispose();
    editor = null;
    inEditor = false;
    const categories = availableCategories();
    const rows = categories.map((category, index) => {
      const local = category.id === CUSTOM_ID;
      const detailsId = `category-details-${index}`;
      const buttonId = `category-info-${index}`;
      const checkboxId = `category-check-${index}`;
      const description = category.description || `Consignas de ${category.name}.`;
      const examples = Array.isArray(category.examples) ? category.examples.slice(0, 3) : category.cards.slice(0, 3);
      return `<div class="category-item ${local ? "local-category" : ""}"><div class="category-row"><label class="category-option" for="${checkboxId}"><input id="${checkboxId}" type="checkbox" name="category" value="${escape(category.id)}" aria-label="${escape(category.name)}" ${selected.has(category.id) ? "checked" : ""} ${!category.cards.length ? "disabled" : ""}><span>${escape(category.name)}${local ? `<small class="custom-library-count">${category.cards.length} ${category.cards.length === 1 ? "tarjeta" : "tarjetas"} · en este dispositivo</small>` : ""}</span></label><button type="button" class="category-info icon-button" id="${buttonId}" aria-label="Sobre ${escape(category.name)}" aria-expanded="false" aria-controls="${detailsId}">${icon("info")}</button></div><div class="category-details" id="${detailsId}" role="region" aria-labelledby="${buttonId}" hidden><p>${escape(description)}</p>${examples.length ? `<p class="category-examples"><strong>Tarjetas como:</strong> ${examples.map(escape).join(", ")}.</p>` : ""}</div>${local ? `<button type="button" class="custom-edit-link" id="edit-custom">${icon("pencil")}${customState.locked ? "Recuperar mazo" : category.cards.length ? "Editar tarjetas" : "Crear tarjetas"}</button>` : ""}</div>`;
    }).join("");
    dialog.innerHTML = `<div class="drawer-heading"><div><h2 id="dialog-title">Categorías</h2><p id="draft-count" aria-live="polite"></p></div><button type="button" class="icon-button" id="close-categories" aria-label="Cerrar categorías">${icon("close")}</button></div><div class="drawer-options"><label class="category-option all-categories"><input id="all-categories" type="checkbox">Todas</label>${rows}</div><div class="drawer-bottom"><p id="category-error" class="error" role="status"></p><button type="button" class="button button-primary button-wide" id="apply-categories">Listo</button></div>`;
    dialog.querySelector("#close-categories").addEventListener("click", () => dialog.close());
    dialog.querySelectorAll(".category-info").forEach((button) => button.addEventListener("click", () => {
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      dialog.querySelectorAll(".category-info").forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        dialog.querySelector(`#${other.getAttribute("aria-controls")}`).hidden = true;
      });
      if (willOpen) {
        button.setAttribute("aria-expanded", "true");
        const details = dialog.querySelector(`#${button.getAttribute("aria-controls")}`);
        details.hidden = false;
        details.scrollIntoView({ block: "nearest" });
      }
    }));
    const boxes = [...dialog.querySelectorAll('[name="category"]:not(:disabled)')];
    const all = dialog.querySelector("#all-categories");
    const update = () => {
      const count = boxes.filter((box) => selected.has(box.value)).length;
      dialog.querySelector("#draft-count").textContent = `${count} de ${boxes.length} elegidas`;
      all.checked = count === boxes.length;
      all.indeterminate = count > 0 && count < boxes.length;
      const error = selectionError([...selected]);
      dialog.querySelector("#apply-categories").disabled = !!error;
      dialog.querySelector("#category-error").textContent = error;
    };
    all.addEventListener("change", () => {
      boxes.forEach((box) => { box.checked = all.checked; if (all.checked) selected.add(box.value); else selected.delete(box.value); });
      update();
    });
    boxes.forEach((box) => box.addEventListener("change", () => { if (box.checked) selected.add(box.value); else selected.delete(box.value); update(); }));
    dialog.querySelector("#apply-categories").addEventListener("click", () => {
      if (selectionError([...selected])) return;
      prefs.categories = [...selected];
      write("ofcourse-preferences", prefs);
      document.querySelector("#category-count").textContent = categorySummary();
      document.querySelector("#setup-error").textContent = "";
      dialog.close();
    });
    dialog.querySelector("#edit-custom").addEventListener("click", () => {
      inEditor = true;
      editor = mountCustomEditor({
        dialog, state: customState, escape, icon,
        onBack: () => showList("edit-custom"), onClose: () => dialog.close(),
        onSaved: (cards) => {
          customState = { cards, error: "", raw: null, locked: false };
          if (!cards.length) {
            selected.delete(CUSTOM_ID);
            if (Array.isArray(prefs.categories)) { prefs.categories = prefs.categories.filter((id) => id !== CUSTOM_ID); write("ofcourse-preferences", prefs); }
          }
          const count = document.querySelector("#category-count");
          if (count) count.textContent = categorySummary();
          showList("edit-custom");
        },
      });
    });
    update();
    dialog.querySelector(`#${focus}`)?.focus({ preventScroll: true });
  }
  showList();
}
function bind() {
  document.querySelector("#configure-categories")?.addEventListener("click", configureCategories);
  document.querySelector("#setup-form")?.addEventListener("submit", startGame);
  document.querySelectorAll("[data-mode]").forEach((button) =>
    button.addEventListener("click", () => {
      capturePreferences();
      mode = button.dataset.mode;
      render(false);
    }),
  );
  document
    .querySelector("#setup-form")
    ?.addEventListener("change", capturePreferences);
  document.querySelector("#change-card")?.addEventListener("click", () => {
    try {
      session = replaceCurrentCard(session);
      persistSession();
      render(false);
      document.querySelector("#change-card")?.focus({ preventScroll: true });
      document.querySelector("#game-announcement").textContent = `Nueva tarjeta: ${session.cards[session.round].word}.`;
    } catch (error) {
      document.querySelector("#game-error").textContent = error.message;
    }
  });
  document.querySelector("#start-timer")?.addEventListener("click", () => {
    session.phase = "running";
    session.deadline = Date.now() + session.duration * 1000;
    persistSession();
    render(false);
  });
  document.querySelector("#next-round")?.addEventListener("click", () => {
    if (session.round === 2) {
      finishCards = session.cards;
      session = null;
      persistSession();
      go("finish");
    } else {
      session.round++;
      session.phase = "ready";
      session.deadline = null;
      persistSession();
      render();
    }
  });
  document.querySelector("#leave-game")?.addEventListener("click", async (event) => {
    if (await confirmAction("¿Salir de la partida?", "Salir", event.currentTarget)) {
      session = null;
      persistSession();
      go("home");
    }
  });
  document
    .querySelector("#install-app")
    ?.addEventListener("click", async () => {
      if (installPrompt) {
        await installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
      } else {
        const help = document.querySelector("#install-help");
        help.hidden = false;
        help.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  document
    .querySelector("#update-app")
    ?.addEventListener("click", () =>
      swRegistration?.waiting?.postMessage({ type: "SKIP_WAITING" }),
    );
}
function capturePreferences() {
  const form = document.querySelector("#setup-form");
  if (!form) return;
  const values = new FormData(form);
  const duration = Number(values.get("duration"));
  if (Number.isInteger(duration) && duration >= 10 && duration <= 600)
    prefs.duration = duration;
  write("ofcourse-preferences", prefs);
}
async function startGame(event) {
  event.preventDefault();
  if (aiBusy) return;
  const form = event.currentTarget;
  const values = new FormData(form);
  const error = document.querySelector("#setup-error");
  if (session && !await confirmAction("¿Empezar una nueva partida?", "Empezar")) return;
  if (!form.isConnected) return;
  error.textContent = "";
  const duration = Number(values.get("duration"));
  if (!Number.isInteger(duration) || duration < 10 || duration > 600) {
    error.textContent = "Elegí entre 10 y 600 segundos por ronda.";
    return;
  }
  capturePreferences();
  try {
    let deck;
    if (mode === "classic") {
      const error = selectionError(selectedCategories());
      if (error) throw new Error(error);
      deck = createDeck(availableCategories(), selectedCategories());
    } else {
      if (!navigator.onLine)
        throw new Error(
          "La generación con IA necesita conexión. Podés jugar con el mazo incluido.",
        );
      aiBusy = true;
      const submit = form.querySelector("[type=submit]");
      submit.disabled = true;
      submit.textContent = "Generando…";
      form.setAttribute("aria-busy", "true");
      const endpoint = new URL(configuration.ai.endpoint, location.origin);
      if (
        !["https:", "http:"].includes(endpoint.protocol) ||
        (location.protocol === "https:" && endpoint.protocol !== "https:")
      )
        throw new Error("La dirección del servicio de IA no es válida.");
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(values.get("token")
            ? { Authorization: `Bearer ${values.get("token")}` }
            : {}),
        },
        body: JSON.stringify({
          category: values.get("theme").trim(),
          count: 12,
        }),
        signal: AbortSignal.timeout(60000),
        cache: "no-store",
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(
          body.message ||
            "No pudimos generar las tarjetas. Probá otra vez o usá el mazo incluido.",
        );
      if (
        !Array.isArray(body.cards) ||
        body.cards.length < 3 ||
        body.cards.length > 30 ||
        body.cards.some(
          (w) => typeof w !== "string" || !w.trim() || w.length > 100,
        )
      )
        throw new Error(
          "El servicio devolvió tarjetas inválidas. Probá otra vez.",
        );
      const uniqueWords = validCardList(body.cards, { maxCards: 30 });
      if (uniqueWords.length < 3) throw new Error("La IA no devolvió suficientes tarjetas diferentes. Probá otra vez.");
      deck = uniqueWords.map((word) => ({ word, category: values.get("theme").trim() }));
    }
    session = sessionFromDeck(deck, duration, mode);
    persistSession();
    go("game");
  } catch (cause) {
    if (document.querySelector("#setup-error"))
      document.querySelector("#setup-error").textContent =
        cause.name === "TimeoutError"
          ? "La IA tardó demasiado. Probá de nuevo o elegí el mazo incluido."
          : cause.message;
  } finally {
    aiBusy = false;
    const submit = document.querySelector("#setup-form [type=submit]");
    if (submit) {
      submit.disabled = false;
      submit.innerHTML = `${icon("star")}<span>Jugar</span>${icon("star")}`;
      submit.form.removeAttribute("aria-busy");
    }
  }
}
function tick() {
  if (!session || session.phase !== "running") return;
  const seconds = remainingSeconds(session.deadline);
  const counter = document.querySelector("#countdown");
  if (counter) counter.textContent = formatTime(seconds);
  if (seconds === 0) {
    session.phase = "expired";
    persistSession();
    syncScreenWakeLock();
    if (view === "game") {
      render(false);
      const announcement = document.querySelector("#game-announcement");
      if (announcement)
        announcement.textContent =
          "Terminó el tiempo. Dejen de escribir y comparen sus respuestas.";
    }
  }
}
setInterval(tick, 250);
document.addEventListener("visibilitychange", () => {
  tick();
  syncScreenWakeLock();
  void screenWakeLock.refresh();
});
window.addEventListener("focus", () => {
  tick();
  syncScreenWakeLock();
  void screenWakeLock.refresh();
});
window.addEventListener("pagehide", () => {
  void screenWakeLock.suspend();
});
window.addEventListener("pageshow", () => {
  tick();
  syncScreenWakeLock();
  void screenWakeLock.resume();
});
window.addEventListener("hashchange", () => {
  view = location.hash.slice(1) || "home";
  tick();
  render();
});
window.addEventListener("online", updateOfflineStatus);
window.addEventListener("offline", updateOfflineStatus);
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});
function updateOfflineStatus() {
  const node = document.querySelector("#offline-status");
  if (node) {
    node.classList.toggle("offline-ready", offlineReady);
    node.querySelector("span").textContent = offlineLabel();
  }
  const error = document.querySelector("#offline-error");
  if (error) {
    error.hidden = !offlineFailed;
    error.textContent = offlineFailed ? offlineLabel() : "";
  }
}
async function prepareOffline() {
  if (!import.meta.env.PROD) return;
  if (!("serviceWorker" in navigator)) {
    offlineFailed = true;
    updateOfflineStatus();
    return;
  }
  try {
    swRegistration = await navigator.serviceWorker.register(`${base}sw.js`, {
      scope: base,
    });
    const checkReady = () => {
      if (!navigator.serviceWorker.controller) return;
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        if (event.data?.type === "OFFLINE_STATUS") {
          offlineReady = event.data.ready;
          offlineFailed = !event.data.ready;
          updateOfflineStatus();
        }
      };
      navigator.serviceWorker.controller.postMessage(
        { type: "CHECK_OFFLINE", repair: navigator.onLine },
        [channel.port2],
      );
    };
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      checkReady();
      if (pendingUpdate && !session && !refreshing) {
        refreshing = true;
        location.reload();
      }
    });
    await navigator.serviceWorker.ready;
    checkReady();
    if (swRegistration.waiting) {
      pendingUpdate = true;
      render(false);
    }
    swRegistration.addEventListener("updatefound", () => {
      const worker = swRegistration.installing;
      worker?.addEventListener("statechange", () => {
        if (
          worker.state === "installed" &&
          navigator.serviceWorker.controller
        ) {
          pendingUpdate = true;
          render(false);
        }
        if (worker.state === "redundant" && !offlineReady) {
          offlineFailed = true;
          updateOfflineStatus();
        }
      });
    });
  } catch {
    offlineFailed = true;
    updateOfflineStatus();
  }
}
async function init() {
  try {
    const response = await fetch(`${base}data/catalog.json`);
    if (!response.ok) throw new Error("catalog");
    catalog = await response.json();
    if (session && !session.remainingCards) {
      // Recover a reserve for classic games saved before card replacement existed.
      const categoryIds = catalog.categories
        .filter((category) =>
          session.cards.some((card) => card.category === category.name),
        )
        .map((category) => category.id);
      const used = new Set(
        session.cards.map((card) => normalizeWord(card.word)),
      );
      session.remainingCards =
        categoryIds.length && session.source !== "ai"
          ? createDeck(catalog.categories, categoryIds).filter(
              (card) => !used.has(normalizeWord(card.word)),
            )
          : [];
      persistSession();
    }
    try {
      const configResponse = await fetch(`${base}config.json`, {
        cache: "no-cache",
      });
      if (configResponse.ok) configuration = await configResponse.json();
    } catch {}
    tick();
    render(false);
    prepareOffline();
  } catch {
    app.innerHTML = `<main class="content read-content" id="main"><h1>No pudimos abrir el mazo.</h1><p>Conectate a internet para descargar OfCourse por primera vez.</p><button class="button button-primary" id="retry">Reintentar</button></main>`;
    document.querySelector("#retry").addEventListener("click", init);
  }
}
init();
