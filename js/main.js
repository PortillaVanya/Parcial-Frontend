/* Arranque: navegación, tema, menú móvil, menús desplegables y ayuda. */
(function () {
  var SIG = window.SIG, $ = SIG.$, $$ = SIG.$$, M = window.MOCK, esc = SIG.esc;

  var ROUTES = [
    { key: 'inicio', view: 'inicio', label: 'Inicio', icon: 'home', skeleton: 'default' },
    { key: 'mis-unidades', view: 'misUnidades', label: 'Mis unidades', icon: 'layers', skeleton: 'cards' },
    { key: 'cursos', view: 'cursos', label: 'Cursos', icon: 'book', skeleton: 'table' },
    { key: 'planeacion', view: 'planeacion', label: 'Planeación', icon: 'calendar', skeleton: 'table' },
    { key: 'habilitaciones', view: 'habilitaciones', label: 'Habilitaciones', icon: 'filecheck', skeleton: 'table' },
    { key: 'supletorios', view: 'supletorios', label: 'Supletorios', icon: 'file', skeleton: 'table' },
    { key: 'curso-intensivo', view: 'cursoIntensivo', label: 'Curso intensivo', icon: 'zap', skeleton: 'cards' },
    { key: 'ciecyt', view: 'ciecyt', label: 'Ciecyt', icon: 'flask', skeleton: 'cards' },
    { key: 'servicios', view: 'servicios', label: 'Servicios', icon: 'grid', skeleton: 'cards' }
  ];

  /* ---------- Iconos de la cabecera ---------- */
  $('#menuBtn').innerHTML = SIG.icon('menu', 22);
  $('#sidebarClose').innerHTML = SIG.icon('x', 20);
  $('#notifBtn').innerHTML = SIG.icon('bell', 20);
  $('#helpBtn').innerHTML = SIG.icon('help', 20);
  var est = M.estudiante;
  $('#avatar').textContent = est.nombre.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('');
  $('#profileName').textContent = est.nombreCorto;

  /* ---------- Navegación lateral ---------- */
  $('#nav').innerHTML = ROUTES.map(function (r) {
    return '<a class="nav-item" href="#/' + r.key + '" data-key="' + r.key + '">' + SIG.icon(r.icon, 20) + '<span>' + r.label + '</span></a>';
  }).join('');

  /* ---------- Drawer en móvil ---------- */
  var sidebar = $('#sidebar');
  function isMobile() { return window.innerWidth <= 1024; }
  function syncDrawerState() {
    if (isMobile() && !sidebar.classList.contains('open')) sidebar.setAttribute('aria-hidden', 'true');
    else sidebar.removeAttribute('aria-hidden');
  }
  function openDrawer() {
    sidebar.classList.add('open');
    sidebar.removeAttribute('aria-hidden');
    $('#overlay').hidden = false;
    $('#menuBtn').setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    var first = $('.nav-item.active', sidebar) || $('.nav-item', sidebar);
    if (first) first.focus();
  }
  function closeDrawer(returnFocus) {
    if (!sidebar.classList.contains('open')) return;
    sidebar.classList.remove('open');
    syncDrawerState();
    $('#overlay').hidden = true;
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    if (returnFocus) $('#menuBtn').focus();
  }
  syncDrawerState();
  $('#menuBtn').addEventListener('click', openDrawer);
  $('#sidebarClose').addEventListener('click', function () { closeDrawer(true); });
  $('#overlay').addEventListener('click', function () { closeDrawer(true); });
  $('#nav').addEventListener('click', function (e) { if (e.target.closest('.nav-item')) closeDrawer(false); });
  window.addEventListener('resize', function () {
    if (!isMobile()) closeDrawer(false);
    syncDrawerState();
  });

  /* ---------- Tema claro / oscuro (memoria local) ---------- */
  function applyTheme(t, silent) {
    document.documentElement.setAttribute('data-theme', t);
    SIG.store.set('tema', t);
    var dark = t === 'dark';
    $('#themeBtn').innerHTML = SIG.icon(dark ? 'sun' : 'moon', 20);
    $('#themeBtn').setAttribute('aria-pressed', String(dark));
    var lbl = dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
    $('#themeBtn').setAttribute('aria-label', lbl);
    $('#themeBtn').setAttribute('data-tip', lbl);
    if (!silent) SIG.ui.toast(dark ? 'Tema oscuro activado.' : 'Tema claro activado.', 'info');
  }
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light', true);
  $('#themeBtn').addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Menús desplegables (notificaciones y perfil) ---------- */
  var pops = [
    { btn: $('#notifBtn'), menu: $('#notifMenu') },
    { btn: $('#profileBtn'), menu: $('#profileMenu') }
  ];
  function closePops(except) {
    pops.forEach(function (p) {
      if (p.menu === except) return;
      p.menu.hidden = true; p.btn.setAttribute('aria-expanded', 'false');
    });
  }
  pops.forEach(function (p) {
    p.btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = p.menu.hidden;
      closePops(open ? p.menu : null);
      p.menu.hidden = !open;
      p.btn.setAttribute('aria-expanded', String(open));
      if (open) { var f = $('button,a', p.menu); if (f) f.focus(); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.popover-wrap')) closePops(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var openOne = pops.filter(function (p) { return !p.menu.hidden; })[0];
      closePops(null);
      if (openOne) openOne.btn.focus();
      closeDrawer(true);
      return;
    }
    if (e.key === 'Tab' && isMobile() && sidebar.classList.contains('open') && !SIG.ui.isModalOpen()) {
      var f = $$('#sidebarClose, .nav-item', sidebar).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  var leidas = SIG.store.get('notifLeidas', []);
  function renderNotifs() {
    var pend = M.notificaciones.filter(function (n) { return leidas.indexOf(n.id) === -1; }).length;
    var notifLbl = 'Notificaciones' + (pend ? ' (' + pend + ' sin leer)' : '');
    $('#notifDot').style.display = pend ? 'block' : 'none';
    $('#notifBtn').setAttribute('aria-label', notifLbl);
    $('#notifBtn').setAttribute('data-tip', notifLbl);
    $('#notifMenu').innerHTML = '<div class="pop-title">Notificaciones</div>' +
      M.notificaciones.map(function (n) {
        var read = leidas.indexOf(n.id) !== -1;
        return '<div class="pop-item' + (read ? ' read' : '') + '"><p>' + esc(n.titulo) + '</p><small>' + esc(n.cuando) + '</small></div>';
      }).join('') +
      '<button class="btn btn-ghost block" type="button" id="markRead"' + (pend ? '' : ' disabled') + '>Marcar todas como leídas</button>';
    var mr = $('#markRead');
    if (mr) mr.addEventListener('click', function () {
      leidas = M.notificaciones.map(function (n) { return n.id; });
      SIG.store.set('notifLeidas', leidas);
      renderNotifs();
      SIG.ui.toast('Notificaciones marcadas como leídas.', 'ok');
    });
  }
  renderNotifs();

  $('#profileMenu').innerHTML =
    '<div class="pop-title"><strong>' + esc(est.nombre) + '</strong><small>' + esc(est.programa) + ' · Semestre ' + est.semestre + '</small><small>Código ' + esc(est.codigo) + '</small></div>' +
    '<button class="btn btn-ghost block left" type="button" id="logoutBtn">' + SIG.icon('logout', 18) + ' Cerrar sesión</button>';
  $('#logoutBtn').addEventListener('click', function () {
    closePops(null);
    SIG.ui.modal({
      title: 'Cerrar sesión',
      body: '<p>¿Deseas salir del portal académico? Tus preferencias guardadas en este navegador se conservarán.</p>',
      actions: [{ label: 'Cancelar', kind: 'secondary' },
        { label: 'Cerrar sesión', kind: 'primary', onClick: function () { SIG.ui.toast('Sesión cerrada.', 'info'); location.hash = '#/inicio'; } }]
    });
  });

  /* ---------- Ayuda rápida ---------- */
  $('#helpBtn').addEventListener('click', function () {
    SIG.ui.modal({
      title: 'Ayuda rápida',
      body: '<ul class="plain help-list">' +
        '<li><strong>Menú lateral:</strong> cambia entre módulos académicos. En pantallas pequeñas se abre desde el botón superior.</li>' +
        '<li><strong>Horario:</strong> haz clic en una asignatura para ver salón, docente y notas, o filtra desde la leyenda de colores.</li>' +
        '<li><strong>Tema claro / oscuro:</strong> usa el botón en la barra superior para alternar según tu preferencia.</li>' +
        '<li><strong>Favoritas y trámites:</strong> tus asignaturas favoritas y solicitudes se mantienen guardadas en el navegador.</li></ul>',
      actions: [{ label: 'Entendido', kind: 'primary' }]
    });
  });

  /* ---------- Enrutador por hash ---------- */
  var main = $('#main'), token = 0;
  function currentRoute() {
    var key = (location.hash || '').replace(/^#\/?/, '') || 'inicio';
    return ROUTES.filter(function (r) { return r.key === key; })[0] || ROUTES[0];
  }
  function render() {
    var route = currentRoute(), my = ++token;
    $$('.nav-item').forEach(function (a) {
      var on = a.getAttribute('data-key') === route.key;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('#pageTitle').textContent = route.label;
    document.title = route.label + ' · SIGEDIN Académico';
    closeDrawer(false);
    closePops(null);
    main.innerHTML = SIG.skeleton(route.skeleton);
    main.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      if (my !== token) return;
      try {
        main.innerHTML = '';
        SIG.views[route.view].render(main);
      } catch (err) {
        console.error(err);
        main.innerHTML = SIG.errorState('Hubo un problema al cargar ' + route.label + '.');
        var r = $('[data-retry]', main); if (r) r.addEventListener('click', render);
      }
      main.removeAttribute('aria-busy');
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }, 130);
  }
  window.addEventListener('hashchange', render);
  render();
})();
