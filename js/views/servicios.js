/* Servicios: cuadrícula de accesos; los que tienen formulario registran una solicitud simulada. */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$;
  var ICON = { s1: 'file', s2: 'book', s3: 'star', s4: 'pin', s5: 'check', s6: 'help' };

  function render(root) {
    var recientes = SIG.store.get('serviciosSolicitudes', []);
    root.innerHTML =
      '<div class="view-head"><h2>Servicios</h2><p>Accesos rápidos a los servicios para estudiantes.</p></div>' +
      '<div class="grid-cards">' + M.servicios.map(function (s) {
        return '<button type="button" class="card service-card" data-sv="' + s.id + '"><span class="service-ico">' + SIG.icon(ICON[s.id], 24) + '</span><h3>' + esc(s.nombre) + '</h3><span class="muted small">' + esc(s.desc) + '</span></button>';
      }).join('') + '</div>' +
      '<section class="recent" aria-labelledby="rTitle"><h3 id="rTitle">Mis solicitudes recientes</h3><div class="card"><div id="rList"></div></div></section>';

    function draw() {
      $('#rList', root).innerHTML = recientes.length
        ? '<div class="table-wrap"><table class="data-table table-cards"><thead><tr><th>Servicio</th><th>Detalle</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>' +
          recientes.map(function (r) { return '<tr><td class="cell-main" data-label="Servicio">' + esc(r.servicio) + '</td><td data-label="Detalle">' + esc(r.detalle) + '</td><td data-label="Fecha">' + SIG.fmtFecha(r.fecha) + '</td><td data-label="Estado">' + SIG.badge('Recibida', 'info') + '</td></tr>'; }).join('') +
          '</tbody></table></div><div class="form-actions"><button class="btn btn-ghost btn-sm" type="button" id="rClear">Borrar historial</button></div>'
        : SIG.emptyState('Sin solicitudes', 'Cuando solicites un servicio aparecerá aquí.');
      var c = $('#rClear', root);
      if (c) c.addEventListener('click', function () { recientes = []; SIG.store.set('serviciosSolicitudes', recientes); SIG.ui.toast('Historial borrado.', 'warn'); draw(); });
    }

    $('.grid-cards', root).addEventListener('click', function (e) {
      var b = e.target.closest('[data-sv]'); if (!b) return;
      var s = M.servicios.filter(function (x) { return x.id === b.getAttribute('data-sv'); })[0];
      if (s.form) {
        SIG.ui.modal({ title: s.nombre,
          body: '<p class="muted">' + esc(s.desc) + '</p><div class="field"><label for="svOp">Tipo de solicitud</label><select id="svOp" autofocus>' + s.opciones.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select></div>' +
            '<div class="field" style="margin-top:.75rem"><label for="svNota">Observaciones (opcional)</label><textarea id="svNota"></textarea></div>',
          actions: [{ label: 'Cancelar', kind: 'secondary' }, { label: 'Enviar solicitud', kind: 'primary', onClick: function () {
            var op = $('#svOp').value, nota = $('#svNota').value.trim();
            recientes.unshift({ servicio: s.nombre, detalle: op + (nota ? ' · ' + nota : ''), fecha: SIG.hoyISO() });
            SIG.store.set('serviciosSolicitudes', recientes.slice(0, 8));
            SIG.ui.toast('Solicitud enviada: ' + op + '.', 'ok'); draw();
          } }] });
      } else {
        SIG.ui.modal({ title: s.nombre, body: '<p>' + esc(s.desc) + '</p><p class="muted small">En el sistema real este acceso abre otro módulo. En este prototipo solo se simula.</p>',
          actions: [{ label: 'Cerrar', kind: 'secondary' }, { label: 'Abrir (simulado)', kind: 'primary', onClick: function () { SIG.ui.toast(s.nombre + ': acceso simulado.', 'info'); } }] });
      }
    });
    draw();
  }
  SIG.views.servicios = { render: render };
})();
