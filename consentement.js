(() => {
  "use strict";
  const VERSION = "2026-12-07";
  const STORAGE_KEY = "codex-prime-consentement";
  let saved = readConsent();
  let overlay, firstScreen, settingsScreen, statisticsToggle, videoToggle, status;

  function addMonths(date, months) {
    const result = new Date(date.getTime());
    const day = result.getDate();
    result.setMonth(result.getMonth() + months);
    if (result.getDate() < day) result.setDate(0);
    return result;
  }

  function readConsent() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!value) return null;
      const date = Date.parse(value.date), expiry = Date.parse(value.expiresAt);
      if (value.version !== VERSION || !Number.isFinite(date) || !Number.isFinite(expiry) ||
          expiry <= Date.now() || expiry > addMonths(new Date(date), 6).getTime() ||
          !value.choices || typeof value.choices.statistics !== "boolean" ||
          typeof value.choices.video !== "boolean") {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return value;
    } catch (_) { return null; }
  }

  function hasConsent(category) {
    return !!(saved && saved.version === VERSION && saved.choices && saved.choices[category] === true);
  }

  function storeChoices(choices) {
    const revokeStatistics = !!(saved && saved.choices && saved.choices.statistics && choices.statistics !== true);
    const now = new Date();
    const record = {
      version: VERSION,
      date: now.toISOString(),
      expiresAt: addMonths(now, 6).toISOString(),
      choices: { statistics: choices.statistics === true, video: choices.video === true }
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(record)); }
    catch (_) { if (status) status.textContent = "Le navigateur n’a pas permis d’enregistrer vos choix."; }
    saved = record;
    document.dispatchEvent(new CustomEvent("codexprime:consentchange", { detail: record }));
    applyConsentToEmbeds();
    overlay.hidden = true;
    if (revokeStatistics) window.location.reload();
  }

  function showSettings() {
    overlay.hidden = false;
    firstScreen.hidden = true;
    settingsScreen.hidden = false;
    statisticsToggle.checked = hasConsent("statistics");
    videoToggle.checked = hasConsent("video");
    statisticsToggle.dispatchEvent(new Event("change"));
    videoToggle.dispatchEvent(new Event("change"));
    requestAnimationFrame(() => statisticsToggle.focus());
  }

  function createPanel() {
    overlay = document.createElement("div");
    overlay.id = "cp-consent-overlay";
    overlay.className = "cp-consent-overlay";
    overlay.hidden = true;
    overlay.innerHTML = [
      '<section class="cp-consent-dialog" role="dialog" aria-modal="true" aria-labelledby="cp-consent-title" aria-describedby="cp-consent-description" tabindex="-1">',
      '<h2 id="cp-consent-title">Paramétrer vos choix</h2>',
      '<div id="cp-consent-first">',
      '<p id="cp-consent-description">Vous pouvez choisir les services autorisés. Aucun service optionnel n’est activé sans votre accord.</p>',
      '<p><a href="cookies.html">En savoir plus sur les cookies et les données</a></p>',
      '<div class="cp-consent-actions">',
      '<button type="button" class="cp-consent-button" data-action="reject">Tout refuser</button>',
      '<button type="button" class="cp-consent-button" data-action="customize">Personnaliser</button>',
      '<button type="button" class="cp-consent-button" data-action="accept">Tout accepter</button>',
      '</div></div>',
      '<div id="cp-consent-settings" hidden>',
      '<p class="cp-consent-intro">Les deux usages sont désactivés par défaut. Activez uniquement ceux que vous souhaitez autoriser.</p>',
      '<div class="cp-consent-choice"><div><strong>Statistiques (outil : à préciser)</strong><span>Mesure d’audience, uniquement si un outil est configuré.</span></div>',
      '<label class="cp-consent-switch"><input id="cp-consent-statistics" type="checkbox"><span class="cp-consent-switch-ui" aria-hidden="true"></span><span class="cp-consent-switch-state">Non</span></label></div>',
      '<div class="cp-consent-choice"><div><strong>Vidéos et contenus intégrés (YouTube, cartes)</strong><span>Les contenus externes ne sont chargés qu’après votre accord et votre clic sur leur bouton d’affichage.</span></div>',
      '<label class="cp-consent-switch"><input id="cp-consent-video" type="checkbox"><span class="cp-consent-switch-ui" aria-hidden="true"></span><span class="cp-consent-switch-state">Non</span></label></div>',
      '<p class="cp-consent-retention">Votre choix est conservé six mois au maximum. Vous pouvez le modifier à tout moment depuis le pied de page.</p>',
      '<div class="cp-consent-actions"><button type="button" class="cp-consent-button" data-action="reject">Tout refuser</button>',
      '<button type="button" class="cp-consent-button" data-action="save">Enregistrer mes choix</button></div>',
      '<p class="cp-consent-status" role="status" aria-live="polite"></p></div></section>'
    ].join("");
    document.body.append(overlay);
    firstScreen = overlay.querySelector("#cp-consent-first");
    settingsScreen = overlay.querySelector("#cp-consent-settings");
    statisticsToggle = overlay.querySelector("#cp-consent-statistics");
    videoToggle = overlay.querySelector("#cp-consent-video");
    status = overlay.querySelector(".cp-consent-status");

    overlay.addEventListener("click", event => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      if (button.dataset.action === "reject") storeChoices({ statistics: false, video: false });
      if (button.dataset.action === "accept") storeChoices({ statistics: true, video: true });
      if (button.dataset.action === "customize") showSettings();
      if (button.dataset.action === "save") storeChoices({ statistics: statisticsToggle.checked, video: videoToggle.checked });
    });
    [statisticsToggle, videoToggle].forEach(input => input.addEventListener("change", () => {
      input.parentElement.querySelector(".cp-consent-switch-state").textContent = input.checked ? "Oui" : "Non";
    }));
    document.addEventListener("keydown", event => {
      if (overlay.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        storeChoices({ statistics: false, video: false });
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...overlay.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')];
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
  }

  function renderEmbed(element, type) {
    if (element.dataset.cpPrepared === "true") return;
    element.dataset.cpPrepared = "true";
    const note = document.createElement("p");
    note.className = "cp-consent-embed-note";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cp-consent-embed-button";
    button.textContent = type === "video" ? "Afficher la vidéo" : "Afficher la carte";
    button.disabled = !hasConsent("video");
    note.textContent = hasConsent("video")
      ? "Le contenu sera chargé uniquement après votre clic."
      : "Ce contenu externe est bloqué. Autorisez les vidéos et contenus intégrés dans vos préférences pour l’afficher.";
    button.addEventListener("click", () => {
      if (!hasConsent("video")) { showSettings(); return; }
      let url;
      try { url = new URL(element.dataset.src || "", window.location.href); } catch (_) { return; }
      const allowedHosts = ["www.youtube-nocookie.com", "www.google.com", "maps.google.com", "www.openstreetmap.org"];
      if (url.protocol !== "https:" || !allowedHosts.includes(url.hostname)) return;
      const frame = document.createElement("iframe");
      frame.src = url.href;
      frame.title = element.dataset.title || (type === "video" ? "Vidéo intégrée" : "Carte intégrée");
      frame.loading = "lazy";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allow = type === "video" ? "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" : "fullscreen";
      frame.allowFullscreen = true;
      element.replaceChildren(frame);
    });
    element.replaceChildren(note, button);
  }

  function applyConsentToEmbeds() {
    document.querySelectorAll("[data-consent-video], [data-consent-map]").forEach(el => {
      const type = el.hasAttribute("data-consent-video") ? "video" : "map";
      if (!hasConsent("video") && el.querySelector("iframe")) el.dataset.cpPrepared = "false";
      renderEmbed(el, type);
    });
    document.querySelectorAll("[data-consent-video], [data-consent-map]").forEach(el => {
      const button = el.querySelector("button");
      const note = el.querySelector(".cp-consent-embed-note");
      if (button && !el.querySelector("iframe")) {
        button.disabled = !hasConsent("video");
        if (note) note.textContent = hasConsent("video")
          ? "Le contenu sera chargé uniquement après votre clic."
          : "Ce contenu externe est bloqué. Autorisez les vidéos et contenus intégrés dans vos préférences pour l’afficher.";
      }
    });
  }

  function loadStatisticsScript(url, attributes) {
    if (!hasConsent("statistics")) return false;
    let parsed;
    try { parsed = new URL(url, window.location.href); } catch (_) { return false; }
    if (parsed.protocol !== "https:") return false;
    const script = document.createElement("script");
    script.src = parsed.href;
    script.async = true;
    script.dataset.cpConsent = "statistics";
    Object.entries(attributes || {}).forEach(([key, value]) => {
      if (!["id", "class", "src", "onload", "onerror"].includes(key)) script.setAttribute(key, String(value));
    });
    document.head.append(script);
    return true;
  }

  function init() {
    createPanel();
    document.querySelectorAll("[data-open-consent]").forEach(link => link.addEventListener("click", event => {
      event.preventDefault();
      showSettings();
    }));
    applyConsentToEmbeds();
    if (!saved) {
      overlay.hidden = false;
      firstScreen.hidden = false;
      settingsScreen.hidden = true;
      requestAnimationFrame(() => overlay.querySelector('[data-action="reject"]').focus());
    }
  }

  window.CodexPrimeConsent = Object.freeze({
    version: VERSION, hasConsent, openSettings: showSettings, loadStatisticsScript
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();