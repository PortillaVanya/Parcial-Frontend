/* Utilidades generales: escape de HTML, memoria local, iconos y componentes pequeños. */
(function () {
  var SIG = (window.SIG = window.SIG || {});

  SIG.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  SIG.$ = function (sel, root) { return (root || document).querySelector(sel); };
  SIG.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Memoria local del navegador (con protección si está bloqueada). */
  SIG.store = {
    get: function (key, fallback) {
      try { var v = localStorage.getItem('sigedin:' + key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('sigedin:' + key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
    }
  };

  /* Iconos (trazos SVG simples). */
  var ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z"/><path d="M4 19a2 2 0 012-2h13"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    filecheck: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 14l2 2 4-4"/>',
    file: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>',
    zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    flask: '<path d="M9 3h6M10 3v6L4 20h16l-6-11V3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
    bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21h4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 4M12 17h.01"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'
  };
  SIG.icon = function (name, size) {
    var s = size || 20;
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  };

  /* Insignia de estado: color + icono + texto (no depende solo del color). */
  SIG.badge = function (text, kind) {
    var mark = { ok: '✓', warn: '!', danger: '✕', info: 'i', neutral: '•' }[kind || 'neutral'];
    return '<span class="badge badge-' + (kind || 'neutral') + '"><span aria-hidden="true">' + mark + '</span> ' + SIG.esc(text) + '</span>';
  };

  SIG.fmtNota = function (n) { return n == null ? '—' : Number(n).toFixed(1); };
  /* Promedio parcial ponderado: cortes de 30 %, 30 % y 40 %. */
  SIG.promedio = function (notas) {
    if (!notas) return null;
    var w = { c1: 0.3, c2: 0.3, c3: 0.4 }, sum = 0, peso = 0;
    Object.keys(w).forEach(function (k) { if (notas[k] != null) { sum += notas[k] * w[k]; peso += w[k]; } });
    return peso ? sum / peso : null;
  };
  SIG.fmtFecha = function (iso) {
    var p = String(iso).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  SIG.hoyISO = function () {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };

  /* Estados de carga, vacío y error reutilizables. */
  SIG.emptyState = function (title, text, actionHtml) {
    return '<div class="state"><div class="state-ico">' + SIG.icon('inbox', 32) + '</div><h3>' + SIG.esc(title) + '</h3><p>' + SIG.esc(text || '') + '</p>' + (actionHtml || '') + '</div>';
  };
  SIG.errorState = function (text, retryLabel) {
    return '<div class="state state-error" role="alert"><div class="state-ico">' + SIG.icon('alert', 32) + '</div><h3>No se pudo mostrar esta vista</h3><p>' + SIG.esc(text || 'Intenta de nuevo.') + '</p><button class="btn btn-secondary" type="button" data-retry>' + SIG.esc(retryLabel || 'Reintentar') + '</button></div>';
  };
  SIG.skeleton = function (kind) {
    if (kind === 'table') {
      return '<div class="skeleton-wrap" role="status" aria-label="Cargando tabla"><div class="skeleton sk-h"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div><div class="skeleton sk-row"></div></div>';
    }
    if (kind === 'cards') {
      return '<div class="skeleton-wrap" role="status" aria-label="Cargando tarjetas"><div class="skeleton sk-h"></div><div class="skeleton-grid"><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card"></div></div></div>';
    }
    return '<div class="skeleton-wrap" role="status" aria-label="Cargando contenido"><div class="skeleton sk-h"></div><div class="skeleton sk-card"></div><div class="skeleton sk-card tall"></div></div>';
  };

  /* Estado compartido de la sesión. */
  SIG.state = {
    periodo: SIG.store.get('periodo', window.MOCK.periodoActual),
    favs: SIG.store.get('favs', [])
  };
  SIG.isFav = function (id) { return SIG.state.favs.indexOf(id) !== -1; };
  SIG.toggleFav = function (id) {
    var i = SIG.state.favs.indexOf(id);
    if (i === -1) SIG.state.favs.push(id); else SIG.state.favs.splice(i, 1);
    SIG.store.set('favs', SIG.state.favs);
    return i === -1;
  };
  SIG.cursosDe = function (periodo) { return window.MOCK.asignaturas.filter(function (a) { return a.periodo === periodo; }); };
  SIG.cursoPorId = function (id) { return window.MOCK.asignaturas.filter(function (a) { return a.id === id; })[0]; };
  SIG.colorIdx = function (a) { var n = parseInt(String(a.id).replace(/\D/g, ''), 10) || 1; return (n - 1) % 6; };
})();
