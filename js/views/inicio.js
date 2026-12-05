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

  /* Clase en curso o próxima clase contando desde ahora (solo periodo actual). */
  function proximaClase() {
    var cursos = SIG.cursosDe(M.periodoActual), now = new Date(), hNow = now.getHours() + now.getMinutes() / 60, best = null;
    for (var off = 0; off < 7 && !best; off++) {
      var d = new Date(now.getTime() + off * 86400000), idx = d.getDay() === 0 ? -1 : d.getDay() - 1;
      if (idx < 0) continue;
      var list = [];
      cursos.forEach(function (c) { c.horario.forEach(function (s) {
        if (s.d !== idx) return;
        var f = M.franjas[s.f];
        if (off === 0 && f.fin <= hNow) return;
        list.push({ c: c, s: s, f: f, live: off === 0 && hNow >= f.ini && hNow < f.fin });
      }); });
      list.sort(function (a, b) { return a.f.ini - b.f.ini; });
      if (list.length) best = { item: list[0], off: off, idx: idx };
    }
    if (!best) return null;
    var it = best.item;
    if (it.live) {
      return { id: it.c.id, live: true, label: 'En curso: ' + it.c.nombre + ' · ' + it.c.aula };
    }
    var cuando = best.off === 0 ? 'hoy' : best.off === 1 ? 'mañana' : M.dias[best.idx].toLowerCase();
    return { id: it.c.id, live: false, label: 'Próxima: ' + it.c.nombre + ' · ' + cuando + ' ' + it.f.label.split(' - ')[0] };
  }

  function block(c, s, periodo, filterSubj) {
    var st = estadoSesion(s, periodo);
    var cls = 'class-block subj-' + SIG.colorIdx(c) +
      (st && st.k === 'ok' ? ' is-live' : '') +
      (filterSubj && filterSubj !== c.id ? ' is-dim' : '');
    return '<button type="button" class="' + cls + '" data-course="' + c.id + '" aria-label="' + esc(c.nombre + ', ' + c.aula + (st ? ', ' + st.t : '')) + '">' +
      '<span class="class-name">' + esc(c.nombre) + '</span>' +
      '<span class="class-room">' + SIG.icon('pin', 12) + esc(c.aula) + '</span>' +
      (st ? SIG.badge(st.t, st.k) : '') + '</button>';
  }

  function render(root) {
    var est = M.estudiante, periodo = SIG.state.periodo, diaSel = Math.max(0, hoyIdx()), filterSubj = null;
    var creditos = SIG.cursosDe(M.periodoActual).reduce(function (n, c) { return n + c.creditos; }, 0);
    var nAsig = SIG.cursosDe(M.periodoActual).length;
    var prox = proximaClase();
    var proxEl = prox
      ? '<button type="button" class="next-class' + (prox.live ? ' is-live' : '') + '" data-course="' + prox.id + '">' +
        (prox.live ? '<span class="live-dot" aria-hidden="true"></span>' : SIG.icon('clock', 14)) +
        '<span>' + esc(prox.label) + '</span></button>'
      : '<span class="meta-stat">Sin clases próximas esta semana</span>';

    root.innerHTML =
      '<section class="welcome" aria-label="Bienvenida">' +
        '<div><h2>' + saludo() + ', ' + esc(est.nombreCorto) + '</h2>' +
        '<p class="welcome-sub">' + esc(est.programa) + ' · Semestre ' + est.semestre + ' · Cód. ' + esc(est.codigo) + '</p>' +
        '<div class="welcome-meta"><span class="meta-stat"><strong>' + nAsig + '</strong> asignaturas</span><span aria-hidden="true">·</span><span class="meta-stat"><strong>' + creditos + '</strong> créditos</span>' +
        proxEl + '</div></div>' +
        '<div class="quick" aria-label="Accesos rápidos">' +
          '<a class="btn btn-secondary btn-sm" href="#/mis-unidades">Mis unidades</a><a class="btn btn-secondary btn-sm" href="#/habilitaciones">Habilitaciones</a><a class="btn btn-ghost btn-sm" href="#/servicios">Servicios</a>' +
        '</div>' +
      '</section>' +
      '<section class="card" aria-labelledby="hTitle">' +
        '<div class="schedule-head"><div><h3 id="hTitle">Horario semanal</h3><p class="muted small" style="margin:0">Selecciona una materia para ver sus notas y datos del docente.</p></div>' +
        SIG.periodoSelect('periodoSel', periodo, 'Periodo') + '</div>' +
        '<div class="legend" id="legend" aria-label="Filtrar por asignatura"></div>' +
        '<div id="schedHost"></div>' +
      '</section>';

    var host = $('#schedHost', root);
    var legend = $('#legend', root);

    function drawLegend(cursos) {
      legend.innerHTML = cursos.map(function (c) {
        var on = filterSubj === c.id;
        return '<button type="button" class="legend-item subj-' + SIG.colorIdx(c) + '" data-filter-subj="' + c.id + '" aria-pressed="' + on + '"><i></i><span>' + esc(c.nombre) + '</span></button>';
      }).join('');
    }

    function draw() {
      var cursos = SIG.cursosDe(periodo);
      if (filterSubj && !cursos.some(function (c) { return c.id === filterSubj; })) filterSubj = null;
      drawLegend(cursos);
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
              cursos.forEach(function (c) { c.horario.forEach(function (s) { if (s.d === di && s.f === f) cell += block(c, s, periodo, filterSubj); }); });
              return '<td class="' + (di === hoy ? 'today' : '') + '">' + cell + '</td>';
            }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';

      // Vista móvil: pestañas por día con conteo de clases
      var counts = M.dias.map(function (_, i) {
        var n = 0;
        cursos.forEach(function (c) { c.horario.forEach(function (s) { if (s.d === i) n++; }); });
        return n;
      });
      var tabs = '<div class="day-tabs" role="tablist" aria-label="Días de la semana">' +
        M.dias.map(function (d, i) {
          var c = counts[i];
          return '<button type="button" role="tab" class="day-tab' + (c === 0 ? ' is-empty' : '') + '" data-day="' + i + '" aria-selected="' + (i === diaSel) + '">' +
            d.slice(0, 3) + (i === hoy ? ' · hoy' : '') + '<span class="day-count">' + c + '</span></button>';
        }).join('') + '</div>' +
        '<div class="day-summary" id="daySummary"></div>' +
        '<div class="day-list" id="dayList" role="tabpanel"></div>';

      host.innerHTML = table + tabs;
      drawDay();
      var tabEls = $$('.day-tab', host);
      tabEls.forEach(function (t, idx) {
        t.addEventListener('click', function () {
          diaSel = +t.getAttribute('data-day');
          tabEls.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
          t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
          drawDay();
        });
        t.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight') next = (idx + 1) % tabEls.length;
          else if (e.key === 'ArrowLeft') next = (idx - 1 + tabEls.length) % tabEls.length;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = tabEls.length - 1;
          if (next != null) { e.preventDefault(); tabEls[next].click(); tabEls[next].focus(); }
        });
      });
    }

    function drawDay() {
      var list = [];
      SIG.cursosDe(periodo).forEach(function (c) { c.horario.forEach(function (s) { if (s.d === diaSel) list.push({ c: c, s: s }); }); });
      list.sort(function (a, b) { return a.s.f - b.s.f; });
      var sumEl = $('#daySummary', host);
      if (sumEl) {
        sumEl.innerHTML = '<span>' + M.dias[diaSel] + '</span><span>' + (list.length ? list.length + ' clase' + (list.length > 1 ? 's' : '') : 'Sin clases') + '</span>';
      }
      var el = $('#dayList', host);
      el.innerHTML = list.length
        ? list.map(function (x) {
            var parts = M.franjas[x.s.f].label.split(' - ');
            return '<div class="day-row"><div class="t">' + parts[0] + '<span>' + parts[1] + '</span></div>' + block(x.c, x.s, periodo, filterSubj) + '</div>';
          }).join('')
        : SIG.emptyState('Día libre', 'No tienes clases el ' + M.dias[diaSel].toLowerCase() + '.');
    }

    /* Clic en una asignatura (welcome chip, tabla escritorio o lista móvil) */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-course]');
      if (b) { SIG.openCourse(b.getAttribute('data-course')); return; }
      var lg = e.target.closest('[data-filter-subj]');
      if (lg) {
        var id = lg.getAttribute('data-filter-subj');
        filterSubj = filterSubj === id ? null : id;
        draw();
      }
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
