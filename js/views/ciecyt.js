/* Ciecyt (investigación): indicadores, búsqueda y filtro por línea, detalle y guardado de convocatorias. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$;

  function render(root) {
    var guardadas = SIG.store.get('ciecytGuardadas', []);
    var f = { q: '', linea: 'todas' };
    var C = M.ciecyt;
    var lineas = C.convocatorias.map(function (c) { return c.linea; }).filter(function (a, i, arr) { return arr.indexOf(a) === i; });

    root.innerHTML =
      '<div class="view-head"><h2>Ciecyt</h2><p>Centro de investigación: convocatorias, semilleros y eventos para estudiantes.</p></div>' +
      '<div class="kpis">' + C.kpis.map(function (k) { return '<div class="card kpi"><div class="v">' + k.v + '</div><div class="k">' + esc(k.k) + '</div></div>'; }).join('') + '</div>' +
      '<div class="toolbar"><label class="field grow"><span>Buscar</span><input id="kQ" type="search" placeholder="Título de la convocatoria" /></label>' +
      '<label class="field"><span>Línea</span><select id="kLin"><option value="todas">Todas</option>' + lineas.map(function (l) { return '<option>' + esc(l) + '</option>'; }).join('') + '</select></label>' +
      '<label class="check"><input id="kSav" type="checkbox" /> Solo guardadas</label></div>' +
      '<div id="kList"></div>';

    function draw() {
      var q = f.q.trim().toLowerCase();
      var l = C.convocatorias.filter(function (c) {
        return (f.linea === 'todas' || c.linea === f.linea) && (!f.sav || guardadas.indexOf(c.id) !== -1) && (!q || c.titulo.toLowerCase().indexOf(q) !== -1);
      });
      $('#kList', root).innerHTML = l.length ? l.map(function (c) {
        var g = guardadas.indexOf(c.id) !== -1;
        return '<article class="card h-card"><div><h3>' + esc(c.titulo) + '</h3><div class="meta"><span>' + SIG.badge(c.tipo, 'info') + '</span><span>Línea: ' + esc(c.linea) + '</span><span>' + SIG.icon('calendar', 15) + 'Cierra ' + SIG.fmtFecha(c.cierre) + '</span></div></div>' +
          '<div class="row-actions"><button class="btn btn-secondary btn-sm" type="button" data-det="' + c.id + '">Ver detalle</button>' +
          '<button class="btn ' + (g ? 'btn-primary' : 'btn-ghost') + ' btn-sm" type="button" data-sav="' + c.id + '" aria-pressed="' + g + '">' + (g ? '✓ Guardada' : 'Guardar') + '</button></div></article>';
      }).join('') : SIG.emptyState(
        'Sin convocatorias',
        'No hay resultados para este filtro.',
        (q || f.linea !== 'todas' || f.sav) ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Limpiar filtros</button>' : ''
      );
    }

    $('#kQ', root).addEventListener('input', function () { f.q = this.value; draw(); });
    $('#kLin', root).addEventListener('change', function () { f.linea = this.value; draw(); });
    $('#kSav', root).addEventListener('change', function () { f.sav = this.checked; draw(); });
    $('#kList', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        f.q = ''; f.linea = 'todas'; f.sav = false;
        $('#kQ', root).value = ''; $('#kLin', root).value = 'todas'; $('#kSav', root).checked = false;
        draw(); return;
      }
      var d = e.target.closest('[data-det]'), s = e.target.closest('[data-sav]');
      if (d) {
        var c = C.convocatorias.filter(function (x) { return x.id === d.getAttribute('data-det'); })[0];
        SIG.ui.modal({ title: c.titulo, body: '<p>' + esc(c.detalle) + '</p><dl class="detail-grid"><div><dt>Tipo</dt><dd>' + esc(c.tipo) + '</dd></div><div><dt>Línea</dt><dd>' + esc(c.linea) + '</dd></div><div><dt>Cierre</dt><dd>' + SIG.fmtFecha(c.cierre) + '</dd></div></dl>' });
      }
      if (s) {
        var id = s.getAttribute('data-sav'), i = guardadas.indexOf(id);
        if (i === -1) guardadas.push(id); else guardadas.splice(i, 1);
        SIG.store.set('ciecytGuardadas', guardadas);
        SIG.ui.toast(i === -1 ? 'Convocatoria guardada.' : 'Convocatoria quitada de guardadas.', 'info'); draw();
      }
    });
    draw();
  }
  SIG.views.ciecyt = { render: render };
})();
