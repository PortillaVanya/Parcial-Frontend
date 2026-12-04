/* Planeación: selector de asignatura y semanas desplegables que se pueden marcar como vistas. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$, $$ = SIG.$$;

  function render(root) {
    var cursos = SIG.cursosDe(M.periodoActual), sel = cursos[0].id;
    var vistas = SIG.store.get('planVistas', {});
    root.innerHTML =
      '<div class="view-head"><h2>Planeación</h2><p>Revisa el plan semanal de cada asignatura y marca lo que ya trabajaste.</p></div>' +
      '<div class="toolbar"><label class="field grow"><span>Asignatura (periodo ' + M.periodoActual + ')</span><select id="pCurso">' +
      cursos.map(function (c) { return '<option value="' + c.id + '">' + esc(c.codigo + ' · ' + c.nombre) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn btn-secondary" type="button" id="pAll">Expandir todas</button></div>' +
      '<div class="card" style="margin-bottom:1rem"><div class="schedule-head" style="margin:0"><strong id="pResumen"></strong></div>' +
      '<div class="progress" id="pBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" style="margin-top:.5rem"><span></span></div></div>' +
      '<div id="pWeeks"></div>';

    function draw() {
      var c = SIG.cursoPorId(sel), plan = M.planeacion[sel] || [];
      var hechas = plan.filter(function (w) { return vistas[sel + ':' + w.n]; }).length;
      var pct = plan.length ? Math.round(hechas / plan.length * 100) : 0;
      $('#pResumen', root).textContent = hechas + ' de ' + plan.length + ' semanas vistas (' + pct + ' %)';
      var bar = $('#pBar', root); bar.setAttribute('aria-valuenow', pct);
      bar.className = 'progress subj-' + SIG.colorIdx(c); $('span', bar).style.width = pct + '%';
      $('#pWeeks', root).innerHTML = plan.length ? plan.map(function (w) {
        var done = !!vistas[sel + ':' + w.n];
        return '<details class="week subj-' + SIG.colorIdx(c) + '"><summary><span class="week-num">Semana ' + w.n + '</span><span>' + esc(w.tema) + '</span>' + (done ? '<span class="badge badge-ok"><span aria-hidden="true">✓</span> Vista</span>' : '') + '</summary>' +
          '<div class="week-body"><dl><dt>Tema</dt><dd>' + esc(w.tema) + '</dd><dt>Estrategia</dt><dd>' + esc(w.estrategia) + '</dd><dt>Recursos</dt><dd>' + esc(w.recursos) + '</dd></dl>' +
          '<label class="check"><input type="checkbox" data-week="' + w.n + '"' + (done ? ' checked' : '') + ' /> Marcar semana como vista</label></div></details>';
      }).join('') : SIG.emptyState('Sin planeación', 'Esta asignatura aún no tiene plan semanal.');
    }

    $('#pCurso', root).addEventListener('change', function () { sel = this.value; draw(); });
    $('#pAll', root).addEventListener('click', function () {
      var ds = $$('details.week', root), open = ds.some(function (d) { return !d.open; });
      ds.forEach(function (d) { d.open = open; });
      this.textContent = open ? 'Contraer todas' : 'Expandir todas';
    });
    $('#pWeeks', root).addEventListener('change', function (e) {
      var cb = e.target.closest('[data-week]'); if (!cb) return;
      var openN = $$('details.week', root).map(function (d) { return d.open; });
      vistas[sel + ':' + cb.getAttribute('data-week')] = cb.checked;
      SIG.store.set('planVistas', vistas);
      draw();
      $$('details.week', root).forEach(function (d, i) { d.open = openN[i]; });
      SIG.ui.toast(cb.checked ? 'Semana marcada como vista.' : 'Semana desmarcada.', 'info');
    });
    draw();
  }
  SIG.views.planeacion = { render: render };
})();
