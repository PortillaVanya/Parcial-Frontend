/* Componentes compartidos por varias vistas: detalle de asignatura y paginación. */
(function () {
  var SIG = window.SIG, esc = SIG.esc, M = window.MOCK;
  SIG.views = SIG.views || {};

  /* Ventana de detalle de una asignatura (horario, notas parciales, favorita). */
  SIG.openCourse = function (id, onChange) {
    var a = SIG.cursoPorId(id);
    if (!a) return;
    var ses = a.horario.map(function (s) { return M.dias[s.d] + ' · ' + M.franjas[s.f].label; });
    var prom = SIG.promedio(a.notas);
    var notasHtml = a.notas
      ? '<table class="mini-table"><thead><tr><th>Corte 1 (30 %)</th><th>Corte 2 (30 %)</th><th>Corte 3 (40 %)</th><th>Promedio parcial</th></tr></thead><tbody><tr>' +
        '<td data-label="Corte 1">' + SIG.fmtNota(a.notas.c1) + '</td><td data-label="Corte 2">' + SIG.fmtNota(a.notas.c2) + '</td><td data-label="Corte 3">' + SIG.fmtNota(a.notas.c3) + '</td><td data-label="Promedio"><strong>' + SIG.fmtNota(prom) + '</strong></td></tr></tbody></table>'
      : '<p class="muted">Nota final: <strong>' + SIG.fmtNota(a.notaFinal) + '</strong> ' + (a.notaFinal >= 3 ? SIG.badge('Aprobada', 'ok') : SIG.badge('Reprobada', 'danger')) + '</p>';
    var body =
      '<p class="muted">' + esc(a.descripcion) + '</p>' +
      '<dl class="detail-grid">' +
      '<div><dt>Código</dt><dd>' + esc(a.codigo) + '</dd></div>' +
      '<div><dt>Docente</dt><dd>' + esc(a.docente) + '</dd></div>' +
      '<div><dt>Grupo</dt><dd>' + esc(a.grupo) + '</dd></div>' +
      '<div><dt>Salón</dt><dd>' + esc(a.aula) + '</dd></div>' +
      '<div><dt>Créditos</dt><dd>' + a.creditos + '</dd></div>' +
      '<div><dt>Periodo</dt><dd>' + esc(a.periodo) + '</dd></div>' +
      '</dl>' +
      '<h3 class="sub">Horario</h3><ul class="plain">' + ses.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<h3 class="sub">Notas</h3>' + notasHtml +
      (a.avance != null ? '<h3 class="sub">Avance del curso</h3><div class="progress" role="progressbar" aria-valuenow="' + a.avance + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + a.avance + '%"></span></div><p class="muted small">' + a.avance + ' % completado</p>' : '');
    function favLabel() { return SIG.isFav(a.id) ? '★ Quitar de favoritas' : '☆ Marcar como favorita'; }
    SIG.ui.modal({
      title: a.nombre,
      body: body,
      actions: [
        { label: favLabel(), kind: 'secondary', close: false, onClick: function (btn) {
            var on = SIG.toggleFav(a.id);
            btn.textContent = favLabel();
            SIG.ui.toast(on ? 'Agregada a favoritas.' : 'Quitada de favoritas.', 'info');
            if (onChange) onChange();
            return false;
          } },
        { label: 'Cerrar', kind: 'primary' }
      ]
    });
  };

  /* Paginación simple: devuelve el HTML y conecta los botones. */
  SIG.pager = function (host, total, page, size, onGo) {
    var pages = Math.max(1, Math.ceil(total / size));
    if (pages <= 1) { host.innerHTML = ''; return; }
    var html = '<nav class="pager" aria-label="Paginación"><button class="btn btn-ghost" type="button" data-go="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>‹ Anterior</button>' +
      '<span class="pager-info">Página ' + page + ' de ' + pages + '</span>' +
      '<button class="btn btn-ghost" type="button" data-go="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>Siguiente ›</button></nav>';
    host.innerHTML = html;
    SIG.$$('[data-go]', host).forEach(function (b) {
      b.addEventListener('click', function () { onGo(parseInt(b.getAttribute('data-go'), 10)); });
    });
  };

  /* <select> de periodos con el valor actual. */
  SIG.periodoSelect = function (id, value, label) {
    return '<label class="field"><span>' + esc(label || 'Periodo') + '</span><select id="' + id + '">' +
      M.periodos.map(function (p) { return '<option value="' + p + '"' + (p === value ? ' selected' : '') + '>' + p + (p === M.periodoActual ? ' (actual)' : '') + '</option>'; }).join('') +
      '</select></label>';
  };
})();
