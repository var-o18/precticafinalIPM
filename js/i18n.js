var I18N = (function () {
  'use strict';

  var REGIONES = { es: 'es-ES', en: 'en-US' };

  var TEXTOS = {
    es: {
      'skip': 'Saltar al contenido',
      'nav.label': 'Principal',
      'nav.exams': 'Mis exámenes',
      'nav.plan': 'Mi plan',
      'nav.settings': 'Ajustes',
      'lang.label': 'Idioma',
      'unit.hours': '{n} h',

      'subjects.one': '{n} asignatura',
      'subjects.other': '{n} asignaturas',
      'days.one': '{n} día',
      'days.other': '{n} días',
      'sessions.one': '{n} sesión',
      'sessions.other': '{n} sesiones',

      'exams.title': 'Mis exámenes',
      'exams.summary': 'Hoy: {today} · {count} · {hours} por estudiar',
      'exams.add': 'Añadir asignatura',
      'exams.createPlan': 'Crear plan',
      'exams.caption': 'Asignaturas ordenadas por fecha de examen',
      'exams.empty': 'Aún no has añadido ninguna asignatura. Empieza con «+ Añadir asignatura».',
      'exams.nextLabel': 'Próximo examen',
      'nextDays.one': 'día',
      'nextDays.other': 'días',
      'exams.passed': 'Ya pasó',
      'exams.today': 'Hoy',
      'col.subject': 'Asignatura',
      'col.exam': 'Examen',
      'col.left': 'Faltan',
      'col.difficulty': 'Dificultad',
      'col.progress': 'Progreso',
      'col.actions': 'Acciones',
      'diff.low': 'baja',
      'diff.medium': 'media',
      'diff.high': 'alta',
      'diff.low.cap': 'Baja',
      'diff.medium.cap': 'Media',
      'diff.high.cap': 'Alta',
      'actions.edit': 'Editar',
      'actions.delete': 'Eliminar',

      'form.titleAdd': 'Añadir asignatura',
      'form.titleEdit': 'Editar «{name}»',
      'form.required': 'Los campos marcados con * son obligatorios.',
      'form.name': 'Nombre',
      'form.date': 'Fecha del examen',
      'form.difficulty': 'Dificultad',
      'form.hours': 'Horas estimadas',
      'form.hoursHint': 'Entre 1 y 200 h. Puedes usar decimales: {example}',
      'form.dateHintEmpty': 'Debe ser posterior a hoy ({today}).',
      'form.dateHintValue': 'Has elegido: {date}.',
      'form.diffHint': 'Cuanto más difícil, más horas reserva el plan (×{low}, ×{medium}, ×{high}).',
      'form.cancel': 'Cancelar',
      'form.save': 'Guardar',
      'err.nameRequired': 'Escribe el nombre de la asignatura.',
      'err.dateRequired': 'Indica la fecha completa del examen (día, mes y año).',
      'err.datePast': 'Esa fecha ya ha pasado. Elige una posterior a hoy ({today}).',
      'err.dateToday': 'El examen no puede ser hoy. Elige una fecha posterior a hoy ({today}).',
      'err.hoursRequired': 'Indica cuántas horas crees que necesitas.',
      'err.hoursRange': 'Escribe un número entre 1 y 200 (por ejemplo, {example}).',
      'err.form.one': 'No se ha guardado. Revisa 1 campo.',
      'err.form.other': 'No se ha guardado. Revisa {n} campos.',
      'toast.added': '«{name}» añadida.',
      'toast.updated': '«{name}» actualizada.',
      'toast.deleted': '«{name}» eliminada.',
      'toast.undo': 'Deshacer',
      'toast.restored': '«{name}» recuperada.',
      'toast.lang': 'Idioma: español.',

      'dlg.title': 'Confirmar',
      'dlg.ok': 'Aceptar',
      'dlg.close': 'Cerrar',
      'dlg.cancel': 'Cancelar',
      'dlg.irreversible': 'Esta acción no se puede deshacer.',
      'dlg.delete.title': '¿Eliminar «{name}»?',
      'dlg.delete.none': 'No tiene sesiones planificadas.',
      'dlg.delete.one': 'Se borrará su sesión planificada ({hours}).',
      'dlg.delete.other': 'Se borrarán sus {n} sesiones planificadas ({hours}).',
      'dlg.delete.ok': 'Eliminar',
      'dlg.delete.undo': 'Podrás deshacerlo durante unos segundos con el botón «Deshacer» o Ctrl+Z.',
      'dlg.regen.title': '¿Regenerar el plan?',
      'dlg.regen.body': 'Se volverán a repartir las sesiones pendientes con tus asignaturas y horas actuales.',
      'dlg.keepDone': 'Las sesiones marcadas como hechas se conservan.',
      'dlg.regen.ok': 'Regenerar',
      'dlg.replace.title': '¿Sustituir el plan actual?',
      'dlg.replace.body': 'Ya tienes un plan. Se creará uno nuevo con estos datos.',
      'dlg.replace.ok': 'Generar plan',
      'dlg.sample.title': '¿Cargar los datos de ejemplo?',
      'dlg.sample.body': 'Tus asignaturas, horas y plan se sustituirán por los datos de ejemplo.',
      'dlg.sample.ok': 'Cargar ejemplo',
      'dlg.reset.title': '¿Borrar todos los datos?',
      'dlg.reset.body': 'Se borrarán tus asignaturas, tus horas y tu plan de este navegador.',
      'dlg.reset.ok': 'Borrar todo',

      'wiz.title': 'Crear plan de estudio',
      'wiz.stepsLabel': 'Pasos del asistente',
      'wiz.s1': 'Asignaturas',
      'wiz.s2': 'Disponibilidad',
      'wiz.s3': 'Revisar y generar',
      'wiz.stepDone': '(completado)',
      'wiz.count': 'Paso {n} de 3',
      'wiz.s1.q': '¿Qué asignaturas quieres incluir en el plan?',
      'wiz.s1.manage': 'Para añadir o cambiar asignaturas, ve a',
      'wiz.s1.item': 'Examen: {date} · dificultad {difficulty} · {hours} estimadas',
      'wiz.s1.empty': 'Todavía no tienes asignaturas con examen futuro.',
      'err.noSubjects': 'Elige al menos una asignatura para crear el plan.',
      'wiz.s2.q': '¿Cuántas horas puedes estudiar cada día?',
      'wiz.s2.hint': 'En horas, de 0 a 24, en pasos de media hora (por ejemplo, {example}).',
      'wiz.totalWeek': 'Total: {hours} por semana',
      'wiz.totalAvail': 'hasta el último examen ({days}) ≈ {hours} disponibles',
      'wiz.need': 'Necesitas {hours}.',
      'wiz.surplus': 'Te sobran {hours} para repasos.',
      'wiz.short': 'Te faltan {hours}. Añade horas o reduce las estimadas.',
      'wiz.tipTitle': 'Consejo',
      'wiz.tip': 'Deja al menos un día libre a la semana para descansar.',
      'err.avail': 'Revisa: {days}. Usa números de 0 a 24 en pasos de media hora (por ejemplo, {example}).',
      'err.availZero': 'Indica al menos media hora en algún día.',
      'wiz.s3.q': 'Revisa tu plan antes de generarlo',
      'wiz.s3.subjects': 'Asignaturas',
      'wiz.s3.need': 'Horas necesarias',
      'wiz.s3.week': 'Horas por semana',
      'wiz.s3.available': 'Horas disponibles',
      'wiz.s3.period': 'Periodo',
      'wiz.s3.rule': 'Cómo se reparte: cada asignatura necesita sus horas estimadas × su dificultad (baja ×{low}, media ×{medium}, alta ×{high}). Cada día el tiempo va a la asignatura con el examen más cercano, y el día antes de cada examen se reserva para repasarla.',
      'wiz.s3.ok': 'Las horas alcanzan: se repartirán {hours} en {sessions}.',
      'wiz.back': 'Atrás',
      'wiz.draft': 'Guardar borrador',
      'wiz.next': 'Siguiente',
      'wiz.generate': 'Generar plan',
      'toast.draft': 'Borrador guardado. Puedes seguir más tarde.',
      'toast.generated': 'Plan generado: {sessions}.',

      'plan.title': 'Mi plan',
      'plan.prev': 'Semana anterior',
      'plan.next': 'Semana siguiente',
      'plan.thisWeek': 'Esta semana',
      'plan.week': 'Semana: {range}',
      'plan.regen': 'Regenerar plan',
      'plan.empty': 'Todavía no tienes un plan. Créalo en tres pasos.',
      'plan.today': 'Hoy',
      'plan.free': 'Libre',
      'plan.review': 'Repaso',
      'plan.done': 'Hecha',
      'plan.progress': 'Progreso',
      'plan.weekProgress': 'Semana: {done} de {total}',
      'plan.deficit': 'Te faltan {hours} para cubrirlo todo. Añade horas o reduce las estimadas.',
      'plan.stale': 'Has cambiado tus asignaturas desde que generaste el plan. Regenéralo para incluir los cambios.',
      'toast.done': '«{name}» hecha. Progreso: {pct}.',
      'toast.undone': '«{name}» marcada como pendiente.',
      'toast.regen': 'Plan regenerado: {sessions}.',

      'settings.title': 'Ajustes',
      'settings.block.legend': 'Tamaño de los bloques de estudio',
      'settings.block.1': '1 hora',
      'settings.block.05': 'Media hora',
      'settings.block.hint': 'Se aplica la próxima vez que generes o regeneres el plan.',
      'settings.data': 'Datos',
      'settings.data.hint': 'Todo se guarda solo en este navegador.',
      'settings.sample': 'Cargar datos de ejemplo',
      'settings.reset': 'Borrar todos los datos',
      'settings.keys': 'Uso con teclado',
      'settings.keys.tab': 'moverse entre controles.',
      'settings.keys.enter': 'activar botones y enlaces; en un formulario, guardar.',
      'settings.keys.space': 'marcar o desmarcar casillas.',
      'settings.keys.esc': 'cerrar un diálogo o el formulario.',
      'settings.keys.undo': 'deshacer la última asignatura eliminada.',
      'toast.settings': 'Ajuste guardado.',
      'toast.sample': 'Datos de ejemplo cargados.',
      'toast.reset': 'Se han borrado todos los datos.',

      'nav.calendar': 'Calendario',
      'nav.stats': 'Estadísticas',
      'examCount.one': '{n} examen',
      'examCount.other': '{n} exámenes',

      'cal.title': 'Calendario',
      'cal.prev': 'Mes anterior',
      'cal.next': 'Mes siguiente',
      'cal.thisMonth': 'Este mes',
      'cal.summary': 'Este mes: {exams} y {hours} de estudio planificadas.',
      'cal.hint': 'Pulsa el número de un día con estudio para verlo en Mi plan.',
      'cal.caption': 'Calendario de {month}: exámenes y horas de estudio de cada día',
      'cal.examSr': 'Examen:',
      'cal.study': 'de estudio',
      'cal.studyDone': 'de estudio, todo hecho',
      'cal.goWeek': '{date}: ver la semana en Mi plan',

      'stats.title': 'Estadísticas',
      'stats.empty': 'Las estadísticas aparecen cuando tienes un plan. Créalo en tres pasos.',
      'stats.studied': 'Horas estudiadas',
      'stats.studied.of': 'de {total} planificadas',
      'stats.progress': 'Progreso total',
      'stats.progress.of': 'de {total} necesarias',
      'stats.sessions': 'Sesiones hechas',
      'stats.sessions.of': 'de {total} sesiones',
      'stats.left': 'Hasta el último examen',
      'stats.bySubject': 'Horas por asignatura',
      'stats.col.subject': 'Asignatura',
      'stats.col.done': 'Estudiadas',
      'stats.col.planned': 'Planificadas',
      'stats.col.needed': 'Necesarias',
      'stats.col.progress': 'Progreso',
      'stats.col.week': 'Semana',
      'stats.byWeek': 'Horas por semana',
      'stats.byWeek.hint': 'Cada columna es una semana: la parte clara es lo planificado y la oscura lo ya estudiado.',
      'stats.legend.planned': 'Planificadas',
      'stats.legend.done': 'Estudiadas',
      'stats.week.caption': 'Horas planificadas y estudiadas en cada semana',

      'settings.theme.legend': 'Apariencia',
      'settings.theme.system': 'Como el sistema',
      'settings.theme.light': 'Claro',
      'settings.theme.dark': 'Oscuro',
      'settings.theme.hint': 'El modo oscuro cansa menos la vista si estudias de noche.',
      'settings.backup': 'Copia de seguridad',
      'settings.backup.hint': 'Guarda tus datos en un archivo para pasarlos a otro ordenador o no perderlos.',
      'settings.export': 'Descargar copia',
      'settings.import': 'Cargar copia',
      'err.import': 'Ese archivo no es una copia de PlanEx. Elige el archivo .json que descargaste con «Descargar copia».',
      'dlg.import.title': '¿Cargar la copia de seguridad?',
      'dlg.import.body': 'Tus asignaturas y tu plan actuales se sustituirán por los del archivo «{file}».',
      'dlg.import.ok': 'Cargar copia',
      'toast.exported': 'Copia descargada: {file}.',
      'toast.imported': 'Copia cargada: {subjects}.',
      'plan.print': 'Imprimir'
    },

    en: {
      'skip': 'Skip to content',
      'nav.label': 'Main',
      'nav.exams': 'My exams',
      'nav.plan': 'My plan',
      'nav.settings': 'Settings',
      'lang.label': 'Language',
      'unit.hours': '{n} h',

      'subjects.one': '{n} subject',
      'subjects.other': '{n} subjects',
      'days.one': '{n} day',
      'days.other': '{n} days',
      'sessions.one': '{n} session',
      'sessions.other': '{n} sessions',

      'exams.title': 'My exams',
      'exams.summary': 'Today: {today} · {count} · {hours} left to study',
      'exams.add': 'Add subject',
      'exams.createPlan': 'Create plan',
      'exams.caption': 'Subjects sorted by exam date',
      'exams.empty': 'You haven’t added any subjects yet. Start with “+ Add subject”.',
      'exams.nextLabel': 'Next exam',
      'nextDays.one': 'day left',
      'nextDays.other': 'days left',
      'exams.passed': 'Past',
      'exams.today': 'Today',
      'col.subject': 'Subject',
      'col.exam': 'Exam',
      'col.left': 'Days left',
      'col.difficulty': 'Difficulty',
      'col.progress': 'Progress',
      'col.actions': 'Actions',
      'diff.low': 'low',
      'diff.medium': 'medium',
      'diff.high': 'high',
      'diff.low.cap': 'Low',
      'diff.medium.cap': 'Medium',
      'diff.high.cap': 'High',
      'actions.edit': 'Edit',
      'actions.delete': 'Delete',

      'form.titleAdd': 'Add subject',
      'form.titleEdit': 'Edit “{name}”',
      'form.required': 'Fields marked with * are required.',
      'form.name': 'Name',
      'form.date': 'Exam date',
      'form.difficulty': 'Difficulty',
      'form.hours': 'Estimated hours',
      'form.hoursHint': 'Between 1 and 200 h. Decimals allowed: {example}',
      'form.dateHintEmpty': 'Must be after today ({today}).',
      'form.dateHintValue': 'You picked: {date}.',
      'form.diffHint': 'The harder it is, the more hours the plan books (×{low}, ×{medium}, ×{high}).',
      'form.cancel': 'Cancel',
      'form.save': 'Save',
      'err.nameRequired': 'Enter the subject name.',
      'err.dateRequired': 'Enter the full exam date (day, month and year).',
      'err.datePast': 'That date has already passed. Choose one after today ({today}).',
      'err.dateToday': 'The exam can’t be today. Choose a date after today ({today}).',
      'err.hoursRequired': 'Enter how many hours you think you need.',
      'err.hoursRange': 'Enter a number between 1 and 200 (for example, {example}).',
      'err.form.one': 'Not saved. Please check 1 field.',
      'err.form.other': 'Not saved. Please check {n} fields.',
      'toast.added': '“{name}” added.',
      'toast.updated': '“{name}” updated.',
      'toast.deleted': '“{name}” deleted.',
      'toast.undo': 'Undo',
      'toast.restored': '“{name}” restored.',
      'toast.lang': 'Language: English.',

      'dlg.title': 'Confirm',
      'dlg.ok': 'OK',
      'dlg.close': 'Close',
      'dlg.cancel': 'Cancel',
      'dlg.irreversible': 'This action cannot be undone.',
      'dlg.delete.title': 'Delete “{name}”?',
      'dlg.delete.none': 'It has no planned sessions.',
      'dlg.delete.one': 'Its planned session will be deleted ({hours}).',
      'dlg.delete.other': 'Its {n} planned sessions will be deleted ({hours}).',
      'dlg.delete.ok': 'Delete',
      'dlg.delete.undo': 'You can undo it for a few seconds with the “Undo” button or Ctrl+Z.',
      'dlg.regen.title': 'Regenerate the plan?',
      'dlg.regen.body': 'Pending sessions will be redistributed using your current subjects and hours.',
      'dlg.keepDone': 'Sessions marked as done are kept.',
      'dlg.regen.ok': 'Regenerate',
      'dlg.replace.title': 'Replace your current plan?',
      'dlg.replace.body': 'You already have a plan. A new one will be created with this data.',
      'dlg.replace.ok': 'Generate plan',
      'dlg.sample.title': 'Load the sample data?',
      'dlg.sample.body': 'Your subjects, hours and plan will be replaced by the sample data.',
      'dlg.sample.ok': 'Load sample',
      'dlg.reset.title': 'Delete all data?',
      'dlg.reset.body': 'Your subjects, hours and plan will be deleted from this browser.',
      'dlg.reset.ok': 'Delete all',

      'wiz.title': 'Create a study plan',
      'wiz.stepsLabel': 'Wizard steps',
      'wiz.s1': 'Subjects',
      'wiz.s2': 'Availability',
      'wiz.s3': 'Review and generate',
      'wiz.stepDone': '(completed)',
      'wiz.count': 'Step {n} of 3',
      'wiz.s1.q': 'Which subjects do you want to include in the plan?',
      'wiz.s1.manage': 'To add or change subjects, go to',
      'wiz.s1.item': 'Exam: {date} · {difficulty} difficulty · {hours} estimated',
      'wiz.s1.empty': 'You don’t have any subjects with an upcoming exam yet.',
      'err.noSubjects': 'Choose at least one subject to create the plan.',
      'wiz.s2.q': 'How many hours can you study each day?',
      'wiz.s2.hint': 'In hours, from 0 to 24, in half-hour steps (for example, {example}).',
      'wiz.totalWeek': 'Total: {hours} per week',
      'wiz.totalAvail': 'until the last exam ({days}) ≈ {hours} available',
      'wiz.need': 'You need {hours}.',
      'wiz.surplus': 'You have {hours} to spare for review.',
      'wiz.short': 'You are {hours} short. Add hours or reduce the estimates.',
      'wiz.tipTitle': 'Tip',
      'wiz.tip': 'Leave at least one day off a week to rest.',
      'err.avail': 'Check: {days}. Use numbers from 0 to 24 in half-hour steps (for example, {example}).',
      'err.availZero': 'Enter at least half an hour on some day.',
      'wiz.s3.q': 'Review your plan before generating it',
      'wiz.s3.subjects': 'Subjects',
      'wiz.s3.need': 'Hours needed',
      'wiz.s3.week': 'Hours per week',
      'wiz.s3.available': 'Hours available',
      'wiz.s3.period': 'Period',
      'wiz.s3.rule': 'How it is split: each subject needs its estimated hours × its difficulty (low ×{low}, medium ×{medium}, high ×{high}). Each day the time goes to the subject with the nearest exam, and the day before each exam is kept to review it.',
      'wiz.s3.ok': 'There is enough time: {hours} will be split into {sessions}.',
      'wiz.back': 'Back',
      'wiz.draft': 'Save draft',
      'wiz.next': 'Next',
      'wiz.generate': 'Generate plan',
      'toast.draft': 'Draft saved. You can continue later.',
      'toast.generated': 'Plan generated: {sessions}.',

      'plan.title': 'My plan',
      'plan.prev': 'Previous week',
      'plan.next': 'Next week',
      'plan.thisWeek': 'This week',
      'plan.week': 'Week: {range}',
      'plan.regen': 'Regenerate plan',
      'plan.empty': 'You don’t have a plan yet. Create one in three steps.',
      'plan.today': 'Today',
      'plan.free': 'Free',
      'plan.review': 'Review',
      'plan.done': 'Done',
      'plan.progress': 'Progress',
      'plan.weekProgress': 'Week: {done} of {total}',
      'plan.deficit': 'You are {hours} short to cover everything. Add hours or reduce the estimates.',
      'plan.stale': 'Your subjects have changed since you generated the plan. Regenerate it to include the changes.',
      'toast.done': '“{name}” done. Progress: {pct}.',
      'toast.undone': '“{name}” marked as pending.',
      'toast.regen': 'Plan regenerated: {sessions}.',

      'settings.title': 'Settings',
      'settings.block.legend': 'Study block size',
      'settings.block.1': '1 hour',
      'settings.block.05': 'Half an hour',
      'settings.block.hint': 'Applies the next time you generate or regenerate the plan.',
      'settings.data': 'Data',
      'settings.data.hint': 'Everything is stored only in this browser.',
      'settings.sample': 'Load sample data',
      'settings.reset': 'Delete all data',
      'settings.keys': 'Keyboard use',
      'settings.keys.tab': 'move between controls.',
      'settings.keys.enter': 'activate buttons and links; in a form, save.',
      'settings.keys.space': 'tick or untick checkboxes.',
      'settings.keys.esc': 'close a dialog or the form.',
      'settings.keys.undo': 'undo the last deleted subject.',
      'toast.settings': 'Setting saved.',
      'toast.sample': 'Sample data loaded.',
      'toast.reset': 'All data has been deleted.',

      'nav.calendar': 'Calendar',
      'nav.stats': 'Statistics',
      'examCount.one': '{n} exam',
      'examCount.other': '{n} exams',

      'cal.title': 'Calendar',
      'cal.prev': 'Previous month',
      'cal.next': 'Next month',
      'cal.thisMonth': 'This month',
      'cal.summary': 'This month: {exams} and {hours} of planned study.',
      'cal.hint': 'Press the number of a day with study to see it in My plan.',
      'cal.caption': 'Calendar for {month}: exams and study hours for each day',
      'cal.examSr': 'Exam:',
      'cal.study': 'of study',
      'cal.studyDone': 'of study, all done',
      'cal.goWeek': '{date}: see the week in My plan',

      'stats.title': 'Statistics',
      'stats.empty': 'Statistics appear once you have a plan. Create it in three steps.',
      'stats.studied': 'Hours studied',
      'stats.studied.of': 'of {total} planned',
      'stats.progress': 'Overall progress',
      'stats.progress.of': 'of {total} needed',
      'stats.sessions': 'Sessions done',
      'stats.sessions.of': 'of {total} sessions',
      'stats.left': 'Until the last exam',
      'stats.bySubject': 'Hours by subject',
      'stats.col.subject': 'Subject',
      'stats.col.done': 'Studied',
      'stats.col.planned': 'Planned',
      'stats.col.needed': 'Needed',
      'stats.col.progress': 'Progress',
      'stats.col.week': 'Week',
      'stats.byWeek': 'Hours by week',
      'stats.byWeek.hint': 'Each column is a week: the light part is what is planned and the dark part what you have already studied.',
      'stats.legend.planned': 'Planned',
      'stats.legend.done': 'Studied',
      'stats.week.caption': 'Planned and studied hours for each week',

      'settings.theme.legend': 'Appearance',
      'settings.theme.system': 'Same as system',
      'settings.theme.light': 'Light',
      'settings.theme.dark': 'Dark',
      'settings.theme.hint': 'Dark mode is easier on the eyes if you study at night.',
      'settings.backup': 'Backup',
      'settings.backup.hint': 'Save your data to a file to move it to another computer or keep it safe.',
      'settings.export': 'Download backup',
      'settings.import': 'Load backup',
      'err.import': 'That file is not a PlanEx backup. Choose the .json file you downloaded with “Download backup”.',
      'dlg.import.title': 'Load the backup?',
      'dlg.import.body': 'Your current subjects and plan will be replaced by those in “{file}”.',
      'dlg.import.ok': 'Load backup',
      'toast.exported': 'Backup downloaded: {file}.',
      'toast.imported': 'Backup loaded: {subjects}.',
      'plan.print': 'Print'
    }
  };

  var idioma = 'es';

  function setLang(nuevo) {
    idioma = TEXTOS[nuevo] ? nuevo : 'es';
  }

  function getLang() {
    return idioma;
  }

  function locale() {
    return REGIONES[idioma];
  }

  function t(clave, valores) {
    var texto = TEXTOS[idioma][clave];
    if (texto === undefined) texto = TEXTOS.es[clave];
    if (texto === undefined) return clave;
    return texto.replace(/\{(\w+)\}/g, function (marca, nombre) {
      return valores && valores[nombre] !== undefined ? valores[nombre] : marca;
    });
  }

  function plural(base, n) {
    var forma = new Intl.PluralRules(locale()).select(n) === 'one' ? 'one' : 'other';
    return t(base + '.' + forma, { n: fmtNum(n) });
  }

  function aDate(fecha) {
    var p = fecha.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  }

  // Las fechas se tratan en UTC para que el huso horario no cambie el día.
  function formateador(opciones) {
    return new Intl.DateTimeFormat(locale(), Object.assign({ timeZone: 'UTC' }, opciones));
  }

  function fmtDate(fecha) {
    return formateador({ day: '2-digit', month: '2-digit', year: 'numeric' }).format(aDate(fecha));
  }

  function fmtDateLong(fecha) {
    return formateador({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(aDate(fecha));
  }

  function fmtDateNoYear(fecha) {
    return formateador({ weekday: 'long', day: 'numeric', month: 'long' }).format(aDate(fecha));
  }

  function fmtRange(desde, hasta) {
    var f = formateador({ day: 'numeric', month: 'short', year: 'numeric' });
    if (typeof f.formatRange === 'function') return f.formatRange(aDate(desde), aDate(hasta));
    return f.format(aDate(desde)) + ' – ' + f.format(aDate(hasta));
  }

  function fmtMonth(fecha) {
    var texto = formateador({ month: 'long', year: 'numeric' }).format(aDate(fecha));
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function fmtShortDate(fecha) {
    return formateador({ day: 'numeric', month: 'short' }).format(aDate(fecha)).replace('.', '');
  }

  function weekdayName(fecha, estilo) {
    var nombre = formateador({ weekday: estilo || 'short' }).format(aDate(fecha)).replace('.', '');
    return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  }

  function dayNumber(fecha) {
    return formateador({ day: 'numeric' }).format(aDate(fecha));
  }

  function fmtNum(n) {
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(n);
  }

  function fmtHours(n) {
    return t('unit.hours', { n: fmtNum(n) });
  }

  function fmtPct(valor) {
    return new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 0 }).format(valor);
  }

  // Acepta «1,5», «1.5» y «1,5 h» en los dos idiomas.
  function parseDecimal(texto) {
    if (texto === null || texto === undefined) return NaN;
    var limpio = String(texto).trim().replace(/\s*h$/i, '').replace(/\s+/g, '');
    if (!/^\d+([.,]\d+)?$/.test(limpio)) return NaN;
    return Number(limpio.replace(',', '.'));
  }

  function applyStatic(raiz) {
    raiz = raiz || document;

    raiz.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });

    raiz.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (par) {
        var partes = par.split(':');
        if (partes.length === 2) el.setAttribute(partes[0].trim(), t(partes[1].trim()));
      });
    });
  }

  return {
    setLang: setLang,
    getLang: getLang,
    locale: locale,
    t: t,
    plural: plural,
    fmtDate: fmtDate,
    fmtDateLong: fmtDateLong,
    fmtDateNoYear: fmtDateNoYear,
    fmtRange: fmtRange,
    fmtMonth: fmtMonth,
    fmtShortDate: fmtShortDate,
    weekdayName: weekdayName,
    dayNumber: dayNumber,
    fmtNum: fmtNum,
    fmtHours: fmtHours,
    fmtPct: fmtPct,
    parseDecimal: parseDecimal,
    applyStatic: applyStatic
  };
})();
