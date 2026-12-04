/* Vista Inicio: tarjeta de bienvenida + horario interactivo (interactividad completa). */
(function () {
  var SIG = window.SIG, M = window.MOCK, esc = SIG.esc, $ = SIG.$, $$ = SIG.$$;

  function saludo() {
    var h = new Date().getHours();
    return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  }
  function hoyIdx() { var d = new Date().getDay(); return d === 0 ? -1 : d - 1; }

  /* Estado de una sesión: solo se calcula para el día de hoy del periodo actual. */
  function estadoSesion(s, periodo) {
    if (periodo !== M.periodoActual || hoyIdx() !== s.d) return null;
    var now = new Date(), h = now.getHours() + now.getMinutes() / 60, f = M.franjas[s.f];
    if (h >= f.ini && h < f.fin) return { k: 'ok', t: 'En curso' };
    if (h < f.ini) return { k: 'info', t: 'Próxima' };
    return { k: 'neutral', t: 'Finalizada' };
  }

  /* Próxima clase contando desde ahora (solo periodo actual). */
  function proximaClase() {
    var cursos = SIG.cursosDe(M.periodoActual), now = new Date(), best = null;
    for (var off = 0; off < 7 && !best; off++) {
      var d = new Date(now.getTime() + off * 86400000), idx = d.getDay() === 0 ? -1 : d.getDay() - 1;
      if (idx < 0) continue;
      var list = [];
      cursos.forEach(function (c) { c.horario.forEach(function (s) {
        if (s.d !== idx) return;
        var f = M.franjas[s.f];
        if (off === 0 && f.fin <= now.getHours() + now.getMinutes() / 60) return;
        list.push({ c: c, s: s, ini: f.ini });
      }); });
      list.sort(function (a, b) { return a.ini - b.ini; });
      if (list.length) best = { item: list[0], off: off, idx: idx };
    }
    if (!best) return null;
    var cuando = best.off === 0 ? 'hoy' : best.off === 1 ? 'mañana' : M.dias[best.idx].toLowerCase();
    return best.item.c.nombre + ' · ' + cuando + ' ' + M.franjas[best.item.s.f].label.split(' - ')[0];
  }

  function block(c, s, periodo) {
    var st = estadoSesion(s, periodo);
    return '<button type="button" class="class-block subj-' + SIG.colorIdx(c) + '" data-course="' + c.id + '" aria-label="' + esc(c.nombre + ', ' + c.aula + (st ? ', ' + st.t : '')) + '">' +
      '<span class="class-name">' + esc(c.nombre) + '</span>' +
      '<span class="class-room">' + esc(c.aula) + '</span>' +
      (st ? SIG.badge(st.t, st.k) : '') + '</button>';
  }

  function render(root) {
    var est = M.estudiante, periodo = SIG.state.periodo, diaSel = Math.max(0, hoyIdx());
    var creditos = SIG.cursosDe(M.periodoActual).reduce(function (n, c) { return n + c.creditos; }, 0);
    var nAsig = SIG.cursosDe(M.periodoActual).length;
    var prox = proximaClase();

    root.innerHTML =
      '<section class="welcome" aria-label="Bienvenida">' +
        '<div><h2>' + saludo() + ', ' + esc(est.nombreCorto) + '</h2>' +
        '<p>' + esc(est.programa) + ' · Semestre ' + est.semestre + ' · Sede ' + esc(est.sede) + '</p>' +
        '<div class="chips"><span class="chip">' + nAsig + ' asignaturas</span><span class="chip">' + creditos + ' créditos</span>' +
        '<span class="chip">' + (prox ? 'Próxima: ' + esc(prox) : 'Sin clases próximas') + '</span></div></div>' +
        '<div class="quick" aria-label="Accesos rápidos">' +
          '<a class="btn btn-secondary btn-sm" href="#/mis-unidades">Mis unidades</a><a class="btn btn-secondary btn-sm" href="#/habilitaciones">Habilitaciones</a><a class="btn btn-ghost btn-sm" href="#/servicios">Servicios</a>' +
        '</div>' +
      '</section>' +
      '<section class="card" aria-labelledby="hTitle">' +
        '<div class="schedule-head"><div><h3 id="hTitle">Mi horario semanal</h3><p class="muted small" style="margin:0">Toca una asignatura para ver su detalle.</p></div>' +
        SIG.periodoSelect('periodoSel', periodo, 'Periodo académico') + '</div>' +
        '<div class="legend" id="legend"></div>' +
        '<div id="schedHost"></div>' +
      '</section>';

    var host = $('#schedHost', root);

    function draw() {
      var cursos = SIG.cursosDe(periodo);
      $('#legend', root).innerHTML = cursos.map(function (c) {
        return '<span class="subj-' + SIG.colorIdx(c) + '"><i></i>' + esc(c.nombre) + '</span>';
      }).join('');
      if (!cursos.length) { host.innerHTML = SIG.emptyState('Sin horario', 'No hay asignaturas matriculadas en este periodo.'); return; }

      // Filas (franjas) que tienen clases
      var used = {};
      cursos.forEach(function (c) { c.horario.forEach(function (s) { used[s.f] = true; }); });
      var rows = Object.keys(used).map(Number).sort(function (a, b) { return a - b; });
      var hoy = periodo === M.periodoActual ? hoyIdx() : -1;

      var table = '<div class="schedule-scroll"><table class="schedule"><caption class="sr-only" style="position:absolute;left:-9999px">Horario semanal</caption><thead><tr><th class="time" scope="col">Hora</th>' +
        M.dias.map(function (d, i) { return '<th scope="col" class="' + (i === hoy ? 'today' : '') + '">' + d + (i === hoy ? ' · hoy' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (f) {
          return '<tr><th class="time" scope="row">' + M.franjas[f].label + '</th>' +
            M.dias.map(function (d, di) {
              var cell = '';
              cursos.forEach(function (c) { c.horario.forEach(function (s) { if (s.d === di && s.f === f) cell += block(c, s, periodo); }); });
              return '<td class="' + (di === hoy ? 'today' : '') + '">' + cell + '</td>';
            }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';

      // Vista móvil: pestañas por día
      var tabs = '<div class="day-tabs" role="tablist" aria-label="Días de la semana">' +
        M.dias.map(function (d, i) { return '<button type="button" role="tab" class="day-tab" data-day="' + i + '" aria-selected="' + (i === diaSel) + '">' + d.slice(0, 3) + (i === hoy ? ' · hoy' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="day-list" id="dayList" role="tabpanel"></div>';

      host.innerHTML = table + tabs;
      drawDay();
      $$('.day-tab', host).forEach(function (t) {
        t.addEventListener('click', function () {
          diaSel = +t.getAttribute('data-day');
          $$('.day-tab', host).forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
          drawDay();
        });
      });
    }

    function drawDay() {
      var list = [];
      SIG.cursosDe(periodo).forEach(function (c) { c.horario.forEach(function (s) { if (s.d === diaSel) list.push({ c: c, s: s }); }); });
      list.sort(function (a, b) { return a.s.f - b.s.f; });
      var el = $('#dayList', host);
      el.innerHTML = list.length
        ? list.map(function (x) { return '<div class="day-row"><div class="t">' + M.franjas[x.s.f].label + '</div>' + block(x.c, x.s, periodo) + '</div>'; }).join('')
        : SIG.emptyState('Día libre', 'No tienes clases el ' + M.dias[diaSel].toLowerCase() + '.');
    }

    /* Clic en una asignatura (delegado, sirve para escritorio y móvil) */
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-course]');
      if (b) SIG.openCourse(b.getAttribute('data-course'));
    });
    $('#periodoSel', root).addEventListener('change', function () {
      periodo = this.value;
      SIG.state.periodo = periodo; SIG.store.set('periodo', periodo);
      draw();
      SIG.ui.toast('Mostrando el horario del periodo ' + periodo + '.', 'info');
    });
    draw();
  }

  SIG.views.inicio = { render: render };
})();
