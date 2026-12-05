/* Habilitaciones: banner informativo, tabla de materias habilitables y solicitud con confirmación. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$;

  function render(root) {
    var reqs = SIG.store.get('habilitaciones', {}); // { idAsignatura: { fecha } }
    var f = { q: '', estado: 'todos' };
    var base = M.asignaturas.filter(function (a) { return a.notaFinal != null && a.notaFinal < 3; });
    var h = M.habilitaciones;

    root.innerHTML =
      '<div class="view-head"><h2>Habilitaciones</h2><p>Solicita la habilitación de asignaturas con nota definitiva reprobatoria.</p></div>' +
      '<div class="banner" role="note"><span aria-hidden="true">' + SIG.icon('clock', 24) + '</span><div><strong>Solicitudes del ' + esc(h.desde) + ' al ' + esc(h.hasta) + '.</strong>' +
      '<ul>' + h.requisitos.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="toolbar"><label class="field grow"><span>Buscar</span><input id="hQ" type="search" placeholder="Asignatura o docente" /></label>' +
      '<label class="field"><span>Estado</span><select id="hEst"><option value="todos">Todos</option><option value="Disponible">Disponible</option><option value="Solicitada">Solicitada</option><option value="No habilitable">No habilitable</option></select></label></div>' +
      '<div class="card"><div class="table-wrap" id="hTable"></div></div>';

    function estadoDe(a) {
      if (reqs[a.id]) return 'Solicitada';
      return a.notaFinal >= 2 ? 'Disponible' : 'No habilitable';
    }

    function draw() {
      var q = f.q.trim().toLowerCase();
      var l = base.filter(function (a) {
        return (f.estado === 'todos' || estadoDe(a) === f.estado) && (!q || (a.nombre + ' ' + a.docente).toLowerCase().indexOf(q) !== -1);
      });
      if (!l.length) {
        $('#hTable', root).innerHTML = SIG.emptyState(
          'Sin asignaturas',
          'No hay asignaturas que coincidan con el filtro.',
          (q || f.estado !== 'todos') ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Limpiar filtros</button>' : ''
        );
        return;
      }
      $('#hTable', root).innerHTML = '<table class="data-table table-cards"><thead><tr><th>Asignatura</th><th>Docente</th><th>Periodo</th><th>Nota definitiva</th><th>Estado</th><th>Acción</th></tr></thead><tbody>' +
        l.map(function (a) {
          var st = estadoDe(a);
          var badge = st === 'Solicitada' ? SIG.badge('Solicitada · ' + SIG.fmtFecha(reqs[a.id].fecha), 'info') : st === 'Disponible' ? SIG.badge('Disponible', 'ok') : SIG.badge('No habilitable', 'danger');
          var action = st === 'Disponible' ? '<button class="btn btn-primary btn-sm" type="button" data-req="' + a.id + '">Solicitar</button>'
            : st === 'Solicitada' ? '<button class="btn btn-ghost btn-sm" type="button" data-cancel="' + a.id + '">Cancelar solicitud</button>'
            : '<span class="muted small">Nota inferior a 2.0</span>';
          return '<tr class="subj-' + SIG.colorIdx(a) + '"><td class="cell-main" data-label="Asignatura"><span class="subj-dot"></span>' + esc(a.nombre) + '</td><td data-label="Docente">' + esc(a.docente) + '</td><td data-label="Periodo">' + a.periodo + '</td>' +
            '<td data-label="Nota">' + SIG.fmtNota(a.notaFinal) + '</td><td data-label="Estado">' + badge + '</td><td data-label="Acción"><div class="row-actions">' + action + '</div></td></tr>';
        }).join('') + '</tbody></table>';
    }

    $('#hQ', root).addEventListener('input', function () { f.q = this.value; draw(); });
    $('#hEst', root).addEventListener('change', function () { f.estado = this.value; draw(); });
    $('#hTable', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        f.q = ''; f.estado = 'todos'; $('#hQ', root).value = ''; $('#hEst', root).value = 'todos';
        draw(); return;
      }
      var r = e.target.closest('[data-req]'), c = e.target.closest('[data-cancel]');
      if (r) {
        var a = SIG.cursoPorId(r.getAttribute('data-req'));
        SIG.ui.modal({
          title: 'Confirmar solicitud',
          body: '<p>¿Deseas solicitar la habilitación de <strong>' + esc(a.nombre) + '</strong>?</p><p class="muted small">Nota definitiva actual: ' + SIG.fmtNota(a.notaFinal) + ' · Periodo ' + a.periodo + '.</p>',
          actions: [{ label: 'Cancelar', kind: 'secondary' }, { label: 'Confirmar solicitud', kind: 'primary', onClick: function () {
            reqs[a.id] = { fecha: SIG.hoyISO() }; SIG.store.set('habilitaciones', reqs);
            SIG.ui.toast('Solicitud de habilitación registrada.', 'ok'); draw();
          } }]
        });
      }
      if (c) {
        delete reqs[c.getAttribute('data-cancel')]; SIG.store.set('habilitaciones', reqs);
        SIG.ui.toast('Solicitud cancelada.', 'warn'); draw();
      }
    });
    draw();
  }
  SIG.views.habilitaciones = { render: render };
})();
