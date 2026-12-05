/* Curso intensivo: búsqueda, filtro por área e inscripción simulada (cupos dinámicos). */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$;

  function render(root) {
    var insc = SIG.store.get('intensivos', []);
    var f = { q: '', area: 'todas' };
    var areas = M.intensivos.map(function (c) { return c.area; }).filter(function (a, i, arr) { return arr.indexOf(a) === i; });

    root.innerHTML =
      '<div class="view-head"><h2>Curso intensivo</h2><p>Inscríbete en cursos intensivos de la intersemestral.</p></div>' +
      '<div class="banner" role="note"><span aria-hidden="true">' + SIG.icon('zap', 24) + '</span><div><strong>Inscripciones abiertas.</strong> Puedes cancelar tu inscripción mientras haya cupos disponibles. <span id="iCount"></span></div></div>' +
      '<div class="toolbar"><label class="field grow"><span>Buscar</span><input id="iQ" type="search" placeholder="Nombre del curso" /></label>' +
      '<label class="field"><span>Área</span><select id="iArea"><option value="todas">Todas</option>' + areas.map(function (a) { return '<option>' + esc(a) + '</option>'; }).join('') + '</select></label></div>' +
      '<div id="iList"></div>';

    function draw() {
      var q = f.q.trim().toLowerCase();
      $('#iCount', root).textContent = insc.length ? 'Inscrito en ' + insc.length + ' curso' + (insc.length > 1 ? 's' : '') + '.' : '';
      var l = M.intensivos.filter(function (c) { return (f.area === 'todas' || c.area === f.area) && (!q || c.nombre.toLowerCase().indexOf(q) !== -1); });
      $('#iList', root).innerHTML = l.length ? l.map(function (c) {
        var yo = insc.indexOf(c.id) !== -1, cupos = c.cupos - (yo ? 1 : 0);
        var btn = yo ? '<button class="btn btn-secondary" type="button" data-un="' + c.id + '">Cancelar inscripción</button>'
          : cupos <= 0 ? '<button class="btn btn-primary" type="button" disabled>Sin cupos</button>'
          : '<button class="btn btn-primary" type="button" data-in="' + c.id + '">Inscribirme</button>';
        return '<article class="card h-card"><div><h3>' + esc(c.nombre) + ' ' + (yo ? SIG.badge('Inscrito', 'ok') : '') + '</h3><div class="meta">' +
          '<span>' + SIG.icon('clock', 15) + esc(c.horario) + '</span><span>' + SIG.icon('calendar', 15) + esc(c.fechas) + '</span><span>' + esc(c.intensidad) + '</span><span>' + esc(c.area) + '</span>' +
          '<span>' + (cupos <= 0 ? SIG.badge('Sin cupos', 'danger') : SIG.badge(cupos + ' cupos', cupos <= 5 ? 'warn' : 'ok')) + '</span></div></div>' + btn + '</article>';
      }).join('') : SIG.emptyState(
        'Sin cursos',
        'No hay cursos intensivos con ese criterio.',
        (q || f.area !== 'todas') ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Limpiar filtros</button>' : ''
      );
    }

    $('#iQ', root).addEventListener('input', function () { f.q = this.value; draw(); });
    $('#iArea', root).addEventListener('change', function () { f.area = this.value; draw(); });
    $('#iList', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        f.q = ''; f.area = 'todas'; $('#iQ', root).value = ''; $('#iArea', root).value = 'todas';
        draw(); return;
      }
      var i = e.target.closest('[data-in]'), u = e.target.closest('[data-un]');
      if (i) {
        var c = M.intensivos.filter(function (x) { return x.id === i.getAttribute('data-in'); })[0];
        SIG.ui.modal({ title: 'Confirmar inscripción', body: '<p>Te inscribirás en <strong>' + esc(c.nombre) + '</strong>.</p><p class="muted small">' + esc(c.horario) + ' · ' + esc(c.fechas) + '</p>',
          actions: [{ label: 'Cancelar', kind: 'secondary' }, { label: 'Confirmar', kind: 'primary', onClick: function () {
            insc.push(c.id); SIG.store.set('intensivos', insc); SIG.ui.toast('Inscripción registrada en ' + c.nombre + '.', 'ok'); draw(); } }] });
      }
      if (u) {
        insc = insc.filter(function (x) { return x !== u.getAttribute('data-un'); }); SIG.store.set('intensivos', insc);
        SIG.ui.toast('Inscripción cancelada.', 'warn'); draw();
      }
    });
    draw();
  }
  SIG.views.cursoIntensivo = { render: render };
})();
