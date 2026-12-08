var Planificador = (function () {
  'use strict';

  var FACTORES = { low: 1, medium: 1.2, high: 1.5 };
  // Evita errores de redondeo al comparar decimales (0,1 + 0,2 no es exactamente 0,3).
  var MARGEN = 1e-9;
  var MS_POR_DIA = 86400000;

  function aMilisegundos(fecha) {
    var p = fecha.split('-').map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }

  function aFecha(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  function addDays(fecha, n) {
    return aFecha(aMilisegundos(fecha) + n * MS_POR_DIA);
  }

  function diffDays(a, b) {
    return Math.round((aMilisegundos(b) - aMilisegundos(a)) / MS_POR_DIA);
  }

  function weekday(fecha) {
    return (new Date(aMilisegundos(fecha)).getUTCDay() + 6) % 7;
  }

  function startOfWeek(fecha) {
    return addDays(fecha, -weekday(fecha));
  }

  function mediaHora(x) {
    return Math.round(x * 2) / 2;
  }

  // Horas estimadas × dificultad, redondeadas hacia arriba a la media hora.
  function horasNecesarias(asignatura) {
    var factor = FACTORES[asignatura.difficulty] || 1;
    return Math.ceil(asignatura.hours * factor * 2 - MARGEN) / 2;
  }

  function horasDisponibles(horasPorDia, hoy, hasta) {
    var total = 0;
    for (var dia = hoy; dia < hasta; dia = addDays(dia, 1)) {
      total += horasPorDia[weekday(dia)] || 0;
    }
    return mediaHora(total);
  }

  function porPrioridad(a, b) {
    if (a.examDate !== b.examDate) return a.examDate < b.examDate ? -1 : 1;
    var diferencia = (FACTORES[b.difficulty] || 1) - (FACTORES[a.difficulty] || 1);
    if (diferencia !== 0) return diferencia;
    return a.name.localeCompare(b.name);
  }

  function calcularPendientes(asignaturas, hechas) {
    var pendientes = {};
    asignaturas.forEach(function (a) {
      var horasHechas = hechas
        .filter(function (s) { return s.subjectId === a.id; })
        .reduce(function (total, s) { return total + s.hours; }, 0);
      pendientes[a.id] = Math.max(0, horasNecesarias(a) - horasHechas);
    });
    return pendientes;
  }

  function calcularHorasOcupadas(hechas, hoy) {
    var ocupadas = {};
    hechas.forEach(function (s) {
      if (s.date >= hoy) ocupadas[s.date] = (ocupadas[s.date] || 0) + s.hours;
    });
    return ocupadas;
  }

  function ultimoExamen(asignaturas, hoy) {
    return asignaturas.reduce(function (ultimo, a) {
      return a.examDate > ultimo ? a.examDate : ultimo;
    }, hoy);
  }

  function repartirDia(dia, libre, asignaturas, pendientes, bloque) {
    var manana = addDays(dia, 1);
    var activas = asignaturas.filter(function (a) { return a.examDate > dia; });
    var vispera = activas.filter(function (a) { return a.examDate === manana; }).sort(porPrioridad);
    var horas = {};
    var orden = [];

    function asignar(asignatura, h) {
      if (!(asignatura.id in horas)) { horas[asignatura.id] = 0; orden.push(asignatura.id); }
      horas[asignatura.id] += h;
      pendientes[asignatura.id] = Math.max(0, pendientes[asignatura.id] - h);
      libre -= h;
    }

    // El día antes de un examen se reserva entero para repasar esa asignatura.
    if (vispera.length) {
      var i = 0;
      while (libre > MARGEN) {
        asignar(vispera[i % vispera.length], Math.min(bloque, libre));
        i++;
      }
    } else {
      // Los demás días, cada bloque va a la asignatura con el examen más cercano.
      while (libre > MARGEN) {
        var candidatas = activas.filter(function (a) { return pendientes[a.id] > MARGEN; });
        if (!candidatas.length) break;
        var elegida = candidatas.sort(porPrioridad)[0];
        asignar(elegida, Math.min(bloque, libre, pendientes[elegida.id]));
      }
    }

    return orden.map(function (id) {
      return { subjectId: id, date: dia, hours: mediaHora(horas[id]), review: vispera.length > 0 };
    });
  }

  function generarPlan(datos) {
    var hoy = datos.today;
    var bloque = datos.block || 1;
    var hechas = datos.done || [];

    var asignaturas = datos.subjects.filter(function (a) { return a.examDate > hoy; });
    var pendientes = calcularPendientes(asignaturas, hechas);
    var ocupadas = calcularHorasOcupadas(hechas, hoy);
    var ultimo = ultimoExamen(asignaturas, hoy);

    var necesarias = sumarValores(pendientes);
    var disponibles = 0;
    var sesiones = [];

    for (var dia = hoy; dia < ultimo; dia = addDays(dia, 1)) {
      var libre = (datos.availability[weekday(dia)] || 0) - (ocupadas[dia] || 0);
      if (libre <= MARGEN) continue;
      disponibles += libre;
      sesiones = sesiones.concat(repartirDia(dia, libre, asignaturas, pendientes, bloque));
    }

    return {
      sessions: sesiones,
      needed: mediaHora(necesarias),
      available: mediaHora(disponibles),
      deficit: mediaHora(sumarValores(pendientes)),
      lastExam: ultimo
    };
  }

  function sumarValores(objeto) {
    return Object.keys(objeto).reduce(function (total, k) { return total + objeto[k]; }, 0);
  }

  var api = {
    FACTORES: FACTORES,
    addDays: addDays,
    diffDays: diffDays,
    weekday: weekday,
    startOfWeek: startOfWeek,
    horasNecesarias: horasNecesarias,
    horasDisponibles: horasDisponibles,
    generarPlan: generarPlan
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();
