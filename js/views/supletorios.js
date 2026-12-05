/* Supletorios: formulario con validación + tabla de seguimiento (se guarda en memoria local). */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$;

  function render(root) {
    var lista = SIG.store.get('supletorios', null);
    if (!lista) { lista = M.supletoriosIniciales.slice(); SIG.store.set('supletorios', lista); }
    var filtro = 'todos';
    var cursos = SIG.cursosDe(M.periodoActual);

    root.innerHTML =
      '<div class="view-head"><h2>Supletorios</h2><p>Solicita un examen supletorio y haz seguimiento al estado de tus solicitudes.</p></div>' +
      '<form class="card form-card" id="sForm" novalidate><h3 style="margin-bottom:.75rem">Nueva solicitud</h3><div class="form-grid">' +
        '<div class="field"><label for="sMat">Asignatura</label><select id="sMat" aria-describedby="eMat"><option value="">Selecciona una asignatura</option>' +
          cursos.map(function (c) { return '<option value="' + c.id + '">' + esc(c.nombre) + '</option>'; }).join('') + '</select><span class="field-error" id="eMat" role="alert"></span></div>' +
        '<div class="field"><label for="sSop">Soporte (PDF o imagen)</label><input id="sSop" type="file" accept=".pdf,image/*" aria-describedby="eSop" /><span class="field-error" id="eSop" role="alert"></span></div>' +
        '<div class="field full"><label for="sMot">Motivo (mínimo 20 caracteres)</label><textarea id="sMot" aria-describedby="eMot" placeholder="Describe brevemente por qué no pudiste presentar la evaluación"></textarea><span class="field-error" id="eMot" role="alert"></span></div>' +
      '</div><div class="form-actions"><button class="btn btn-primary" type="submit">Enviar solicitud</button><button class="btn btn-ghost" type="reset" id="sReset">Limpiar</button></div></form>' +
      '<div class="toolbar"><label class="field"><span>Filtrar por estado</span><select id="sFil"><option value="todos">Todos</option><option>En revisión</option><option>Aprobado</option><option>Cancelada</option></select></label></div>' +
      '<div class="card"><div class="table-wrap" id="sTable"></div></div>';

    function kind(e) { return e === 'Aprobado' ? 'ok' : e === 'En revisión' ? 'info' : 'neutral'; }

    function draw() {
      var l = lista.filter(function (s) { return filtro === 'todos' || s.estado === filtro; });
      if (!l.length) {
        $('#sTable', root).innerHTML = SIG.emptyState(
          'Sin solicitudes',
          'Aún no hay solicitudes con este estado.',
          filtro !== 'todos' ? '<button class="btn btn-secondary btn-sm" type="button" data-clear-filters>Ver todas</button>' : ''
        );
        return;
      }
      $('#sTable', root).innerHTML = '<table class="data-table table-cards"><thead><tr><th>Solicitud</th><th>Fecha</th><th>Asignatura</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>' +
        l.map(function (s) {
          var c = SIG.cursoPorId(s.materiaId);
          return '<tr class="' + (c ? 'subj-' + SIG.colorIdx(c) : '') + '"><td class="cell-main" data-label="Solicitud">' + esc(s.id) + '</td><td data-label="Fecha">' + SIG.fmtFecha(s.fecha) + '</td><td data-label="Asignatura">' + esc(c ? c.nombre : s.materiaId) + '</td>' +
            '<td data-label="Estado">' + SIG.badge(s.estado, kind(s.estado)) + '</td><td data-label="Acciones"><div class="row-actions">' +
            '<button class="btn btn-secondary btn-sm" type="button" data-view="' + s.id + '">Ver detalle</button>' +
            (s.estado === 'En revisión' ? '<button class="btn btn-ghost btn-sm" type="button" data-cancel="' + s.id + '">Cancelar</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table>';
    }

    function setErr(id, inputId, msg) {
      $('#' + id, root).textContent = msg || '';
      var el = $('#' + inputId, root); el.classList.toggle('invalid', !!msg); el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    $('#sForm', root).addEventListener('submit', function (e) {
      e.preventDefault();
      var mat = $('#sMat', root).value, mot = $('#sMot', root).value.trim(), sop = $('#sSop', root).files[0];
      var ok = true;
      ok = setErr('eMat', 'sMat', mat ? '' : 'Selecciona una asignatura.') && ok;
      ok = setErr('eMot', 'sMot', mot.length >= 20 ? '' : 'El motivo debe tener al menos 20 caracteres (' + mot.length + '/20).') && ok;
      ok = setErr('eSop', 'sSop', sop ? '' : 'Adjunta el documento de soporte.') && ok;
      if (!ok) { SIG.ui.toast('Revisa los campos marcados.', 'danger'); var bad = $('.invalid', root); if (bad) bad.focus(); return; }
      var n = 15 + lista.length;
      lista.unshift({ id: 'SUP-2026-' + String(n).padStart(3, '0'), fecha: SIG.hoyISO(), materiaId: mat, motivo: mot, soporte: sop.name, estado: 'En revisión' });
      SIG.store.set('supletorios', lista);
      this.reset(); ['eMat', 'eMot', 'eSop'].forEach(function (i) { $('#' + i, root).textContent = ''; });
      ['sMat', 'sMot', 'sSop'].forEach(function (i) { $('#' + i, root).classList.remove('invalid'); });
      SIG.ui.toast('Solicitud enviada. Quedó en revisión.', 'ok');
      draw();
    });
    $('#sFil', root).addEventListener('change', function () { filtro = this.value; draw(); });
    $('#sTable', root).addEventListener('click', function (e) {
      if (e.target.closest('[data-clear-filters]')) {
        filtro = 'todos'; $('#sFil', root).value = 'todos';
        draw(); return;
      }
      var v = e.target.closest('[data-view]'), c = e.target.closest('[data-cancel]');
      if (v) {
        var s = lista.filter(function (x) { return x.id === v.getAttribute('data-view'); })[0], cu = SIG.cursoPorId(s.materiaId);
        SIG.ui.modal({ title: 'Solicitud ' + s.id,
          body: '<dl class="detail-grid"><div><dt>Asignatura</dt><dd>' + esc(cu ? cu.nombre : '') + '</dd></div><div><dt>Fecha</dt><dd>' + SIG.fmtFecha(s.fecha) + '</dd></div><div><dt>Estado</dt><dd>' + esc(s.estado) + '</dd></div><div><dt>Soporte</dt><dd>' + esc(s.soporte) + '</dd></div></dl><h3 class="sub">Motivo</h3><p>' + esc(s.motivo) + '</p>' });
      }
      if (c) {
        lista.forEach(function (x) { if (x.id === c.getAttribute('data-cancel')) x.estado = 'Cancelada'; });
        SIG.store.set('supletorios', lista); SIG.ui.toast('Solicitud cancelada.', 'warn'); draw();
      }
    });
    draw();
  }
  SIG.views.supletorios = { render: render };
})();
