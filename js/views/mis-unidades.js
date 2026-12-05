/* Mis unidades: filtros (periodo, búsqueda, favoritas), tarjetas con progreso y paginación. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$, $$ = SIG.$$;
  var PAGE = 4;

  function render(root) {
    var f = { periodo: SIG.state.periodo, q: '', favs: false, page: 1 };
    root.innerHTML =
      '<div class="view-head"><h2>Mis unidades</h2><p>Consulta tus asignaturas por periodo, revisa tu avance y marca tus favoritas.</p></div>' +
      '<div class="toolbar">' + SIG.periodoSelect('uPer', f.periodo) +
        '<label class="field grow"><span>Buscar</span><input id="uQ" type="search" placeholder="Nombre, código o docente" /></label>' +
        '<label class="check"><input id="uFav" type="checkbox" /> Solo favoritas</label></div>' +
      '<div id="uGrid" class="grid-cards"></div><div id="uPager"></div>';

    function draw() {
      var q = f.q.trim().toLowerCase();
      var list = SIG.cursosDe(f.periodo).filter(function (a) {
        return (!f.favs || SIG.isFav(a.id)) && (!q || (a.nombre + ' ' + a.codigo + ' ' + a.docente).toLowerCase().indexOf(q) !== -1);
      });
      var pages = Math.max(1, Math.ceil(list.length / PAGE));
      if (f.page > pages) f.page = pages;
      var slice = list.slice((f.page - 1) * PAGE, f.page * PAGE);
      var grid = $('#uGrid', root);
      grid.innerHTML = slice.length ? slice.map(function (a) {
        var avance = a.avance != null ? a.avance : 100, fav = SIG.isFav(a.id);
        return '<article class="card unit-card subj-' + SIG.colorIdx(a) + '">' +
          '<div class="unit-top"><div><div class="unit-code">' + esc(a.codigo) + ' · Grupo ' + esc(a.grupo) + '</div><h3>' + esc(a.nombre) + '</h3></div>' +
          '<button class="star" type="button" data-fav="' + a.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritas: ' : 'Marcar como favorita: ') + esc(a.nombre) + '" data-tip="' + (fav ? 'Quitar de favoritas' : 'Marcar como favorita') + '">' + SIG.icon('star', 22) + '</button></div>' +
          '<div class="unit-meta"><span>' + a.creditos + ' créditos</span><span>' + esc(a.docente) + '</span></div>' +
          '<div class="progress" role="progressbar" aria-valuenow="' + avance + '" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"><span style="width:' + avance + '%"></span></div>' +
          '<div class="unit-meta"><span>' + (a.avance != null ? 'Avance ' + avance + ' %' : 'Finalizada · ' + SIG.fmtNota(a.notaFinal)) + '</span></div>' +
          '<div><button class="btn btn-secondary btn-sm" type="button" data-detail="' + a.id + '">Ver detalle</button></div></article>';
      }).join('') : '<div style="grid-column:1/-1">' + SIG.emptyState(
        'Sin resultados',
        'Prueba con otro periodo o quita los filtros.',
        (q || f.favs) ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Limpiar filtros</button>' : ''
      ) + '</div>';
      SIG.pager($('#uPager', root), list.length, f.page, PAGE, function (p) { f.page = p; draw(); window.scrollTo(0, 0); });
    }

    $('#uPer', root).addEventListener('change', function () { f.periodo = this.value; f.page = 1; SIG.state.periodo = f.periodo; SIG.store.set('periodo', f.periodo); draw(); });
    $('#uQ', root).addEventListener('input', function () { f.q = this.value; f.page = 1; draw(); });
    $('#uFav', root).addEventListener('change', function () { f.favs = this.checked; f.page = 1; draw(); });
    $('#uGrid', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        f.q = ''; f.favs = false; f.page = 1;
        $('#uQ', root).value = ''; $('#uFav', root).checked = false;
        draw(); return;
      }
      var d = e.target.closest('[data-detail]'), s = e.target.closest('[data-fav]');
      if (d) SIG.openCourse(d.getAttribute('data-detail'), draw);
      if (s) { var on = SIG.toggleFav(s.getAttribute('data-fav')); SIG.ui.toast(on ? 'Agregada a favoritas.' : 'Quitada de favoritas.', 'info'); draw(); }
    });
    draw();
  }
  SIG.views.misUnidades = { render: render };
})();
