import { analyzeCustomText, MAX_IMPORT_BYTES, parseCustomImport, saveCustomCards, serializeCustomCards } from "./custom-cards.js";

function download(content, name, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mountCustomEditor({ dialog, state, escape, icon, onSaved, onBack, onClose }) {
  let draft = state.cards.join("\n");
  const initial = draft;
  let view = "editor";
  let status = "";
  let problem = "";
  let active = true;
  dialog.addEventListener("close", () => { active = false; }, { once: true });
  const byId = (id) => dialog.querySelector(`#${id}`);
  const click = (id, action) => byId(id)?.addEventListener("click", action);
  const header = (title, caption = "") => `<div class="drawer-heading"><div><h2 id="dialog-title" tabindex="-1">${title}</h2>${caption ? `<p>${caption}</p>` : ""}</div></div>`;
  const focusHeading = () => byId("dialog-title")?.focus({ preventScroll: true });
  const fail = (error) => { problem = error.message; renderEditor(); byId("custom-error")?.focus(); };

  function preview() {
    const result = analyzeCustomText(draft);
    byId("custom-count").textContent = `${result.cards.length} ${result.cards.length === 1 ? "tarjeta" : "tarjetas"}${result.duplicates ? ` · ${result.duplicates} repetidas omitidas` : ""}`;
    byId("custom-preview").innerHTML = result.cards.slice(0, 6).map((word) => `<li>${escape(word)}</li>`).join("");
    byId("custom-error").textContent = result.errors.slice(0, 3).join(" ") || problem;
    byId("custom-notice").textContent = status;
    byId("custom-save").disabled = !!result.errors.length || state.locked || draft === initial;
    byId("custom-export").disabled = !!result.errors.length || state.locked;
    byId("custom-clear").disabled = state.locked || (!state.cards.length && !draft);
    return result;
  }
  function renderEditor() {
    if (!active || !dialog.isConnected) return;
    view = "editor";
    dialog.innerHTML = `${header("Personalizado", "Tarjetas de tu grupo, guardadas en este dispositivo.")}
      <div class="custom-editor-body"><button type="button" class="editor-back" id="custom-back">${icon("back")}Volver a categorías</button>
      ${state.error ? `<p class="note custom-storage-note">${escape(state.error)}</p>` : ""}
      ${state.locked ? `<div class="custom-file-actions"><button type="button" id="custom-raw">Exportar copia original</button><button type="button" id="custom-reset">Restablecer mazo</button></div>` : ""}
      <label class="custom-label" for="custom-text">Tus tarjetas</label><p class="custom-hint" id="custom-hint">Una por renglón. Nombres y frases breves, hasta 100 caracteres por tarjeta. Máximo 500.</p>
      <textarea id="custom-text" rows="6" spellcheck="false" aria-describedby="custom-hint custom-count custom-error" ${state.locked ? "readonly" : ""} placeholder="Nico&#10;La casa de Ana&#10;Plaza del barrio">${escape(draft)}</textarea>
      <p id="custom-count" class="custom-count" role="status"></p><p id="custom-error" class="error" role="alert" tabindex="-1"></p><p id="custom-notice" class="custom-hint" role="status"></p>
      <div class="custom-file-actions"><button type="button" id="custom-import" ${state.locked ? "disabled" : ""}>Importar archivo</button><button type="button" id="custom-export">Exportar</button><button type="button" id="custom-clear" ${state.locked || (!state.cards.length && !draft) ? "disabled" : ""}>Vaciar mazo</button></div>
      <input type="file" id="custom-file" accept="application/json,.json" aria-label="Archivo de Personalizado" hidden>
      <details class="custom-preview"><summary>Vista previa</summary><ul id="custom-preview"></ul></details>
      <p class="custom-hint">Exportar descarga lo escrito. Importá ese archivo para llevarlo a otro celular o a Mercurio. No se sincroniza automáticamente.</p></div>
      <div class="drawer-bottom custom-editor-actions"><button type="button" class="button button-secondary" id="custom-cancel">Cancelar</button><button type="button" class="button button-primary" id="custom-save">Guardar</button></div>`;
    byId("custom-text").addEventListener("input", (event) => { draft = event.target.value; status = ""; problem = ""; preview(); });
    click("custom-back", () => requestLeave(false));
    click("custom-cancel", () => requestLeave(false));
    click("custom-save", () => {
      const result = preview();
      if (result.errors.length || state.locked) return;
      try { onSaved(saveCustomCards(result.cards)); } catch (error) { fail(error); }
    });
    click("custom-export", () => {
      try {
        const result = preview();
        if (result.errors.length) return;
        download(serializeCustomCards(result.cards), "OfCourse-personalizado.json");
        status = "Archivo preparado para descargar. Guardá los cambios para usar este borrador en el juego.";
        preview();
      } catch (error) { fail(error); }
    });
    click("custom-import", () => byId("custom-file").click());
    byId("custom-file").addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        if (file.size > MAX_IMPORT_BYTES) throw new Error("El archivo supera los 256 KB permitidos.");
        const current = analyzeCustomText(draft);
        if (current.errors.length) throw new Error("Corregí las líneas señaladas antes de importar un archivo.");
        const content = await file.text();
        if (!active || !dialog.isConnected || view !== "editor") return;
        showImport(parseCustomImport(content), current.cards);
      } catch (error) { if (active && dialog.isConnected && view === "editor") fail(error); }
    });
    click("custom-clear", () => confirmInPanel("¿Vaciar Personalizado?", "Se borrarán las tarjetas guardadas y el borrador. La partida en curso se conserva.", "Vaciar mazo", () => onSaved(saveCustomCards([]))));
    click("custom-reset", () => confirmInPanel("¿Restablecer el mazo?", "Se reemplazará el contenido que no se pudo leer por un mazo vacío. Exportá primero la copia original si querés conservarlo.", "Restablecer", () => onSaved(saveCustomCards([], { reset: true }))));
    click("custom-raw", () => download(state.raw || "", "OfCourse-personalizado-respaldo.txt", "text/plain"));
    preview();
    focusHeading();
  }
  function confirmInPanel(title, body, action, accept) {
    view = "confirm";
    dialog.innerHTML = `${header(escape(title))}<div class="custom-editor-body"><p>${escape(body)}</p></div><div class="drawer-bottom custom-editor-actions"><button type="button" class="button button-secondary" id="custom-confirm-cancel">Seguir editando</button><button type="button" class="button button-primary" id="custom-confirm">${escape(action)}</button></div>`;
    click("custom-confirm-cancel", renderEditor);
    click("custom-confirm", () => { try { accept(); } catch (error) { fail(error); } });
    byId("custom-confirm-cancel").focus();
  }
  function showImport(imported, current) {
    view = "import";
    dialog.innerHTML = `${header("Importar tarjetas", "Revisá el resultado antes de aplicarlo al borrador.")}<div class="custom-editor-body"><fieldset class="custom-import-options"><legend>¿Cómo querés importarlas?</legend><label><input type="radio" name="custom-import-mode" value="merge" checked>Combinar con lo escrito</label><label><input type="radio" name="custom-import-mode" value="replace">Reemplazar lo escrito</label></fieldset><p id="custom-import-count" role="status"></p><p id="custom-import-error" class="error" role="alert"></p><ul class="custom-import-preview" id="custom-import-preview"></ul><p class="custom-hint">El mazo guardado se actualiza recién al tocar Guardar.</p></div><div class="drawer-bottom custom-editor-actions"><button type="button" class="button button-secondary" id="custom-import-cancel">Cancelar</button><button type="button" class="button button-primary" id="custom-import-apply">Aplicar al borrador</button></div>`;
    const result = () => {
      const replace = dialog.querySelector('[name="custom-import-mode"]:checked').value === "replace";
      return { replace, ...analyzeCustomText((replace ? imported.cards : [...current, ...imported.cards]).join("\n")) };
    };
    const update = () => {
      const value = result();
      const added = value.replace ? imported.cards.length : value.cards.length - current.length;
      byId("custom-import-count").textContent = value.replace
        ? `${value.cards.length} tarjetas reemplazarán el borrador.`
        : `${added} nuevas · ${value.duplicates + imported.duplicates} repetidas omitidas · ${value.cards.length} tarjetas en total.`;
      byId("custom-import-error").textContent = value.errors.join(" ");
      byId("custom-import-apply").disabled = !!value.errors.length;
      byId("custom-import-preview").innerHTML = value.cards.slice(0, 8).map((word) => `<li>${escape(word)}</li>`).join("");
    };
    dialog.querySelectorAll('[name="custom-import-mode"]').forEach((radio) => radio.addEventListener("change", update));
    click("custom-import-cancel", renderEditor);
    click("custom-import-apply", () => {
      const value = result();
      if (value.errors.length) return;
      draft = value.cards.join("\n");
      status = "Importación aplicada al borrador. Tocá Guardar para conservarla.";
      renderEditor();
    });
    update();
    focusHeading();
  }
  function requestLeave(closeDialog = false) {
    if (!active) return;
    if (view !== "editor") { renderEditor(); return; }
    const leave = closeDialog ? onClose : onBack;
    if (draft === initial) { leave(); return; }
    confirmInPanel("¿Descartar los cambios?", "Lo que escribiste todavía no se guardó. El mazo anterior se conserva.", "Descartar", leave);
  }
  renderEditor();
  return { requestLeave, dispose: () => { active = false; } };
}
