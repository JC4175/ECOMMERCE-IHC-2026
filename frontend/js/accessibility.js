(function () {
  "use strict";

  const storageKey = "minimarket_escobar_accessibility";
  const defaults = {
    fontScale: 1,
    theme: "light",
    contrast: "normal",
    vision: "normal",
    saturation: "normal",
    lineSpacing: "standard",
    letterSpacing: "normal",
    wordSpacing: "normal",
    paragraphSpacing: "normal",
    highlightLinks: false,
    reduceMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };
  const allowed = {
    theme: ["light", "dark", "auto"],
    contrast: ["normal", "high", "soft"],
    vision: ["normal", "protanopia", "deuteranopia", "tritanopia"],
    saturation: ["low", "normal", "high", "gray"],
    lineSpacing: ["compact", "standard", "relaxed"],
    letterSpacing: ["normal", "wide", "wider"],
    wordSpacing: ["normal", "wide", "wider"],
    paragraphSpacing: ["normal", "relaxed", "wide"]
  };
  const fontScales = [1, 1.2, 1.4, 1.6, 1.8, 2];
  const originalFontStyles = new WeakMap();
  let preferences = { ...defaults };

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.keys(allowed).forEach(function (key) {
        if (allowed[key].includes(parsed[key])) preferences[key] = parsed[key];
      });
      if (fontScales.includes(parsed.fontScale)) preferences.fontScale = parsed.fontScale;
      if (typeof parsed.highlightLinks === "boolean") preferences.highlightLinks = parsed.highlightLinks;
      if (typeof parsed.reduceMotion === "boolean") preferences.reduceMotion = parsed.reduceMotion;
    }
  } catch (error) {
    console.error("No se pudieron cargar las preferencias de accesibilidad.", error);
  }

  const trigger = document.createElement("button");
  trigger.className = "accessibility-trigger";
  trigger.type = "button";
  trigger.setAttribute("aria-label", "Abrir opciones de accesibilidad");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "accessibilityDialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.innerHTML = '<i class="fa-solid fa-universal-access" aria-hidden="true"></i>';

  const dialog = document.createElement("dialog");
  dialog.className = "accessibility-dialog";
  dialog.id = "accessibilityDialog";
  dialog.setAttribute("aria-labelledby", "accessibilityTitle");
  dialog.innerHTML = `
    <div class="accessibility-dialog__content">
      <header class="accessibility-dialog__header">
        <div>
          <h2 id="accessibilityTitle">Accesibilidad</h2>
          <p>Personaliza la visualización de la tienda.</p>
        </div>
        <button class="accessibility-close" type="button" aria-label="Cerrar opciones de accesibilidad" autofocus>&times;</button>
      </header>
      <fieldset class="accessibility-group">
        <legend>Tamaño del texto</legend>
        <div class="accessibility-size-controls">
          <button class="accessibility-step" type="button" data-size-step="-1" aria-label="Disminuir tamaño del texto">A−</button>
          <output class="accessibility-size-value" id="accessibilityFontValue" aria-live="polite"></output>
          <button class="accessibility-step" type="button" data-size-step="1" aria-label="Aumentar tamaño del texto">A+</button>
          <button class="accessibility-step" type="button" data-size-reset aria-label="Restablecer tamaño del texto">Restablecer</button>
        </div>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Tema visual</legend>
        <div class="accessibility-options">
          <label class="accessibility-option"><input type="radio" name="theme" value="light"> Claro</label>
          <label class="accessibility-option"><input type="radio" name="theme" value="dark"> Oscuro</label>
          <label class="accessibility-option"><input type="radio" name="theme" value="auto"> Automático</label>
        </div>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Contraste (todas las opciones conservan contraste legible)</legend>
        <div class="accessibility-options">
          <label class="accessibility-option"><input type="radio" name="contrast" value="normal"> Normal</label>
          <label class="accessibility-option"><input type="radio" name="contrast" value="high"> Alto</label>
          <label class="accessibility-option"><input type="radio" name="contrast" value="soft"> Suave (AA)</label>
        </div>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Paleta adaptada</legend>
        <div class="accessibility-options">
          <label class="accessibility-option"><input type="radio" name="vision" value="normal"> Original</label>
          <label class="accessibility-option"><input type="radio" name="vision" value="protanopia"> Protanopía</label>
          <label class="accessibility-option"><input type="radio" name="vision" value="deuteranopia"> Deuteranopía</label>
          <label class="accessibility-option"><input type="radio" name="vision" value="tritanopia"> Tritanopía</label>
        </div>
        <small>Los estados también se identifican con texto e iconos.</small>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Saturación de color</legend>
        <div class="accessibility-options">
          <label class="accessibility-option"><input type="radio" name="saturation" value="low"> Baja</label>
          <label class="accessibility-option"><input type="radio" name="saturation" value="normal"> Normal</label>
          <label class="accessibility-option"><input type="radio" name="saturation" value="high"> Alta</label>
          <label class="accessibility-option"><input type="radio" name="saturation" value="gray"> Escala de grises</label>
        </div>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Espaciado del texto</legend>
        <div class="accessibility-selects">
          <label>Interlineado
            <select name="lineSpacing">
              <option value="compact">Compacto</option><option value="standard">Normal</option><option value="relaxed">Amplio</option>
            </select>
          </label>
          <label>Entre letras
            <select name="letterSpacing">
              <option value="normal">Normal</option><option value="wide">Amplio</option><option value="wider">Muy amplio</option>
            </select>
          </label>
          <label>Entre palabras
            <select name="wordSpacing">
              <option value="normal">Normal</option><option value="wide">Amplio</option><option value="wider">Muy amplio</option>
            </select>
          </label>
          <label>Entre párrafos
            <select name="paragraphSpacing">
              <option value="normal">Normal</option><option value="relaxed">Amplio</option><option value="wide">Muy amplio</option>
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset class="accessibility-group">
        <legend>Preferencias adicionales</legend>
        <label class="accessibility-toggle"><input type="checkbox" name="highlightLinks"> Subrayar enlaces</label>
        <label class="accessibility-toggle"><input type="checkbox" name="reduceMotion"> Reducir animaciones y transiciones</label>
      </fieldset>
      <footer class="accessibility-dialog__footer">
        <button class="accessibility-reset" type="button">Restablecer todas las opciones</button>
      </footer>
    </div>`;

  const status = document.createElement("div");
  status.className = "accessibility-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  document.body.append(trigger, dialog, status);

  function visitTextElements(root, callback) {
    if (root.nodeType === Node.ELEMENT_NODE && root.matches("input, textarea, select, button")) {
      callback(root);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const candidates = new Set();
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) candidates.add(walker.currentNode.parentElement);
    }
    candidates.forEach(callback);
    if (root.querySelectorAll) {
      root.querySelectorAll("input, textarea, select, button").forEach(callback);
    }
  }

  function scaleText(root, scale) {
    const elements = new Set();
    visitTextElements(root, function (element) {
      elements.add(element);
    });

    if (scale === 1) {
      elements.forEach(function (element) {
        const original = originalFontStyles.get(element);
        if (!original) return;
        if (original.value) element.style.setProperty("font-size", original.value, original.priority);
        else element.style.removeProperty("font-size");
        originalFontStyles.delete(element);
      });
      return;
    }

    elements.forEach(function (element) {
      if (!originalFontStyles.has(element)) {
        originalFontStyles.set(element, {
          value: element.style.getPropertyValue("font-size"),
          priority: element.style.getPropertyPriority("font-size"),
          computed: getComputedStyle(element).fontSize
        });
      }
    });

    elements.forEach(function (element) {
      const original = originalFontStyles.get(element);
      element.style.setProperty("font-size", `calc(${original.computed} * ${scale})`, "important");
    });
  }

  function applyPreferences() {
    document.body.dataset.theme = preferences.theme;
    document.body.dataset.contrast = preferences.contrast;
    document.body.dataset.vision = preferences.vision;
    document.body.dataset.saturation = preferences.saturation;
    document.body.dataset.lineSpacing = preferences.lineSpacing;
    document.body.dataset.letterSpacing = preferences.letterSpacing;
    document.body.dataset.wordSpacing = preferences.wordSpacing;
    document.body.dataset.paragraphSpacing = preferences.paragraphSpacing;
    document.body.dataset.links = preferences.highlightLinks ? "highlight" : "normal";
    document.body.dataset.reducedMotion = String(preferences.reduceMotion);
    document.body.dataset.textScale = String(preferences.fontScale);
    scaleText(document.body, preferences.fontScale);
    updateControls();
  }

  function updateControls() {
    dialog.querySelectorAll('input[type="radio"]').forEach(function (input) {
      input.checked = preferences[input.name] === input.value;
    });
    dialog.querySelectorAll("select").forEach(function (select) {
      select.value = preferences[select.name];
    });
    dialog.querySelector('[name="highlightLinks"]').checked = preferences.highlightLinks;
    dialog.querySelector('[name="reduceMotion"]').checked = preferences.reduceMotion;
    dialog.querySelector("#accessibilityFontValue").textContent = `${Math.round(preferences.fontScale * 100)}%`;
  }

  function savePreferences() {
    applyPreferences();
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch (error) {
      console.error("No se pudieron guardar las preferencias de accesibilidad.", error);
      status.textContent = "Los cambios se aplicaron, pero no se pudieron guardar para la próxima visita.";
      return;
    }
    status.textContent = "Preferencias de accesibilidad actualizadas.";
  }

  function closeDialog() {
    trigger.setAttribute("aria-expanded", "false");
    dialog.close();
  }

  trigger.addEventListener("click", function () {
    trigger.setAttribute("aria-expanded", "true");
    dialog.showModal();
  });
  dialog.querySelector(".accessibility-close").addEventListener("click", function () {
    closeDialog();
  });
  dialog.addEventListener("close", function () {
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus();
  });
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
    }
  });
  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeDialog();
  });
  dialog.addEventListener("change", function (event) {
    const control = event.target;
    if (control.name && Object.prototype.hasOwnProperty.call(allowed, control.name)) {
      preferences[control.name] = control.value;
    } else if (control.name === "highlightLinks") {
      preferences.highlightLinks = control.checked;
    } else if (control.name === "reduceMotion") {
      preferences.reduceMotion = control.checked;
    }
    savePreferences();
  });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        closeDialog();
      }
      return;
    }

    const step = event.target.closest("[data-size-step]");
    if (step) {
      const currentIndex = fontScales.indexOf(preferences.fontScale);
      const nextIndex = Math.max(0, Math.min(fontScales.length - 1, currentIndex + Number(step.dataset.sizeStep)));
      preferences.fontScale = fontScales[nextIndex];
      savePreferences();
    } else if (event.target.closest("[data-size-reset]")) {
      preferences.fontScale = defaults.fontScale;
      savePreferences();
    } else if (event.target.closest(".accessibility-reset")) {
      preferences = { ...defaults };
      savePreferences();
      status.textContent = "Se restablecieron todas las opciones de accesibilidad.";
    }
  });

  const observer = new MutationObserver(function (records) {
    if (preferences.fontScale === 1) return;
    records.forEach(function (record) {
      record.addedNodes.forEach(function (node) {
        if (node.nodeType === Node.ELEMENT_NODE) scaleText(node, preferences.fontScale);
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });

  applyPreferences();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.dataset.reducedMotion = "true";
  }
})();
