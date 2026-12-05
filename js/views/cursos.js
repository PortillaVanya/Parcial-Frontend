/* Cursos: pestañas Activos / Historial, búsqueda, filtro de estado y tabla con acciones. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$, $$ = SIG.$$;

  function render(root) {
    var f = { tab: 'activos', q: '', estado: 'todos', periodo: 'todos' };
    root.innerHTML =
      '<div class="view-head"><h2>Cursos</h2><p>Consulta tus cursos activos y tu historial académico.</p></div>' +
      '<div class="tabs" role="tablist" aria-label="Tipo de curso">' +
        '<button class="tab" role="tab" type="button" data-tab="activos" aria-selected="true">Activos</button>' +
        '<button class="tab" role="tab" type="button" data-tab="historial" aria-selected="false">Historial</button></div>' +
      '<div class="toolbar"><label class="field grow"><span>Buscar</span><input id="cQ" type="search" placeholder="Código, asignatura o docente" /></label>' +
        '<label class="field" id="cEstWrap" hidden><span>Estado</span><select id="cEst"><option value="todos">Todos</option><option value="Aprobada">Aprobada</option><option value="Reprobada">Reprobada</option></select></label>' +
        '<label class="field" id="cPerWrap" hidden><span>Periodo</span><select id="cPer"><option value="todos">Todos</option>' +
        M.periodos.filter(function (p) { return p !== M.periodoActual; }).map(function (p) { return '<option>' + p + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="card"><div class="table-wrap" id="cTable"></div></div>';

    function lista() {
      var q = f.q.trim().toLowerCase();
      return M.asignaturas.filter(function (a) {
        var esAct = a.periodo === M.periodoActual;
        if (f.tab === 'activos' ? !esAct : esAct) return false;
        if (f.tab === 'historial') {
          if (f.periodo !== 'todos' && a.periodo !== f.periodo) return false;
          var est = a.notaFinal >= 3 ? 'Aprobada' : 'Reprobada';
          if (f.estado !== 'todos' && est !== f.estado) return false;
        }
        return !q || (a.nombre + ' ' + a.codigo + ' ' + a.docente).toLowerCase().indexOf(q) !== -1;
      });
    }

    function draw() {
      var l = lista(), hist = f.tab === 'historial';
      var hasFilter = !!(f.q.trim() || (hist && (f.estado !== 'todos' || f.periodo !== 'todos')));
      if (!l.length) {
        $('#cTable', root).innerHTML = SIG.emptyState(
          'Sin cursos',
          'No hay cursos que coincidan con la búsqueda.',
          hasFilter ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Limpiar filtros</button>' : ''
        );
        return;
      }
      $('#cTable', root).innerHTML =
        '<table class="data-table table-cards"><thead><tr><th>Código</th><th>Asignatura</th><th>Docente</th>' + (hist ? '<th>Periodo</th>' : '') + '<th>' + (hist ? 'Nota final' : 'Promedio parcial') + '</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>' +
        l.map(function (a) {
          var nota = hist ? a.notaFinal : SIG.promedio(a.notas), fav = SIG.isFav(a.id);
          var estado = hist ? (a.notaFinal >= 3 ? SIG.badge('Aprobada', 'ok') : SIG.badge('Reprobada', 'danger')) : SIG.badge('En curso', 'info');
          return '<tr class="subj-' + SIG.colorIdx(a) + '"><td data-label="Código">' + esc(a.codigo) + '</td>' +
            '<td class="cell-main" data-label="Asignatura"><span class="subj-dot"></span>' + esc(a.nombre) + '</td>' +
            '<td data-label="Docente">' + esc(a.docente) + '</td>' + (hist ? '<td data-label="Periodo">' + a.periodo + '</td>' : '') +
            '<td data-label="Nota">' + SIG.fmtNota(nota) + '</td><td data-label="Estado">' + estado + '</td>' +
            '<td data-label="Acciones"><div class="row-actions"><button class="btn btn-secondary btn-sm" type="button" data-detail="' + a.id + '">Ver detalle</button>' +
            '<button class="star" type="button" data-fav="' + a.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritas: ' : 'Marcar como favorita: ') + esc(a.nombre) + '" data-tip="' + (fav ? 'Quitar de favoritas' : 'Marcar como favorita') + '">' + SIG.icon('star', 20) + '</button></div></td></tr>';
        }).join('') + '</tbody></table>';
    }

    $$('.tab', root).forEach(function (t) {
      t.addEventListener('click', function () {
        f.tab = t.getAttribute('data-tab');
        $$('.tab', root).forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
        $('#cEstWrap', root).hidden = $('#cPerWrap', root).hidden = f.tab !== 'historial';
        draw();
      });
    });
    $('#cQ', root).addEventListener('input', function () { f.q = this.value; draw(); });
    $('#cEst', root).addEventListener('change', function () { f.estado = this.value; draw(); });
    $('#cPer', root).addEventListener('change', function () { f.periodo = this.value; draw(); });
    $('#cTable', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        f.q = ''; f.estado = 'todos'; f.periodo = 'todos';
        $('#cQ', root).value = ''; $('#cEst', root).value = 'todos'; $('#cPer', root).value = 'todos';
        draw(); return;
      }
      var d = e.target.closest('[data-detail]'), s = e.target.closest('[data-fav]');
      if (d) SIG.openCourse(d.getAttribute('data-detail'), draw);
      if (s) { var on = SIG.toggleFav(s.getAttribute('data-fav')); SIG.ui.toast(on ? 'Agregada a favoritas.' : 'Quitada de favoritas.', 'info'); draw(); }
    });
    draw();
  }
  SIG.views.cursos = { render: render };
})();
