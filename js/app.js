(function () {
  'use strict';

  var P = Planificador;
  var I = I18N;
  var t = I.t;

  var CLAVE_GUARDADO = 'planex-v1';
  var RUTAS = ['examenes', 'plan', 'crear-plan', 'calendario', 'estadisticas', 'ajustes'];
  var TITULOS = {
    examenes: 'nav.exams',
    plan: 'nav.plan',
    'crear-plan': 'wiz.title',
    calendario: 'nav.calendar',
    estadisticas: 'nav.stats',
    ajustes: 'nav.settings'
  };
  var TEMAS = ['system', 'light', 'dark'];
  var DIFICULTADES = ['low', 'medium', 'high'];
  var CAMPOS_FORMULARIO = ['name', 'date', 'hours'];
  // Un lunes cualquiera: sirve para sacar los nombres de los días con Intl.
  var UN_LUNES = '2024-01-01';
  var HOY = calcularHoy();

  // Con ?hoy=AAAA-MM-DD en la dirección se puede simular otro día para probar.
  function calcularHoy() {
    var simulada = new URLSearchParams(location.search).get('hoy');
    if (simulada && /^\d{4}-\d{2}-\d{2}$/.test(simulada)) return simulada;
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function $(selector, dentro) {
    return (dentro || document).querySelector(selector);
  }

  function $$(selector, dentro) {
    return Array.prototype.slice.call((dentro || document).querySelectorAll(selector));
  }

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function primerDiaDelMes(fecha) {
    return fecha.slice(0, 8) + '01';
  }

  function sumarMeses(mes, n) {
    var p = mes.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 10);
  }

  function mediaHora(x) {
    return Math.round(x * 2) / 2;
  }

  function sumar(lista, fn) {
    return lista.reduce(function (total, x) { return total + fn(x); }, 0);
  }

  function sumarNumeros(lista) {
    return sumar(lista, function (x) { return x; });
  }

  function htmlError(texto) {
    return '<span aria-hidden="true">⚠</span><span>' + esc(texto) + '</span>';
  }

  function mostrarError(elemento, texto) {
    if (texto) {
      elemento.innerHTML = htmlError(texto);
      elemento.hidden = false;
    } else {
      elemento.textContent = '';
      elemento.hidden = true;
    }
  }

  // Las fechas se cuentan desde hoy para que los exámenes sigan siendo futuros el día de la exposición.
  function datosDeEjemplo(lang) {
    return {
      version: 1,
      lang: lang || 'es',
      subjects: [
        { id: 's1', name: 'Cálculo', examDate: P.addDays(HOY, 43), difficulty: 'high', hours: 20, color: 0 },
        { id: 's2', name: 'Programación', examDate: P.addDays(HOY, 46), difficulty: 'medium', hours: 15, color: 1 },
        { id: 's3', name: 'Física', examDate: P.addDays(HOY, 50), difficulty: 'high', hours: 15, color: 2 },
        { id: 's4', name: 'Interfaz Persona-Máquina', examDate: P.addDays(HOY, 53), difficulty: 'low', hours: 12.5, color: 3 }
      ],
      availability: [2, 2, 1.5, 2, 1, 4, 0],
      sessions: [],
      plan: null,
      excluded: [],
      wizard: { step: 1, draft: null },
      settings: { block: 1, theme: 'system' },
      seq: 5
    };
  }

  function datosVacios(lang) {
    var datos = datosDeEjemplo(lang);
    datos.subjects = [];
    datos.seq = 1;
    return datos;
  }

  function cargar() {
    try {
      var datos = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
      return datos && datos.version === 1 ? datos : null;
    } catch (e) {
      return null;
    }
  }

  function guardar() {
    try {
      localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datos));
    } catch (e) {
      // Si el navegador no deja guardar, la aplicación sigue funcionando sin guardar.
    }
  }

  var datos = cargar() || datosDeEjemplo('es');

  var pantalla = {
    ruta: 'examenes',
    inicioSemana: P.startOfWeek(HOY),
    mes: primerDiaDelMes(HOY),
    editandoId: null,
    abridorFormulario: null,
    erroresFormulario: {},
    erroresAsistente: {},
    alConfirmar: null,
    abridorDialogo: null,
    primeraCarga: true
  };

  function buscarAsignatura(id) {
    return datos.subjects.filter(function (a) { return a.id === id; })[0];
  }

  function asignaturasOrdenadas() {
    return datos.subjects.slice().sort(function (a, b) {
      if (a.examDate !== b.examDate) return a.examDate < b.examDate ? -1 : 1;
      return a.name.localeCompare(b.name, I.locale());
    });
  }

  function asignaturasIncluidas() {
    return asignaturasOrdenadas().filter(function (a) {
      return datos.excluded.indexOf(a.id) === -1 && a.examDate > HOY;
    });
  }

  function sesionesDe(id) {
    return datos.sessions.filter(function (s) { return s.subjectId === id; });
  }

  function sesionesHechas() {
    return datos.sessions.filter(function (s) { return s.done; });
  }

  function horasHechas(id) {
    return sumar(sesionesDe(id).filter(function (s) { return s.done; }), function (s) { return s.hours; });
  }

  function progresoDe(asignatura) {
    var necesarias = P.horasNecesarias(asignatura);
    return necesarias > 0 ? Math.min(1, horasHechas(asignatura.id) / necesarias) : 0;
  }

  function horasPendientesDe(asignatura) {
    return Math.max(0, P.horasNecesarias(asignatura) - horasHechas(asignatura.id));
  }

  function ultimoExamen(asignaturas) {
    return asignaturas.reduce(function (ultimo, a) { return a.examDate > ultimo ? a.examDate : ultimo; }, HOY);
  }

  function hayPlan() {
    return datos.sessions.length > 0;
  }

  function colorMenosUsado() {
    var usos = [0, 1, 2, 3].map(function (color) {
      return datos.subjects.filter(function (a) { return a.color === color; }).length;
    });
    return usos.indexOf(Math.min.apply(null, usos));
  }

  var temporizadorMensaje;
  var accionDeshacer = null;

  function mostrarMensaje(texto, alDeshacer) {
    $('#toast-text').textContent = texto;
    accionDeshacer = alDeshacer || null;
    $('#btn-undo').hidden = !accionDeshacer;
    $('#toast').classList.add('is-visible');
    programarCierreMensaje();
  }

  function programarCierreMensaje() {
    clearTimeout(temporizadorMensaje);
    // Si se puede deshacer, el aviso dura más para dar tiempo a llegar al botón.
    temporizadorMensaje = setTimeout(ocultarMensaje, accionDeshacer ? 10000 : 4000);
  }

  function ocultarMensaje() {
    $('#toast').classList.remove('is-visible');
    $('#btn-undo').hidden = true;
    accionDeshacer = null;
  }

  function deshacer() {
    var accion = accionDeshacer;
    if (!accion) return;
    ocultarMensaje();
    accion();
  }

  function alPulsarTeclaGlobal(e) {
    var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'radio';
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && accionDeshacer && !escribiendo) {
      e.preventDefault();
      deshacer();
    }
  }

  function pedirConfirmacion(opciones) {
    $('#dlg-title').textContent = opciones.title;
    $('#dlg-body').innerHTML = opciones.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    $('#dlg-ok').textContent = opciones.ok;
    pantalla.alConfirmar = opciones.onConfirm;
    pantalla.abridorDialogo = opciones.opener || document.activeElement;

    var dialogo = $('#dlg-confirm');
    dialogo.returnValue = '';
    dialogo.showModal();
    $('#dlg-cancel').focus();
  }

  function alCerrarDialogo() {
    var accion = pantalla.alConfirmar;
    pantalla.alConfirmar = null;

    var destinoFoco = null;
    if ($('#dlg-confirm').returnValue === 'confirm' && accion) destinoFoco = accion();

    var foco = destinoFoco || pantalla.abridorDialogo;
    if (foco && document.body.contains(foco)) foco.focus();
  }

  function pintarExamenes() {
    pintarResumen();
    pintarTablaExamenes();
    pintarProximoExamen();
  }

  function pintarResumen() {
    var asignaturas = datos.subjects;
    $('#exams-summary').textContent = t('exams.summary', {
      today: I.fmtDateLong(HOY),
      count: I.plural('subjects', asignaturas.length),
      hours: I.fmtHours(mediaHora(sumar(asignaturas, horasPendientesDe)))
    });
  }

  function pintarTablaExamenes() {
    var asignaturas = asignaturasOrdenadas();
    var contenedor = $('#exams-list');

    if (!asignaturas.length) {
      contenedor.innerHTML = '<p class="empty">' + esc(t('exams.empty')) + '</p>';
      return;
    }

    contenedor.innerHTML =
      '<table class="exams">' +
        '<caption class="sr-only">' + esc(t('exams.caption')) + '</caption>' +
        '<thead><tr>' +
          '<th scope="col">' + esc(t('col.subject')) + '</th>' +
          '<th scope="col">' + esc(t('col.exam')) + '</th>' +
          '<th scope="col">' + esc(t('col.left')) + '</th>' +
          '<th scope="col">' + esc(t('col.difficulty')) + '</th>' +
          '<th scope="col">' + esc(t('col.progress')) + '</th>' +
          '<th scope="col">' + esc(t('col.actions')) + '</th>' +
        '</tr></thead>' +
        '<tbody>' + asignaturas.map(htmlFilaExamen).join('') + '</tbody>' +
      '</table>';
  }

  function htmlFilaExamen(a) {
    var progreso = progresoDe(a);
    return '<tr class="c' + a.color + '">' +
      '<th scope="row" class="subj-cell">' + esc(a.name) + '</th>' +
      '<td data-label="' + esc(t('col.exam')) + '">' + esc(I.fmtDate(a.examDate)) + '</td>' +
      '<td data-label="' + esc(t('col.left')) + '">' + esc(textoDiasRestantes(a.examDate)) + '</td>' +
      '<td data-label="' + esc(t('col.difficulty')) + '">' +
        '<span class="dots" aria-hidden="true">' + puntosDificultad(a.difficulty) + '</span>' +
        esc(t('diff.' + a.difficulty)) +
      '</td>' +
      '<td data-label="' + esc(t('col.progress')) + '">' +
        '<span class="progress-cell">' + htmlBarra(progreso) + '<span>' + esc(I.fmtPct(progreso)) + '</span></span>' +
      '</td>' +
      '<td><span class="row-actions">' +
        htmlBotonFila('edit', t('actions.edit'), a) +
        htmlBotonFila('delete', t('actions.delete'), a) +
      '</span></td>' +
    '</tr>';
  }

  function htmlBotonFila(accion, texto, a) {
    return '<button type="button" class="btn btn--secondary btn--small" data-action="' + accion + '" data-id="' + a.id + '">' +
      esc(texto) + '<span class="sr-only"> ' + esc(a.name) + '</span></button>';
  }

  function pintarProximoExamen() {
    var proximo = asignaturasOrdenadas().filter(function (a) { return a.examDate > HOY; })[0];
    var caja = $('#next-exam');
    caja.hidden = !proximo;
    if (!proximo) return;
    var dias = P.diffDays(HOY, proximo.examDate);
    caja.className = 'next-exam c' + proximo.color;
    caja.innerHTML =
      '<p class="next-exam__label">' + esc(t('exams.nextLabel')) + '</p>' +
      '<div class="next-exam__name">' + esc(proximo.name) + '</div>' +
      '<p class="next-exam__date">' + esc(I.fmtDateLong(proximo.examDate)) + '</p>' +
      '<p class="next-exam__count"><span class="next-exam__num">' + esc(I.fmtNum(dias)) + '</span> ' +
        esc(I.plural('nextDays', dias)) + '</p>';
  }

  function textoDiasRestantes(fecha) {
    var dias = P.diffDays(HOY, fecha);
    if (dias > 0) return I.plural('days', dias);
    return dias === 0 ? t('exams.today') : t('exams.passed');
  }

  function puntosDificultad(dificultad) {
    var llenos = DIFICULTADES.indexOf(dificultad) + 1;
    return '●●●'.slice(0, llenos) + '○○○'.slice(0, 3 - llenos);
  }

  function htmlBarra(valor, anchoCompleto) {
    return '<span class="bar' + (anchoCompleto ? ' bar--full' : '') + '" aria-hidden="true">' +
      '<span style="width:' + Math.round(valor * 100) + '%"></span></span>';
  }

  function alPulsarEnTabla(e) {
    var boton = e.target.closest('button[data-action]');
    if (!boton) return;
    if (boton.dataset.action === 'edit') abrirFormulario(boton.dataset.id, boton);
    if (boton.dataset.action === 'delete') confirmarEliminar(boton.dataset.id, boton);
  }

  function confirmarEliminar(id, boton) {
    var a = buscarAsignatura(id);
    pedirConfirmacion({
      title: t('dlg.delete.title', { name: a.name }),
      body: [textoSesionesQueSePierden(id), t('dlg.delete.undo')],
      ok: t('dlg.delete.ok'),
      opener: boton,
      onConfirm: function () { return eliminarAsignatura(id); }
    });
  }

  function textoSesionesQueSePierden(id) {
    var sesiones = sesionesDe(id);
    var horas = I.fmtHours(sumar(sesiones, function (s) { return s.hours; }));
    if (sesiones.length === 0) return t('dlg.delete.none');
    if (sesiones.length === 1) return t('dlg.delete.one', { hours: horas });
    return t('dlg.delete.other', { n: I.fmtNum(sesiones.length), hours: horas });
  }

  function eliminarAsignatura(id) {
    var nombre = buscarAsignatura(id).name;
    var copia = JSON.parse(JSON.stringify({
      subjects: datos.subjects, sessions: datos.sessions, excluded: datos.excluded, plan: datos.plan
    }));
    datos.subjects = datos.subjects.filter(function (a) { return a.id !== id; });
    datos.sessions = datos.sessions.filter(function (s) { return s.subjectId !== id; });
    datos.excluded = datos.excluded.filter(function (x) { return x !== id; });
    if (!hayPlan()) datos.plan = null;
    if (pantalla.editandoId === id) {
      formulario.panel.hidden = true;
      pantalla.editandoId = null;
    }
    guardar();
    pintarTodo();
    mostrarMensaje(t('toast.deleted', { name: nombre }), function () { recuperarAsignatura(copia, id, nombre); });
    return $('#btn-add-subject');
  }

  function recuperarAsignatura(copia, id, nombre) {
    datos.subjects = copia.subjects;
    datos.sessions = copia.sessions;
    datos.excluded = copia.excluded;
    datos.plan = copia.plan;
    guardar();
    pintarTodo();
    mostrarMensaje(t('toast.restored', { name: nombre }));
    var boton = $('#exams-list button[data-action="edit"][data-id="' + id + '"]');
    if (boton && !document.getElementById('examenes').hidden) boton.focus();
  }

  var formulario = {
    panel: $('#subject-form-panel'),
    form: $('#subject-form'),
    name: $('#f-name'),
    date: $('#f-date'),
    difficulty: $('#f-difficulty'),
    hours: $('#f-hours')
  };

  function abrirFormulario(id, boton) {
    pantalla.editandoId = id || null;
    pantalla.erroresFormulario = {};
    pantalla.abridorFormulario = boton || null;

    formulario.form.reset();
    var a = id ? buscarAsignatura(id) : null;
    if (a) {
      formulario.name.value = a.name;
      formulario.date.value = a.examDate;
      formulario.difficulty.value = a.difficulty;
      formulario.hours.value = I.fmtNum(a.hours);
    } else {
      formulario.difficulty.value = 'medium';
    }
    formulario.date.min = P.addDays(HOY, 1);

    formulario.panel.hidden = false;
    $('#btn-add-subject').setAttribute('aria-expanded', 'true');
    pintarTextosFormulario();
    pintarErroresFormulario();
    formulario.name.focus();
  }

  function cerrarFormulario() {
    formulario.panel.hidden = true;
    pantalla.erroresFormulario = {};
    pantalla.editandoId = null;
    $('#btn-add-subject').setAttribute('aria-expanded', 'false');

    var abridor = pantalla.abridorFormulario;
    (abridor && document.body.contains(abridor) ? abridor : $('#btn-add-subject')).focus();
  }

  function alternarFormulario(e) {
    if (!formulario.panel.hidden && !pantalla.editandoId) {
      cerrarFormulario();
      return;
    }
    abrirFormulario(null, e.currentTarget);
  }

  function pintarTextosFormulario() {
    var a = pantalla.editandoId ? buscarAsignatura(pantalla.editandoId) : null;
    $('#h-subject-form').textContent = a ? t('form.titleEdit', { name: a.name }) : t('form.titleAdd');
    $('#hint-hours').textContent = t('form.hoursHint', { example: I.fmtNum(12.5) });
    $('#hint-difficulty').textContent = t('form.diffHint', {
      low: I.fmtNum(P.FACTORES.low),
      medium: I.fmtNum(P.FACTORES.medium),
      high: I.fmtNum(P.FACTORES.high)
    });
    pintarAyudaFecha();
  }

  // <input type="date"> muestra la fecha en el idioma del sistema, no en el de la página;
  // por eso se repite debajo con el formato del idioma elegido.
  function pintarAyudaFecha() {
    var fecha = formulario.date.value;
    $('#hint-date').textContent = /^\d{4}-\d{2}-\d{2}$/.test(fecha)
      ? t('form.dateHintValue', { date: I.fmtDateLong(fecha) })
      : t('form.dateHintEmpty', { today: I.fmtDate(HOY) });
  }

  function validarCampo(campo) {
    if (campo === 'name') {
      return formulario.name.value.trim() ? null : 'err.nameRequired';
    }
    if (campo === 'date') {
      var fecha = formulario.date.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return 'err.dateRequired';
      if (fecha === HOY) return 'err.dateToday';
      if (fecha < HOY) return 'err.datePast';
      return null;
    }
    if (campo === 'hours') {
      if (!formulario.hours.value.trim()) return 'err.hoursRequired';
      var horas = I.parseDecimal(formulario.hours.value);
      return isNaN(horas) || horas < 1 || horas > 200 ? 'err.hoursRange' : null;
    }
    return null;
  }

  function pintarErroresFormulario() {
    var valores = { today: I.fmtDate(HOY), example: I.fmtNum(12.5) };
    CAMPOS_FORMULARIO.forEach(function (campo) {
      var clave = pantalla.erroresFormulario[campo];
      mostrarError($('#err-' + campo), clave ? t(clave, valores) : null);
      if (clave) formulario[campo].setAttribute('aria-invalid', 'true');
      else formulario[campo].removeAttribute('aria-invalid');
    });
  }

  function revisarCampoAlEscribir(campo) {
    if (campo === 'date') pintarAyudaFecha();
    if (!pantalla.erroresFormulario[campo]) return;

    var error = validarCampo(campo);
    if (error) pantalla.erroresFormulario[campo] = error;
    else delete pantalla.erroresFormulario[campo];
    pintarErroresFormulario();
  }

  function guardarFormulario(e) {
    e.preventDefault();

    pantalla.erroresFormulario = {};
    CAMPOS_FORMULARIO.forEach(function (campo) {
      var error = validarCampo(campo);
      if (error) pantalla.erroresFormulario[campo] = error;
    });
    pintarErroresFormulario();

    var conError = CAMPOS_FORMULARIO.filter(function (campo) { return pantalla.erroresFormulario[campo]; });
    if (conError.length) {
      mostrarMensaje(conError.length === 1 ? t('err.form.one') : t('err.form.other', { n: conError.length }));
      formulario[conError[0]].focus();
      return;
    }

    var mensaje = guardarAsignatura({
      name: formulario.name.value.trim(),
      examDate: formulario.date.value,
      difficulty: formulario.difficulty.value,
      hours: Math.round(I.parseDecimal(formulario.hours.value) * 10) / 10
    });

    if (hayPlan() && datos.plan) datos.plan.stale = true;
    guardar();
    pintarTodo();
    cerrarFormulario();
    mostrarMensaje(mensaje);
  }

  function guardarAsignatura(nueva) {
    if (pantalla.editandoId) {
      Object.assign(buscarAsignatura(pantalla.editandoId), nueva);
      return t('toast.updated', { name: nueva.name });
    }
    nueva.id = 's' + datos.seq;
    nueva.color = colorMenosUsado();
    datos.seq++;
    datos.subjects.push(nueva);
    return t('toast.added', { name: nueva.name });
  }

  function asegurarBorrador() {
    if (!datos.wizard.draft) {
      datos.wizard.draft = datos.availability.map(function (h) { return I.fmtNum(h); });
    }
  }

  function leerHoras(texto) {
    return String(texto).trim() ? I.parseDecimal(texto) : 0;
  }

  function horasValidas(h) {
    return !isNaN(h) && h >= 0 && h <= 24 && Math.abs(h * 2 - Math.round(h * 2)) < 1e-9;
  }

  function horasDelBorrador() {
    asegurarBorrador();
    return datos.wizard.draft.map(function (texto) {
      var h = leerHoras(texto);
      return horasValidas(h) ? h : 0;
    });
  }

  // Los campos se crean una sola vez: al cambiar de idioma solo cambian las etiquetas y no se pierde lo escrito.
  function crearCamposHoras() {
    var html = '';
    for (var dia = 0; dia < 7; dia++) {
      html += '<div class="avail-field">' +
        '<label for="avail-' + dia + '">' +
          '<span aria-hidden="true" class="day-short"></span><span class="sr-only day-long"></span>' +
        '</label>' +
        '<div class="input-unit">' +
          '<input type="text" inputmode="decimal" autocomplete="off" id="avail-' + dia + '" data-day="' + dia + '"' +
          ' aria-describedby="hint-avail err-avail">' +
          '<span aria-hidden="true">h</span>' +
        '</div>' +
      '</div>';
    }
    $('#avail-grid').innerHTML = html;
  }

  function rellenarCamposHoras() {
    asegurarBorrador();
    $$('#avail-grid input').forEach(function (campo, dia) { campo.value = datos.wizard.draft[dia]; });
  }

  function validarHoras() {
    asegurarBorrador();
    var diasMal = [];
    datos.wizard.draft.forEach(function (texto, dia) {
      if (!horasValidas(leerHoras(texto))) diasMal.push(dia);
    });
    if (diasMal.length) return { key: 'err.avail', days: diasMal };
    if (sumarNumeros(horasDelBorrador()) <= 0) return { key: 'err.availZero', days: [0, 1, 2, 3, 4, 5, 6] };
    return null;
  }

  function alEscribirHoras(e) {
    asegurarBorrador();
    datos.wizard.draft[Number(e.target.dataset.day)] = e.target.value;

    if (pantalla.erroresAsistente.avail) {
      var error = validarHoras();
      if (error) pantalla.erroresAsistente.avail = error;
      else delete pantalla.erroresAsistente.avail;
      pintarPaso2();
    }
    guardar();
    pintarTotales();
  }

  function simularPlan(horasPorDia) {
    return P.generarPlan({
      subjects: asignaturasIncluidas(),
      availability: horasPorDia,
      today: HOY,
      block: datos.settings.block,
      done: sesionesHechas()
    });
  }

  function pintarAsistente() {
    var paso = datos.wizard.step;

    pintarIndicadorDePasos(paso);
    [1, 2, 3].forEach(function (n) { $('#wiz-step-' + n).hidden = n !== paso; });

    $('#btn-wiz-back').hidden = paso === 1;
    $('#btn-wiz-next').innerHTML = paso === 3
      ? esc(t('wiz.generate'))
      : esc(t('wiz.next')) + ' <span aria-hidden="true">▶</span>';

    pintarPaso1();
    pintarPaso2();
    pintarTotales();
    if (paso === 3) pintarPaso3();
  }

  function pintarIndicadorDePasos(paso) {
    $$('#wiz-steps li').forEach(function (li) {
      var n = Number(li.dataset.step);
      li.classList.toggle('is-done', n < paso);
      if (n === paso) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      $('.steps__state', li).innerHTML = n < paso
        ? ' <span aria-hidden="true">✓</span><span class="sr-only">' + esc(t('wiz.stepDone')) + '</span>'
        : '';
    });
    $('#wiz-count').textContent = t('wiz.count', { n: paso });
  }

  function pintarPaso1() {
    var asignaturas = asignaturasOrdenadas().filter(function (a) { return a.examDate > HOY; });
    var contenedor = $('#wiz-subjects');

    if (!asignaturas.length) {
      contenedor.innerHTML = '<p class="empty">' + esc(t('wiz.s1.empty')) + '</p>';
    } else {
      contenedor.innerHTML = '<ul class="check-list">' + asignaturas.map(htmlCasillaAsignatura).join('') + '</ul>';
    }

    var clave = pantalla.erroresAsistente.subjects;
    mostrarError($('#err-wiz-subjects'), clave ? t(clave) : null);
  }

  function htmlCasillaAsignatura(a) {
    var marcada = datos.excluded.indexOf(a.id) === -1;
    var detalle = t('wiz.s1.item', {
      date: I.fmtDate(a.examDate),
      difficulty: t('diff.' + a.difficulty),
      hours: I.fmtHours(a.hours)
    });
    return '<li><label class="check-item c' + a.color + '">' +
      '<input type="checkbox" data-id="' + a.id + '"' + (marcada ? ' checked' : '') + ' aria-describedby="err-wiz-subjects">' +
      '<span><strong>' + esc(a.name) + '</strong><span class="muted">' + esc(detalle) + '</span></span>' +
    '</label></li>';
  }

  function alMarcarAsignatura(e) {
    var casilla = e.target;
    if (!casilla.matches('input[type="checkbox"]')) return;

    var id = casilla.dataset.id;
    datos.excluded = datos.excluded.filter(function (x) { return x !== id; });
    if (!casilla.checked) datos.excluded.push(id);
    guardar();

    if (asignaturasIncluidas().length) {
      delete pantalla.erroresAsistente.subjects;
      mostrarError($('#err-wiz-subjects'), null);
    }
  }

  function pintarPaso2() {
    $$('#avail-grid .avail-field').forEach(function (caja, dia) {
      var fecha = P.addDays(UN_LUNES, dia);
      $('.day-short', caja).textContent = I.weekdayName(fecha, 'short');
      $('.day-long', caja).textContent = I.weekdayName(fecha, 'long');
    });
    $('#hint-avail').textContent = t('wiz.s2.hint', { example: I.fmtNum(1.5) });

    var error = pantalla.erroresAsistente.avail;
    $$('#avail-grid input').forEach(function (campo, dia) {
      if (error && error.days.indexOf(dia) !== -1) campo.setAttribute('aria-invalid', 'true');
      else campo.removeAttribute('aria-invalid');
    });
    mostrarError($('#err-avail'), error ? textoErrorHoras(error) : null);
  }

  function textoErrorHoras(error) {
    if (error.key !== 'err.avail') return t(error.key);
    var dias = error.days.map(function (dia) { return I.weekdayName(P.addDays(UN_LUNES, dia), 'long'); });
    return t('err.avail', { days: dias.join(', '), example: I.fmtNum(1.5) });
  }

  function pintarTotales() {
    var horas = horasDelBorrador();
    var totalSemana = t('wiz.totalWeek', { hours: I.fmtHours(sumarNumeros(horas)) });
    var asignaturas = asignaturasIncluidas();

    if (!asignaturas.length) {
      $('#wiz-totals').innerHTML = '<p class="strong">' + esc(totalSemana) + '</p>';
      return;
    }

    var ultimo = ultimoExamen(asignaturas);
    var disponibles = P.horasDisponibles(horas, HOY, ultimo);
    var plan = simularPlan(horas);
    var balance = plan.deficit > 0
      ? t('wiz.short', { hours: I.fmtHours(plan.deficit) })
      : t('wiz.surplus', { hours: I.fmtHours(Math.max(0, mediaHora(plan.available - plan.needed))) });

    $('#wiz-totals').innerHTML =
      '<p class="strong">' + esc(totalSemana) + ' · ' +
        esc(t('wiz.totalAvail', { days: I.plural('days', P.diffDays(HOY, ultimo)), hours: I.fmtHours(disponibles) })) +
      '</p>' +
      '<p>' + esc(t('wiz.need', { hours: I.fmtHours(plan.needed) })) + ' ' + esc(balance) + '</p>';
  }

  function pintarPaso3() {
    var horas = horasDelBorrador();
    var plan = simularPlan(horas);
    var nombres = asignaturasIncluidas().map(function (a) { return a.name; }).join(', ');

    var resultado = plan.deficit > 0
      ? '<div class="notice"><span aria-hidden="true">⚠</span><p>' +
          esc(t('wiz.short', { hours: I.fmtHours(plan.deficit) })) + '</p></div>'
      : '<div class="notice notice--ok"><span aria-hidden="true">✓</span><p>' +
          esc(t('wiz.s3.ok', { hours: I.fmtHours(plan.needed), sessions: I.plural('sessions', plan.sessions.length) })) +
        '</p></div>';

    var regla = t('wiz.s3.rule', {
      low: I.fmtNum(P.FACTORES.low),
      medium: I.fmtNum(P.FACTORES.medium),
      high: I.fmtNum(P.FACTORES.high)
    });

    $('#wiz-review').innerHTML =
      '<dl class="review">' +
        htmlDato(t('wiz.s3.subjects'), nombres) +
        htmlDato(t('wiz.s3.period'), I.fmtDate(HOY) + ' – ' + I.fmtDate(plan.lastExam)) +
        htmlDato(t('wiz.s3.week'), I.fmtHours(sumarNumeros(horas))) +
        htmlDato(t('wiz.s3.need'), I.fmtHours(plan.needed)) +
        htmlDato(t('wiz.s3.available'), I.fmtHours(plan.available)) +
      '</dl>' +
      resultado +
      '<p class="rule muted">' + esc(regla) + '</p>';
  }

  function htmlDato(nombre, valor) {
    return '<dt>' + esc(nombre) + '</dt><dd>' + esc(valor) + '</dd>';
  }

  function irAlPaso(n) {
    datos.wizard.step = n;
    guardar();
    if (n === 2) rellenarCamposHoras();
    pintarAsistente();
    var titulo = $('#wiz-step-' + n + ' h2');
    if (titulo) titulo.focus();
  }

  function alPulsarSiguiente(e) {
    var paso = datos.wizard.step;
    if (paso === 1) avanzarDesdePaso1();
    else if (paso === 2) avanzarDesdePaso2();
    else confirmarGenerar(e.currentTarget);
  }

  function avanzarDesdePaso1() {
    if (!asignaturasIncluidas().length) {
      pantalla.erroresAsistente.subjects = 'err.noSubjects';
      pintarPaso1();
      var primera = $('#wiz-subjects input');
      if (primera) primera.focus();
      mostrarMensaje(t('err.noSubjects'));
      return;
    }
    delete pantalla.erroresAsistente.subjects;
    irAlPaso(2);
  }

  function avanzarDesdePaso2() {
    var error = validarHoras();
    if (error) {
      pantalla.erroresAsistente.avail = error;
      pintarPaso2();
      $('#avail-' + error.days[0]).focus();
      return;
    }
    delete pantalla.erroresAsistente.avail;
    irAlPaso(3);
  }

  function confirmarGenerar(boton) {
    if (!hayPlan()) {
      generarDesdeAsistente();
      return;
    }
    pedirConfirmacion({
      title: t('dlg.replace.title'),
      body: [t('dlg.replace.body'), t('dlg.keepDone')],
      ok: t('dlg.replace.ok'),
      opener: boton,
      onConfirm: function () { generarDesdeAsistente(); return null; }
    });
  }

  function alPulsarAtras() {
    if (datos.wizard.step > 1) irAlPaso(datos.wizard.step - 1);
  }

  function alGuardarBorrador() {
    guardar();
    mostrarMensaje(t('toast.draft'));
  }

  // Las sesiones ya hechas se conservan; solo se reparten de nuevo las pendientes.
  function repartirSesiones() {
    var hechas = sesionesHechas();
    var plan = P.generarPlan({
      subjects: asignaturasIncluidas(),
      availability: datos.availability,
      today: HOY,
      block: datos.settings.block,
      done: hechas
    });
    var nuevas = plan.sessions.map(function (s) {
      s.id = 'x' + (datos.seq++);
      s.done = false;
      return s;
    });
    datos.sessions = hechas.concat(nuevas);
    datos.plan = { deficit: plan.deficit, stale: false };
    return plan;
  }

  function generarDesdeAsistente() {
    datos.availability = horasDelBorrador();
    var plan = repartirSesiones();
    datos.wizard = { step: 1, draft: null };
    pantalla.erroresAsistente = {};
    pantalla.inicioSemana = P.startOfWeek(HOY);
    guardar();
    location.hash = '#plan';
    mostrarMensaje(t('toast.generated', { sessions: I.plural('sessions', plan.sessions.length) }));
  }

  function pintarPlan() {
    var hay = hayPlan();
    $('#plan-empty').hidden = hay;
    $('#plan-content').hidden = !hay;
    $('#week-nav').hidden = !hay;
    $('#btn-regen').hidden = !hay;
    $('#btn-print').hidden = !hay;
    // El título de la semana nunca debe quedar vacío, aunque esté oculto (WAVE lo marca como error).
    $('#week-range').textContent = t('plan.week', {
      range: I.fmtRange(pantalla.inicioSemana, P.addDays(pantalla.inicioSemana, 6))
    });
    if (!hay) return;

    pintarAvisosPlan();
    pintarNavegacionSemanas();
    pintarSemana();
    pintarProgreso();
  }

  function pintarAvisosPlan() {
    var html = '';
    if (datos.plan && datos.plan.stale) {
      html += '<div class="notice"><span aria-hidden="true">ℹ</span><p>' + esc(t('plan.stale')) + '</p>' +
        '<button type="button" class="btn btn--secondary btn--small" data-action="regen">' + esc(t('plan.regen')) + '</button></div>';
    }
    if (datos.plan && datos.plan.deficit > 0) {
      html += '<div class="notice"><span aria-hidden="true">⚠</span><p>' +
        esc(t('plan.deficit', { hours: I.fmtHours(datos.plan.deficit) })) + '</p></div>';
    }
    $('#plan-notices').innerHTML = html;
  }

  function limitesDeSemanas() {
    var fechas = datos.sessions.map(function (s) { return s.date; }).concat([HOY]).sort();
    return { primera: P.startOfWeek(fechas[0]), ultima: P.startOfWeek(fechas[fechas.length - 1]) };
  }

  function pintarNavegacionSemanas() {
    var limites = limitesDeSemanas();
    if (pantalla.inicioSemana < limites.primera) pantalla.inicioSemana = limites.primera;
    if (pantalla.inicioSemana > limites.ultima) pantalla.inicioSemana = limites.ultima;

    var inicio = pantalla.inicioSemana;
    $('#week-range').textContent = t('plan.week', { range: I.fmtRange(inicio, P.addDays(inicio, 6)) });
    $('#btn-prev-week').disabled = inicio <= limites.primera;
    $('#btn-next-week').disabled = inicio >= limites.ultima;
    $('#btn-this-week').disabled = inicio === P.startOfWeek(HOY);
  }

  function pintarSemana() {
    var html = '';
    for (var i = 0; i < 7; i++) html += htmlDia(i, P.addDays(pantalla.inicioSemana, i));
    $('#week-grid').innerHTML = html;
  }

  function htmlDia(i, fecha) {
    var esHoy = fecha === HOY;
    var sesiones = datos.sessions.filter(function (s) { return s.date === fecha; });
    var lista = sesiones.map(function (s) { return htmlSesion(s, fecha); }).join('');

    return '<section class="day' + (esHoy ? ' day--today' : '') + '" aria-labelledby="day-h-' + i + '">' +
      '<h3 class="day__head" id="day-h-' + i + '">' +
        '<span aria-hidden="true">' + esc(I.weekdayName(fecha, 'short') + ' ' + I.dayNumber(fecha)) + '</span>' +
        '<span class="sr-only">' + esc(I.fmtDateNoYear(fecha)) + '</span>' +
        (esHoy ? ' <span class="badge">' + esc(t('plan.today')) + '</span>' : '') +
      '</h3>' +
      (lista ? '<ul class="day__body">' + lista + '</ul>' : '<p class="free">' + esc(t('plan.free')) + '</p>') +
    '</section>';
  }

  function htmlSesion(sesion, fecha) {
    var a = buscarAsignatura(sesion.subjectId);
    if (!a) return '';
    var detalle = I.fmtHours(sesion.hours) + (sesion.review ? ' · ' + t('plan.review') : '');
    var paraLector = ': ' + a.name + ', ' + I.fmtDateNoYear(fecha) + ', ' + I.fmtHours(sesion.hours);

    return '<li class="session c' + a.color + (sesion.done ? ' is-done' : '') + '">' +
      '<div class="session__name">' + esc(a.name) + '</div>' +
      '<p class="session__meta">' + esc(detalle) + '</p>' +
      '<label class="check">' +
        '<input type="checkbox" data-id="' + sesion.id + '"' + (sesion.done ? ' checked' : '') + '>' +
        '<span>' + esc(t('plan.done')) + '</span>' +
        '<span class="sr-only">' + esc(paraLector) + '</span>' +
      '</label>' +
    '</li>';
  }

  function pintarProgreso() {
    var inicio = pantalla.inicioSemana;
    var fin = P.addDays(inicio, 6);
    var deLaSemana = datos.sessions.filter(function (s) { return s.date >= inicio && s.date <= fin; });
    var total = sumar(deLaSemana, function (s) { return s.hours; });
    var hechas = sumar(deLaSemana, function (s) { return s.done ? s.hours : 0; });

    var conSesiones = asignaturasOrdenadas().filter(function (a) { return sesionesDe(a.id).length; });
    var filas = conSesiones.map(function (a) {
      var progreso = progresoDe(a);
      return '<div class="prog-item c' + a.color + '">' +
        '<div class="row"><span>' + esc(a.name) + '</span><span>' + esc(I.fmtPct(progreso)) + '</span></div>' +
        htmlBarra(progreso, true) +
      '</div>';
    }).join('');

    $('#progress-list').innerHTML = filas +
      '<div class="prog-week">' + esc(t('plan.weekProgress', { done: I.fmtNum(hechas), total: I.fmtHours(total) })) + '</div>';
  }

  function alMarcarSesion(e) {
    var casilla = e.target;
    if (!casilla.matches('input[type="checkbox"]')) return;

    var id = casilla.dataset.id;
    var sesion = datos.sessions.filter(function (s) { return s.id === id; })[0];
    if (!sesion) return;

    sesion.done = casilla.checked;
    guardar();
    pintarPlan();
    pintarExamenes();

    var misma = $('#week-grid input[data-id="' + id + '"]');
    if (misma) misma.focus();

    var a = buscarAsignatura(sesion.subjectId);
    mostrarMensaje(sesion.done
      ? t('toast.done', { name: a.name, pct: I.fmtPct(progresoDe(a)) })
      : t('toast.undone', { name: a.name }));
  }

  function cambiarSemana(direccion, boton) {
    pantalla.inicioSemana = P.addDays(pantalla.inicioSemana, 7 * direccion);
    pintarPlan();
    if (boton.disabled) {
      (direccion < 0 ? $('#btn-next-week') : $('#btn-prev-week')).focus();
    }
  }

  function irAEstaSemana() {
    pantalla.inicioSemana = P.startOfWeek(HOY);
    pintarPlan();
    $('#week-range').focus();
  }

  function confirmarRegenerar(boton) {
    pedirConfirmacion({
      title: t('dlg.regen.title'),
      body: [t('dlg.regen.body'), t('dlg.keepDone')],
      ok: t('dlg.regen.ok'),
      opener: boton,
      onConfirm: regenerarPlan
    });
  }

  function regenerarPlan() {
    var plan = repartirSesiones();
    guardar();
    pintarTodo();
    mostrarMensaje(t('toast.regen', { sessions: I.plural('sessions', plan.sessions.length) }));
    return $('#btn-regen');
  }

  function alPulsarEnAvisos(e) {
    var boton = e.target.closest('button[data-action="regen"]');
    if (boton) confirmarRegenerar(boton);
  }

  function limitesDeMeses() {
    var fechas = [HOY]
      .concat(datos.sessions.map(function (s) { return s.date; }))
      .concat(datos.subjects.map(function (a) { return a.examDate; }))
      .sort();
    return { primero: primerDiaDelMes(fechas[0]), ultimo: primerDiaDelMes(fechas[fechas.length - 1]) };
  }

  function pintarCalendario() {
    var limites = limitesDeMeses();
    if (pantalla.mes < limites.primero) pantalla.mes = limites.primero;
    if (pantalla.mes > limites.ultimo) pantalla.mes = limites.ultimo;

    var mes = pantalla.mes;
    var siguiente = sumarMeses(mes, 1);
    var nombre = I.fmtMonth(mes);
    var delMes = function (fecha) { return fecha >= mes && fecha < siguiente; };

    $('#month-name').textContent = nombre;
    $('#btn-prev-month').disabled = mes <= limites.primero;
    $('#btn-next-month').disabled = mes >= limites.ultimo;
    $('#btn-this-month').disabled = mes === primerDiaDelMes(HOY);

    var examenes = datos.subjects.filter(function (a) { return delMes(a.examDate); });
    var horas = sumar(datos.sessions.filter(function (s) { return delMes(s.date); }), function (s) { return s.hours; });
    $('#cal-summary').textContent = t('cal.summary', {
      exams: I.plural('examCount', examenes.length),
      hours: I.fmtHours(horas)
    });

    var cabecera = '';
    for (var i = 0; i < 7; i++) {
      var dia = P.addDays(UN_LUNES, i);
      cabecera += '<th scope="col"><span aria-hidden="true">' + esc(I.weekdayName(dia, 'short')) + '</span>' +
        '<span class="sr-only">' + esc(I.weekdayName(dia, 'long')) + '</span></th>';
    }

    var filas = '';
    var fecha = P.startOfWeek(mes);
    while (fecha < siguiente) {
      filas += '<tr>';
      for (var d = 0; d < 7; d++) {
        filas += delMes(fecha) ? htmlDiaCalendario(fecha) : '<td class="cal-day cal-day--out"></td>';
        fecha = P.addDays(fecha, 1);
      }
      filas += '</tr>';
    }

    $('#cal-grid').innerHTML =
      '<table class="cal">' +
        '<caption class="sr-only">' + esc(t('cal.caption', { month: nombre })) + '</caption>' +
        '<thead><tr>' + cabecera + '</tr></thead>' +
        '<tbody>' + filas + '</tbody>' +
      '</table>';
  }

  function htmlDiaCalendario(fecha) {
    var esHoy = fecha === HOY;
    var sesiones = datos.sessions.filter(function (s) { return s.date === fecha; });
    var examenes = asignaturasOrdenadas().filter(function (a) { return a.examDate === fecha; });
    var horas = sumar(sesiones, function (s) { return s.hours; });
    var todoHecho = sesiones.length > 0 && sesiones.every(function (s) { return s.done; });

    var numero = '<span aria-hidden="true">' + esc(I.dayNumber(fecha)) + '</span>';
    var cabeza = sesiones.length
      ? '<button type="button" class="cal-day__num" data-date="' + fecha + '">' + numero +
          '<span class="sr-only">' + esc(t('cal.goWeek', { date: I.fmtDateNoYear(fecha) })) + '</span></button>'
      : '<span class="cal-day__num">' + numero + '<span class="sr-only">' + esc(I.fmtDateNoYear(fecha)) + '</span></span>';
    if (esHoy) cabeza += '<span class="badge">' + esc(t('plan.today')) + '</span>';

    var contenido = examenes.map(function (a) {
      return '<span class="cal-exam c' + a.color + '"><span class="sr-only">' + esc(t('cal.examSr')) + ' </span>' + esc(a.name) + '</span>';
    }).join('');

    if (horas) {
      var colores = sesiones
        .map(function (s) { var a = buscarAsignatura(s.subjectId); return a ? a.color : 0; })
        .filter(function (color, i, lista) { return lista.indexOf(color) === i; });
      contenido += '<span class="cal-study' + (todoHecho ? ' is-done' : '') + '">' +
        '<span class="cal-dots" aria-hidden="true">' +
          colores.map(function (color) { return '<i class="c' + color + '"></i>'; }).join('') +
        '</span>' +
        esc(I.fmtHours(horas)) +
        '<span class="sr-only"> ' + esc(t(todoHecho ? 'cal.studyDone' : 'cal.study')) + '</span>' +
        (todoHecho ? '<span aria-hidden="true"> ✓</span>' : '') +
      '</span>';
    }

    return '<td class="cal-day' + (esHoy ? ' cal-day--today' : '') + '">' +
      '<div class="cal-day__head">' + cabeza + '</div>' + contenido + '</td>';
  }

  function cambiarMes(direccion, boton) {
    pantalla.mes = sumarMeses(pantalla.mes, direccion);
    pintarCalendario();
    if (boton.disabled) {
      (direccion < 0 ? $('#btn-next-month') : $('#btn-prev-month')).focus();
    }
  }

  function irAEsteMes() {
    pantalla.mes = primerDiaDelMes(HOY);
    pintarCalendario();
    $('#month-name').focus();
  }

  function alPulsarEnCalendario(e) {
    var dia = e.target.closest('button[data-date]');
    if (!dia) return;
    pantalla.inicioSemana = P.startOfWeek(dia.dataset.date);
    location.hash = '#plan';
  }

  function pintarEstadisticas() {
    var hay = hayPlan();
    $('#stats-empty').hidden = hay;
    $('#stats-content').hidden = !hay;
    if (!hay) return;

    var asignaturas = asignaturasOrdenadas().filter(function (a) { return sesionesDe(a.id).length; });
    var planificadas = sumar(datos.sessions, function (s) { return s.hours; });
    var hechas = sumar(sesionesHechas(), function (s) { return s.hours; });
    var necesarias = sumar(asignaturas, function (a) { return P.horasNecesarias(a); });
    var ultimo = ultimoExamen(asignaturas);

    var datosTarjetas = [
      { label: t('stats.studied'), value: I.fmtHours(hechas), detail: t('stats.studied.of', { total: I.fmtHours(planificadas) }) },
      { label: t('stats.progress'), value: I.fmtPct(necesarias ? Math.min(1, hechas / necesarias) : 0), detail: t('stats.progress.of', { total: I.fmtHours(necesarias) }) },
      { label: t('stats.sessions'), value: I.fmtNum(sesionesHechas().length), detail: t('stats.sessions.of', { total: I.fmtNum(datos.sessions.length) }) },
      { label: t('stats.left'), value: I.plural('days', Math.max(0, P.diffDays(HOY, ultimo))), detail: I.fmtDateNoYear(ultimo) }
    ];
    $('#stats-tiles').innerHTML = datosTarjetas.map(function (d) {
      return '<li class="stat"><div class="stat__label">' + esc(d.label) + '</div>' +
        '<div class="stat__value">' + esc(d.value) + '</div>' +
        '<p class="stat__detail">' + esc(d.detail) + '</p></li>';
    }).join('');

    pintarHorasPorAsignatura(asignaturas);
    pintarHorasPorSemana();
  }

  function pintarHorasPorAsignatura(asignaturas) {
    var filas = asignaturas.map(function (a) {
      var necesarias = P.horasNecesarias(a);
      var planificadas = sumar(sesionesDe(a.id), function (s) { return s.hours; });
      var hechas = horasHechas(a.id);
      var parte = function (x) { return necesarias ? Math.min(100, Math.round(x / necesarias * 100)) : 0; };
      return '<tr class="c' + a.color + '">' +
        '<th scope="row" class="subj-cell">' + esc(a.name) + '</th>' +
        '<td>' + esc(I.fmtHours(hechas)) + '</td>' +
        '<td>' + esc(I.fmtHours(planificadas)) + '</td>' +
        '<td>' + esc(I.fmtHours(necesarias)) + '</td>' +
        '<td><span class="progress-cell">' +
          '<span class="bar bar--stack" aria-hidden="true">' +
            '<span class="bar__plan" style="width:' + parte(planificadas) + '%"></span>' +
            '<span class="bar__done" style="width:' + parte(hechas) + '%"></span>' +
          '</span>' +
          '<span>' + esc(I.fmtPct(progresoDe(a))) + '</span>' +
        '</span></td>' +
      '</tr>';
    }).join('');

    $('#stats-subjects').innerHTML =
      '<table class="data-table">' +
        '<caption class="sr-only">' + esc(t('stats.bySubject')) + '</caption>' +
        '<thead><tr>' +
          '<th scope="col">' + esc(t('stats.col.subject')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.done')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.planned')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.needed')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.progress')) + '</th>' +
        '</tr></thead>' +
        '<tbody>' + filas + '</tbody>' +
      '</table>';
  }

  // El gráfico es solo visual; la misma información va en una tabla para el lector de pantalla.
  function pintarHorasPorSemana() {
    var limites = limitesDeSemanas();
    var semanas = [];
    for (var inicio = limites.primera; inicio <= limites.ultima; inicio = P.addDays(inicio, 7)) {
      var fin = P.addDays(inicio, 6);
      var deLaSemana = datos.sessions.filter(function (s) { return s.date >= inicio && s.date <= fin; });
      semanas.push({
        inicio: inicio,
        planificadas: sumar(deLaSemana, function (s) { return s.hours; }),
        hechas: sumar(deLaSemana, function (s) { return s.done ? s.hours : 0; })
      });
    }
    var maximo = Math.max.apply(null, semanas.map(function (s) { return s.planificadas; }).concat([1]));
    var estaSemana = P.startOfWeek(HOY);

    var columnas = semanas.map(function (s) {
      var alto = Math.round(s.planificadas / maximo * 100);
      var hecho = s.planificadas ? Math.round(s.hechas / s.planificadas * 100) : 0;
      return '<div class="chart__col' + (s.inicio === estaSemana ? ' is-current' : '') + '">' +
        '<span class="chart__val">' + esc(I.fmtNum(s.planificadas)) + '</span>' +
        '<div class="chart__track"><div class="chart__bar" style="height:' + alto + '%">' +
          '<div class="chart__done" style="height:' + hecho + '%"></div></div></div>' +
        '<span class="chart__label">' + esc(I.fmtShortDate(s.inicio)) + '</span>' +
      '</div>';
    }).join('');

    var filas = semanas.map(function (s) {
      return '<tr><th scope="row">' + esc(I.fmtRange(s.inicio, P.addDays(s.inicio, 6))) + '</th>' +
        '<td>' + esc(I.fmtHours(s.planificadas)) + '</td><td>' + esc(I.fmtHours(s.hechas)) + '</td></tr>';
    }).join('');

    $('#stats-weeks').innerHTML =
      '<div class="chart" aria-hidden="true">' + columnas + '</div>' +
      '<table class="sr-only">' +
        '<caption>' + esc(t('stats.week.caption')) + '</caption>' +
        '<thead><tr><th scope="col">' + esc(t('stats.col.week')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.planned')) + '</th>' +
          '<th scope="col">' + esc(t('stats.col.done')) + '</th></tr></thead>' +
        '<tbody>' + filas + '</tbody>' +
      '</table>';
  }

  var sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

  // «Como el sistema» se resuelve aquí para que el CSS solo tenga que conocer data-theme="dark".
  function aplicarTema() {
    var tema = datos.settings.theme || 'system';
    var oscuro = tema === 'dark' || (tema === 'system' && sistemaOscuro.matches);
    document.documentElement.setAttribute('data-theme', oscuro ? 'dark' : 'light');
  }

  function alCambiarTema(e) {
    datos.settings.theme = e.target.value;
    guardar();
    aplicarTema();
    mostrarMensaje(t('toast.settings'));
  }

  function exportarDatos() {
    var nombre = 'planex-' + HOY + '.json';
    var archivo = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
    var enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
    mostrarMensaje(t('toast.exported', { file: nombre }));
  }

  function elegirCopia() {
    mostrarError($('#err-import'), '');
    $('#file-import').value = '';
    $('#file-import').click();
  }

  function alElegirCopia(e) {
    var archivo = e.target.files[0];
    if (!archivo) return;
    var lector = new FileReader();
    lector.onload = function () {
      var nuevos = leerCopia(lector.result);
      if (!nuevos) {
        mostrarError($('#err-import'), t('err.import'));
        $('#btn-import').focus();
        return;
      }
      pedirConfirmacion({
        title: t('dlg.import.title'),
        body: [t('dlg.import.body', { file: archivo.name }), t('dlg.irreversible')],
        ok: t('dlg.import.ok'),
        opener: $('#btn-import'),
        onConfirm: function () {
          sustituirDatos(nuevos);
          mostrarMensaje(t('toast.imported', { subjects: I.plural('subjects', nuevos.subjects.length) }));
          return null;
        }
      });
    };
    lector.readAsText(archivo);
  }

  // Solo se aceptan copias con la forma que guarda PlanEx; el idioma y la apariencia actuales se mantienen.
  function leerCopia(texto) {
    var copia;
    try {
      copia = JSON.parse(texto);
    } catch (e) {
      return null;
    }
    var esFecha = function (f) { return typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f); };
    var esNumero = function (n) { return typeof n === 'number' && isFinite(n) && n >= 0; };
    if (!copia || copia.version !== 1 ||
        !Array.isArray(copia.subjects) || !Array.isArray(copia.sessions) ||
        !Array.isArray(copia.availability) || copia.availability.length !== 7 ||
        !copia.availability.every(esNumero)) return null;

    var asignaturasBien = copia.subjects.every(function (a) {
      return a && typeof a.id === 'string' && typeof a.name === 'string' && a.name.trim() &&
        esFecha(a.examDate) && DIFICULTADES.indexOf(a.difficulty) !== -1 && esNumero(a.hours);
    });
    var sesionesBien = copia.sessions.every(function (s) {
      return s && typeof s.id === 'string' && typeof s.subjectId === 'string' && esFecha(s.date) && esNumero(s.hours);
    });
    if (!asignaturasBien || !sesionesBien) return null;

    var ids = copia.subjects.concat(copia.sessions).map(function (x) { return Number(x.id.slice(1)) || 0; });
    return {
      version: 1,
      lang: datos.lang,
      subjects: copia.subjects.map(function (a) {
        return { id: a.id, name: a.name, examDate: a.examDate, difficulty: a.difficulty, hours: a.hours,
          color: [0, 1, 2, 3].indexOf(a.color) !== -1 ? a.color : 0 };
      }),
      availability: copia.availability,
      sessions: copia.sessions.filter(function (s) {
        return copia.subjects.some(function (a) { return a.id === s.subjectId; });
      }).map(function (s) {
        return { id: s.id, subjectId: s.subjectId, date: s.date, hours: s.hours, review: !!s.review, done: !!s.done };
      }),
      plan: copia.plan && typeof copia.plan === 'object' ? copia.plan : null,
      excluded: Array.isArray(copia.excluded) ? copia.excluded : [],
      wizard: { step: 1, draft: null },
      settings: { block: copia.settings && copia.settings.block === 0.5 ? 0.5 : 1, theme: datos.settings.theme || 'system' },
      seq: Math.max.apply(null, ids.concat([0])) + 1
    };
  }

  function pintarAjustes() {
    $$('input[name="block"]').forEach(function (opcion) {
      opcion.checked = Number(opcion.value) === datos.settings.block;
    });
    var tema = TEMAS.indexOf(datos.settings.theme) !== -1 ? datos.settings.theme : 'system';
    $$('input[name="theme"]').forEach(function (opcion) {
      opcion.checked = opcion.value === tema;
    });
  }

  function alCambiarBloque(e) {
    datos.settings.block = Number(e.target.value);
    guardar();
    mostrarMensaje(t('toast.settings'));
  }

  function confirmarDatosDeEjemplo(e) {
    pedirConfirmacion({
      title: t('dlg.sample.title'),
      body: [t('dlg.sample.body')],
      ok: t('dlg.sample.ok'),
      opener: e.currentTarget,
      onConfirm: function () {
        sustituirDatos(datosDeEjemplo(datos.lang));
        mostrarMensaje(t('toast.sample'));
        return null;
      }
    });
  }

  function confirmarBorrarTodo(e) {
    pedirConfirmacion({
      title: t('dlg.reset.title'),
      body: [t('dlg.reset.body'), t('dlg.irreversible')],
      ok: t('dlg.reset.ok'),
      opener: e.currentTarget,
      onConfirm: function () {
        sustituirDatos(datosVacios(datos.lang));
        mostrarMensaje(t('toast.reset'));
        return null;
      }
    });
  }

  function sustituirDatos(nuevos) {
    nuevos.settings.theme = datos.settings.theme || 'system';
    datos = nuevos;
    pantalla.erroresFormulario = {};
    pantalla.erroresAsistente = {};
    pantalla.editandoId = null;
    pantalla.inicioSemana = P.startOfWeek(HOY);
    formulario.panel.hidden = true;
    guardar();
    rellenarCamposHoras();
    pintarTodo();
  }

  function reformatearNumero(texto) {
    if (!String(texto).trim()) return texto;
    var n = I.parseDecimal(texto);
    return isNaN(n) ? texto : I.fmtNum(n);
  }

  // Solo se traducen los textos: lo escrito en los formularios y el paso del asistente se conservan.
  function cambiarIdioma(nuevo) {
    I.setLang(nuevo);
    datos.lang = I.getLang();
    document.documentElement.lang = datos.lang;
    $('#lang-select').value = datos.lang;

    if (datos.wizard.draft) {
      datos.wizard.draft = datos.wizard.draft.map(reformatearNumero);
      rellenarCamposHoras();
    }
    formulario.hours.value = reformatearNumero(formulario.hours.value);

    guardar();
    traducirTextosFijos();
    pintarTodo();
  }

  function alElegirIdioma(e) {
    cambiarIdioma(e.target.value);
    mostrarMensaje(t('toast.lang'));
  }

  function traducirTextosFijos() {
    I.applyStatic(document);
    pintarTextosFormulario();
    pintarErroresFormulario();
    actualizarTituloPestana();
  }

  function actualizarTituloPestana() {
    document.title = t(TITULOS[pantalla.ruta]) + ' · PlanEx';
  }

  function alCambiarRuta() {
    var ruta = location.hash.slice(1);
    if (RUTAS.indexOf(ruta) === -1) ruta = 'examenes';
    pantalla.ruta = ruta;

    // Cada pantalla tiene como id su ruta, así los enlaces #examenes, #plan… apuntan a algo que existe.
    RUTAS.forEach(function (r) { document.getElementById(r).hidden = r !== ruta; });
    window.scrollTo(0, 0);
    marcarMenu(ruta === 'crear-plan' ? 'plan' : ruta);

    if (ruta === 'crear-plan' && datos.wizard.step === 2) rellenarCamposHoras();
    pintarTodo();
    actualizarTituloPestana();

    // Al cambiar de pantalla el foco va al título, para que el lector de pantalla anuncie dónde estamos.
    if (!pantalla.primeraCarga) {
      var titulo = $('h1', document.getElementById(ruta));
      if (titulo) titulo.focus();
    }
    pantalla.primeraCarga = false;
  }

  function marcarMenu(ruta) {
    $$('.nav a').forEach(function (enlace) {
      if (enlace.dataset.route === ruta) enlace.setAttribute('aria-current', 'page');
      else enlace.removeAttribute('aria-current');
    });
  }

  function pintarTodo() {
    pintarExamenes();
    pintarAsistente();
    pintarPlan();
    pintarCalendario();
    pintarEstadisticas();
    pintarAjustes();
  }

  function conectarEventos() {
    window.addEventListener('hashchange', alCambiarRuta);
    $('#lang-select').addEventListener('change', alElegirIdioma);
    $('#dlg-confirm').addEventListener('close', alCerrarDialogo);
    document.addEventListener('keydown', alPulsarTeclaGlobal);
    // El salto al contenido no debe cambiar la dirección: #main no es una pantalla y llevaría a «Mis exámenes».
    $('.skip-link').addEventListener('click', function (e) {
      e.preventDefault();
      $('#main').focus();
    });
    $('#btn-undo').addEventListener('click', deshacer);
    // Mientras el ratón o el foco están en el aviso, no se cierra solo.
    ['mouseenter', 'focusin'].forEach(function (ev) {
      $('#toast').addEventListener(ev, function () { clearTimeout(temporizadorMensaje); });
    });
    ['mouseleave', 'focusout'].forEach(function (ev) {
      $('#toast').addEventListener(ev, function () { if (accionDeshacer) programarCierreMensaje(); });
    });

    $('#exams-list').addEventListener('click', alPulsarEnTabla);
    $('#btn-add-subject').addEventListener('click', alternarFormulario);
    $('#btn-cancel-form').addEventListener('click', cerrarFormulario);
    formulario.form.addEventListener('submit', guardarFormulario);
    formulario.form.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); cerrarFormulario(); }
    });
    CAMPOS_FORMULARIO.forEach(function (campo) {
      var revisar = function () { revisarCampoAlEscribir(campo); };
      formulario[campo].addEventListener('input', revisar);
      formulario[campo].addEventListener('change', revisar);
    });

    $('#wiz-subjects').addEventListener('change', alMarcarAsignatura);
    $('#avail-grid').addEventListener('input', alEscribirHoras);
    $('#btn-wiz-next').addEventListener('click', alPulsarSiguiente);
    $('#btn-wiz-back').addEventListener('click', alPulsarAtras);
    $('#btn-wiz-draft').addEventListener('click', alGuardarBorrador);

    $('#week-grid').addEventListener('change', alMarcarSesion);
    $('#btn-prev-week').addEventListener('click', function (e) { cambiarSemana(-1, e.currentTarget); });
    $('#btn-next-week').addEventListener('click', function (e) { cambiarSemana(1, e.currentTarget); });
    $('#btn-this-week').addEventListener('click', irAEstaSemana);
    $('#btn-regen').addEventListener('click', function (e) { confirmarRegenerar(e.currentTarget); });
    $('#plan-notices').addEventListener('click', alPulsarEnAvisos);

    $$('input[name="block"]').forEach(function (opcion) { opcion.addEventListener('change', alCambiarBloque); });
    $('#btn-print').addEventListener('click', function () { window.print(); });

    $('#cal-grid').addEventListener('click', alPulsarEnCalendario);
    $('#btn-prev-month').addEventListener('click', function (e) { cambiarMes(-1, e.currentTarget); });
    $('#btn-next-month').addEventListener('click', function (e) { cambiarMes(1, e.currentTarget); });
    $('#btn-this-month').addEventListener('click', irAEsteMes);

    $$('input[name="theme"]').forEach(function (opcion) { opcion.addEventListener('change', alCambiarTema); });
    sistemaOscuro.addEventListener('change', aplicarTema);
    $('#btn-export').addEventListener('click', exportarDatos);
    $('#btn-import').addEventListener('click', elegirCopia);
    $('#file-import').addEventListener('change', alElegirCopia);
    $('#btn-sample').addEventListener('click', confirmarDatosDeEjemplo);
    $('#btn-reset').addEventListener('click', confirmarBorrarTodo);
  }

  function iniciar() {
    aplicarTema();
    crearCamposHoras();
    I.setLang(datos.lang);
    document.documentElement.lang = I.getLang();
    $('#lang-select').value = I.getLang();
    if (datos.wizard.step === 2) rellenarCamposHoras();
    conectarEventos();
    traducirTextosFijos();
    alCambiarRuta();
  }

  iniciar();
})();
