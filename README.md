# PlanEx · Práctica final IPM

Planificador de estudio para la época de exámenes. Añades tus asignaturas con la fecha del examen, la dificultad y las horas estimadas; indicas cuántas horas puedes estudiar cada día, y PlanEx reparte las sesiones hasta cada examen.

## Cómo abrirlo

Versión publicada: https://practicafinalipm.vercel.app

También puedes abrir `index.html` en el navegador. No necesita servidor ni instalación. Los datos se guardan en el propio navegador (localStorage).

Para probar con datos ya preparados: **Ajustes → Cargar datos de ejemplo**.

## Pantallas

- **Mis exámenes**: asignaturas, próximo examen y progreso de cada una.
- **Crear plan**: asistente en tres pasos (asignaturas, horas por día y revisión).
- **Mi plan**: semana a semana, con las sesiones para marcar como hechas. Se puede imprimir.
- **Calendario**: vista del mes con los exámenes y las horas de estudio de cada día.
- **Estadísticas**: horas estudiadas, progreso total y horas por asignatura y por semana.
- **Ajustes**: tamaño de los bloques, modo claro u oscuro, copia de seguridad en archivo y datos de ejemplo.

## Características

- Solo HTML, CSS y JavaScript, sin frameworks ni bibliotecas.
- Español e inglés. El idioma se puede cambiar en cualquier momento sin perder lo escrito ni el paso del asistente.
- Fechas, números y plurales con el formato de cada idioma (`Intl`).
- Se puede usar entero con teclado y está revisado con WAVE.
- Diseño adaptable a portátil, tableta y móvil, con modo oscuro.
- Eliminar una asignatura se puede deshacer (botón «Deshacer» o Ctrl+Z).

## Estructura

```
index.html          Estructura de las pantallas y del diálogo
css/estilos.css     Estilos (guía de estilo de PlanEx)
js/i18n.js          Textos en español e inglés y formatos de cada idioma
js/planificador.js  Reparto de las horas de estudio
js/app.js           Pantallas, formularios, asistente, calendario, estadísticas y guardado
```

## Cómo reparte las horas

Cada asignatura necesita sus horas estimadas multiplicadas por la dificultad (baja ×1, media ×1,2, alta ×1,5). Cada día, el tiempo disponible va a la asignatura con el examen más cercano, y el día antes de cada examen se reserva para repasarla. Si las horas no llegan, la aplicación avisa de cuántas faltan.
