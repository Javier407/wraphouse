/* Wrap House Design — consentimiento de cookies (Google Consent Mode v2)
 *
 * - Categorías: "analytics" (Google Analytics 4) y "media" (videos de TikTok incrustados).
 * - Por defecto TODO está denegado hasta que la persona elige (ver snippet inline del <head>).
 * - La elección se guarda en localStorage (clave wh_consent_v1), 12 meses.
 * - API pública: window.WH_consent.open() reabre el panel · .has('media') · .onChange(fn)
 */
(function () {
  'use strict';

  var KEY = 'wh_consent_v1';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  var listeners = [];

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && typeof c.ts === 'number' && Date.now() - c.ts < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }

  function write(analytics, media) {
    var c = { analytics: !!analytics, media: !!media, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  function applyToGoogle(c) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied'
      /* ad_storage, ad_user_data y ad_personalization siguen siempre en "denied":
         el sitio no usa publicidad ni remarketing. */
    });
  }

  function notify(c) {
    listeners.forEach(function (fn) { try { fn(c); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('wh-consent', { detail: c })); } catch (e) {}
  }

  function apply(c) {
    applyToGoogle(c);
    notify(c);
  }

  /* ── UI ─────────────────────────────────────────────────── */
  var root, current = read();

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html) n.innerHTML = html;
    return n;
  }

  function close() {
    if (root) { root.remove(); root = null; }
  }

  function save(analytics, media) {
    current = write(analytics, media);
    apply(current);
    close();
  }

  function build(showPrefs) {
    close();
    root = el('div', { id: 'whc', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'whc-t' });
    var checked = function (v) { return v ? ' checked' : ''; };
    root.innerHTML =
      '<div class="whc-card">' +
        '<h2 id="whc-t">Tu privacidad, tu decisión</h2>' +
        '<p class="whc-txt">Usamos cookies propias y de terceros para medir cómo se usa el sitio (Google Analytics) ' +
          'y para mostrar los videos de TikTok. Puedes aceptar, rechazar o elegir. ' +
          '<a href="privacidad.html#cookies">Más información</a></p>' +
        '<div class="whc-prefs"' + (showPrefs ? '' : ' hidden') + '>' +
          '<label class="whc-row"><span><b>Necesarias</b><small>Guardan tu elección de cookies. Siempre activas.</small></span>' +
            '<input type="checkbox" checked disabled></label>' +
          '<label class="whc-row"><span><b>Analítica</b><small>Google Analytics 4: qué secciones ves y en qué das clic, de forma agregada.</small></span>' +
            '<input type="checkbox" id="whc-an"' + checked(current && current.analytics) + '></label>' +
          '<label class="whc-row"><span><b>Videos de terceros</b><small>Videos de TikTok incrustados. TikTok puede instalar sus propias cookies.</small></span>' +
            '<input type="checkbox" id="whc-me"' + checked(current && current.media) + '></label>' +
        '</div>' +
        '<div class="whc-btns">' +
          (showPrefs
            ? '<button type="button" class="whc-b whc-sec" data-a="save">Guardar selección</button>'
            : '<button type="button" class="whc-b whc-sec" data-a="prefs">Configurar</button>') +
          '<button type="button" class="whc-b whc-sec" data-a="reject">Solo necesarias</button>' +
          '<button type="button" class="whc-b whc-pri" data-a="accept">Aceptar todo</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'accept') save(true, true);
      else if (a === 'reject') save(false, false);
      else if (a === 'prefs') build(true);
      else if (a === 'save') save(root.querySelector('#whc-an').checked, root.querySelector('#whc-me').checked);
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && current) close(); });
  }

  window.WH_consent = {
    open: function () { build(true); },
    has: function (cat) { return !!(current && current[cat]); },
    onChange: function (fn) { listeners.push(fn); }
  };

  function init() {
    if (current) { applyToGoogle(current); notify(current); }
    else build(false);
    document.querySelectorAll('[data-open-cookies]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); window.WH_consent.open(); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
