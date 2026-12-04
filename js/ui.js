/* Ventana emergente (modal con foco controlado) y avisos tipo toast. */
(function () {
  var SIG = window.SIG, $ = SIG.$;
  var ui = (SIG.ui = {});
  var lastFocus = null, onCloseCb = null;

  function focusables(root) {
    return SIG.$$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', root)
      .filter(function (el) { return el.offsetParent !== null; });
  }

  /* opts: { title, body (HTML), actions: [{label, kind, close, onClick}], onOpen(el), onClose() } */
  ui.modal = function (opts) {
    var root = $('#modal');
    lastFocus = document.activeElement;
    onCloseCb = opts.onClose || null;
    $('#modalTitle').textContent = opts.title || '';
    $('#modalBody').innerHTML = opts.body || '';
    var foot = $('#modalFoot');
    foot.innerHTML = '';
    (opts.actions || [{ label: 'Cerrar', kind: 'secondary' }]).forEach(function (act) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-' + (act.kind || 'secondary');
      b.textContent = act.label;
      b.addEventListener('click', function () {
        var keep = act.onClick ? act.onClick(b) === false : false;
        if (!keep && act.close !== false) ui.closeModal();
      });
      foot.appendChild(b);
    });
    root.hidden = false;
    document.body.classList.add('no-scroll');
    if (opts.onOpen) opts.onOpen($('#modalBody'));
    var f = focusables($('.modal', root));
    var target = $('#modalBody [autofocus]') || f[f.length > 1 ? 1 : 0] || $('#modalClose');
    (target || $('#modalClose')).focus();
  };
  ui.closeModal = function () {
    var root = $('#modal');
    if (root.hidden) return;
    root.hidden = true;
    document.body.classList.remove('no-scroll');
    if (onCloseCb) { var cb = onCloseCb; onCloseCb = null; cb(); }
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };
  ui.isModalOpen = function () { return !$('#modal').hidden; };

  document.addEventListener('keydown', function (e) {
    if (!ui.isModalOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); ui.closeModal(); return; }
    if (e.key === 'Tab') {
      var f = focusables($('#modal .modal'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#modal').addEventListener('mousedown', function (e) { if (e.target === this) ui.closeModal(); });
  $('#modalClose').innerHTML = SIG.icon('x');
  $('#modalClose').addEventListener('click', ui.closeModal);

  /* Toast: 4 s, anunciado a lectores de pantalla. */
  ui.toast = function (msg, kind) {
    var box = $('#toasts');
    var t = document.createElement('div');
    t.className = 'toast toast-' + (kind || 'ok');
    t.innerHTML = '<span class="toast-mark" aria-hidden="true">' + ({ ok: '✓', info: 'i', warn: '!', danger: '✕' }[kind || 'ok']) + '</span><span></span>';
    t.lastChild.textContent = msg;
    box.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.remove(); }, 300);
    }, 4000);
    while (box.children.length > 3) box.removeChild(box.firstChild);
  };
})();
