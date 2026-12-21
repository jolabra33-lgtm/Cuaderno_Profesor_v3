# Pruebas

Hay dos tipos de prueba. Ninguna usa ni modifica tus datos reales.

## 1. Cálculo de notas (sin instalar nada)

Abre `tests/calculo-notas.html` en el navegador, desde la dirección de la app
(`https://TU-USUARIO.github.io/Cuaderno_Profesor_v3/tests/calculo-notas.html`)
o desde un servidor local. Todas las filas deben salir en verde. Úsala después de
tocar `js/evaluacion/calculo-notas.js` o el redondeo de `js/nucleo/utilidades.js`.

## 2. Pruebas de navegador (todo lo demás)

Abren la app en un Chromium sin ventana y comprueban que funciona de verdad:

| Prueba | Qué comprueba |
|---|---|
| `calculo-notas` | Las de arriba, automáticamente |
| `version-cache` | La versión de la caché está sellada y la lista de archivos sin conexión de `sw.js` está completa |
| `carga` | Las cinco páginas cargan sin errores ni archivos que falten |
| `tutoria-guardado` | Alta de alumnado en Tutoría, contador, columna del nombre, recarga |
| `tutoria-manifiesto` | Tutoría no provoca «Actualización de aplicación disponible» dentro de la app del Cuaderno |
| `tutoria-apostrofo` | Grupos y niveles con apóstrofo («PMAR d'Alt», «FPB l'Horta») |
| `tutoria-texto-hostil` | Tutoría: ningún nombre, grupo, materia, observación, contacto de la familia, entrevista, acuerdo de sesión o dato recibido del Cuaderno con HTML o comillas se cuela como código ni se escapa dos veces (también en la ficha, la sesión de evaluación, las actas y «📬»); de paso, en todas las tablas que recorre, el título de cada columna va alineado como sus casillas |
| `tutoria-alertas` | Alertas del alumnado (faltas, partes de los Cuadernos, suspensas, empeora, cita vencida, sin contacto), «🧭 Qué me falta», umbrales guardados con el archivo e insignia en la tabla |
| `tutoria-ficha` | Ficha completa del alumno/a y entrevistas con la familia: alta con asistentes propuestos, próxima cita, edición, acta, guardado, borrado y deshacer |
| `cuaderno-tablas` | Cuaderno: recorre pestañas, modos y lo que abren sus botones; en todas las tablas, el título de cada columna va alineado como sus casillas (Tutoría lo revisa en `tutoria-texto-hostil`) |
| `cuaderno-texto-hostil` | Cuaderno: lo mismo en 20 pantallas y el buscador; una copia con identificadores manipulados no se carga |
| `sesion-evaluacion` | Sesión de evaluación (asistencia, valoración, propuesta, acuerdos, revisado, teclado, deshacer), acta automática y ficha del grupo sin datos privados que el Cuaderno carga con «📥 De la tutoría» (vista previa, NESE, repite, pendiente de su materia, acuerdos en la ficha y en Resultados) |
| `tutoria-informe-equipo` | Informe HTML para el equipo docente: distribución, más y menos suspensos, cada materia (media, profesor/a, evolución), comparación con la evaluación anterior, casos para comentar, descarga sin scripts ni datos privados, versión tras la sesión |
| `tutoria-datos-materia` | Datos de una materia introducidos a mano: pegar columnas de Excel, «Susp.» sin nota, valores que no valen en rojo, suspensas del grupo, faltas del curso, equipo docente, «📬» e informe para el equipo, aviso al cerrar sin guardar, recarga y Ctrl+Z |
| `tutoria-acta-calificaciones` | Desplegable de materias (del grupo y del nivel), cambiar de materia, «Guardar y siguiente», y acta de calificaciones: orden alfabético, notas y S, suspensas y media por alumno/a, recuentos por materia, reparto, descarga sin nombres, sin scripts ni contactos, abreviaturas propias (se guardan, viajan en el archivo y se conservan al recargar) |
| `tutoria-no-cursa` | Materias que no cursa todo el grupo: «No la cursa» (bloquea, se recuerda en la II Evaluación, no guarda datos), ver solo a quien la cursa, pegar saltándolos, «Quien está en blanco no la cursa», suspensas, 📬 (2/2, 3/4), acta con «—», «Sin nota» y columna LE II con AN/FR, guardado de columnas |
| `tutoria-materias-catalogo` | La materia del equipo docente se elige de ⚙ Materias (desplegable, «＋ Otra materia», «Sustituto/a»); las escritas a mano se señalan y se ponen al día también en el alumnado («Usar …», «Añadir a ⚙ Materias»), sin mezclar notas de dos materias; el desplegable de pendientes muestra «Fuera del catálogo» y «Hecho» no borra nada; nombres del Cuaderno → catálogo; renombrar en ⚙ Materias lo cambia en todos los grupos del curso y quitar una que se usa avisa antes sin borrar datos; «Datos de una materia» e importar del Cuaderno solo guardan con materias de ⚙ Materias (los nombres antiguos se ven aparte y se pasan con un clic) |
| `tutoria-acta-evaluacion` | Una sola acta de evaluación desde la sesión: el grupo ya no tiene Acta Oficial ni Actas no Oficiales; menú «📋 Acta de evaluación»; acta antigua solo consulta; lo del Acta Oficial pasa a la sesión; notas editables en la sesión que llegan a las suspensas y al acta de calificaciones; «📋 Para el acta»; asistencia real con ausencias y sustitutos; secciones del centro en ESO (II y final: Nivel III, FPB, Plan de Repetición y de Refuerzo, agrupación) y Bachillerato (extraordinaria) |
| `tutoria-orden-alfabetico` | El alumnado queda en orden alfabético al darlo de alta y al cambiar un nombre en la tabla (selección de filas, datos de una materia, informe, recarga, Ctrl+Z, archivo antiguo desordenado) |
| `tutoria-actas-guardadas` | Un acta guardada conserva su formato y no puede traer código dentro |
| `del-cuaderno` | «📥 Del Cuaderno»: añade a quien falta, completa fecha de nacimiento, NESE y repetición de quien ya estaba (nombre en otro orden o en mayúsculas), no cambia datos distintos sin pedirlo, pregunta por nombres parecidos, deshacer |
| `suspensos` | Importar suspensos por identificador y por nombre parecido; al reenviar un aprobado, la materia sale y el número de suspensas baja |
| `tutoria-csv` | Un CSV de Excel en Windows (ANSI) conserva tildes y ñ; una columna sin título no se asigna a ningún campo; UTF-8 con BOM |
| `tutoria-buscar` | «Buscar alumno…» encuentra por el nombre, sin tildes ni mayúsculas, y el contador cuadra |
| `tutoria-equipo-docente` | Equipo docente en «Apellidos, Nombre»: aviso sin perder el cursor, cambio automático, orden por apellidos que arrastra la asistencia a la sesión; tutor/a dentro del equipo (marcar, unir el repetido conservando asistencia y correo, nombre enlazado con la cabecera y guardado) |
| `tutoria-familia` | Contactos de la familia traídos del Cuaderno sin repetir, editables en el seguimiento y guardados |
| `cuaderno-a-tutoria` | Paquete v2 (notas, faltas, convivencia, comentarios) en el mismo navegador y por archivos (varios a la vez); equipo docente automático; el archivo no lleva datos personales; deshacer |
| `tutoria-informacion-equipo` | «📬 Información del equipo docente»: recibido y pendiente por materia, recordatorio por correo, vista por alumno/a y relleno del seguimiento |
| `tutoria-interfaz` | Niveles junto a Inicio, aviso y guardado de las fechas de evaluación, barra de fechas solo en los niveles, botones de los grupos, móvil sin desbordar |
| `dos-ventanas` | Una sola ventana guarda; relevo con «Usar esta ventana» |
| `almacen-lleno` | Cuaderno: con localStorage lleno por otra app, se guarda y se abre desde IndexedDB sin avisos ni pérdidas; aunque no quepa ni el turno de la ventana, esta no se bloquea a sí misma |
| `tutoria-almacen` | Tutoría: fotos y actas en IndexedDB, localStorage ligero, datos de la versión anterior, fotos reducidas |
| `version-del-curso` | El .html de «Guardar versión del curso» se abre sin servidor |
| `sin-conexion` | Todas las páginas funcionan sin conexión (se apaga el servidor), también la Planificación con sus letras |
| `copia-carpeta` | Copia automática en carpeta: escribe, conserva 10, avisa de otra más reciente |
| `copia-carpeta-cifrada` | La copia de la carpeta cifrada es ilegible sin la contraseña y se abre con ella |
| `nuevo-curso` | «Empezar curso nuevo»: archivo completo, qué se vacía, qué se conserva, deshacer |
| `sorteo-y-grupos` | Sorteo sin repetir y sin ausentes; reparto en grupos igualados |
| `modo-proyector` | Los nombres del alumnado y sus notas se difuminan en todas las pantallas |
| `bloqueo-pin` | PIN: app tapada, PIN incorrecto, espera tras 5 fallos, código de recuperación, Tutoría |
| `puntos-extra` | Puntos extra: se apuntan en Calificar y en Resultados, suben la nota (tope 10), se ven en los informes y sobreviven a la papelera |
| `comentarios-sda-resumen` | Comentarios de la rúbrica con color (y los antiguos de texto plano igual), la sección de SdA de la Programación solo en exámenes y plegada, y el resumen «De dónde sale la nota» en los informes |
| `pdf-ipad` | iPad: «Imprimir / Guardar PDF» crea el PDF en el propio dispositivo y lo ofrece con «Compartir» (Cuaderno, Tutoría, editor de exámenes), apaisado si el informe lo es y sin partir filas; en el ordenador sigue el diálogo de imprimir |
| `avisos-encima` | Los avisos y ventanas de contraseña salen por encima de la ventana desde la que se abren |
| `examen-adaptado` | Examen adaptado NESE: aviso, creación desde el Diseño, corrección con su rúbrica, paso por la Programación a otro grupo |
| `modelo-b` | Modelo B: sigue al general, reparto A/B (lista y plano), rúbrica en el orden del B, enlace de una rúbrica hecha a mano |
| `que-me-falta` | Avisos de notas a medias y comentarios pendientes |
| `calificar` | Calificar con Intro y guardado de notas |
| `calificar-de-una-vez` | «Todos» (misma valoración en todos los criterios, en Tabla y Tarjetas) y selección de varios alumnos/as: todos los criterios, uno, nota del examen con «Otra nota…», NP, seleccionar a todos, quitar selección y deshacer |
| `rubricas-json` | Rúbricas en JSON: importar la de ejemplo de `rubricas/`, crear el examen con ella, editarla, exportarla, reimportarla en el editor y con nombre repetido, exportar todas, archivos que no valen, texto hostil y recarga |
| `evaluacion-actividad` | Evaluación de cada actividad: aviso y «Mover» en Calificar vacío, selector en Actividades, formulario y Corrector, «Dejarla así», lo traído de la Programación va a la evaluación de su SdA, las notas van con ella |
| `nese-informe` | Informe del plan NESE: columnas de competencia específica y competencias clave, leyenda de las competencias clave, índice solo con lo que sale, informe final con 1T/2T/3T y A4 apaisado |
| `abrir-diseno` | «📥 Abrir diseño (.json)» en el Diseño (confirmación, guardado, copia del anterior en Versiones, rúbrica con «Importar a la rúbrica»), archivo que no es un diseño, e «Importar paquete o diseño» con un .examen.json crea un examen nuevo |
| `corregir-desplegable` | Corregir: puntuación de cada ítem en un desplegable (que crea su lista al ir a usarse: ratón, dedo o teclado) y «No presentado» |
| `rubrica-resumida` | Imprimir la rúbrica resumida |
| `rubrica-niveles` | Rúbrica por niveles de logro: crear, corregir pinchando casillas, afinar, cambiar valores y pesos, imprimir, por categoría, plantillas, cambio de tipo y accesibilidad |
| `rubrica-niveles-programacion` | Examen traído de la Programación: al abrirlo en el Corrector pregunta el tipo de rúbrica y pasa a niveles con una categoría por criterio |
| `documentos-programacion` | Programación de Aula: Modelo y Propuesta Pedagógica con enlace y PDF guardado (ver, rechazar lo que no es PDF ni web, copia de seguridad, exportar/importar, duplicar, quitar, eliminar) |
| `riesgo-mapa-autoevaluacion` | Inicio avisa de quien suspende, baja 2 puntos o acumula NP; mapa de criterios (porcentajes, colores, media, imprimir); autoevaluación y coevaluación (tarjeta, comparación, distintivos, hojas por puntos y por niveles) sin tocar la nota |
| `guia-descargable` | La guía: índice sin enlaces rotos y «⬇ Descargar» genera un único .html que se abre sin servidor, con el enlace a la app |
| `informes-por-evaluacion` | Resultados: «Informes de» mueve la tabla y los informes a la vez; el informe final (uno o todo el grupo) lleva «De dónde sale la nota» de la nota final; el informe de una evaluación solo trae esa evaluación (ni las otras, ni la nota final, ni la gráfica de evolución) y la asistencia y convivencia de sus fechas; con «Evaluación final», «Informe» saca el informe final |
| `redondeo-por-curso` | El redondeo de la nota de acta se elige por curso (materia y curso): lo comparten sus grupos y una copia antigua conserva su regla |
| `panel-familias` | Informe para la familia: contenido (y lo que no debe llevar), pestañas sin JavaScript, solo el informe oficial al imprimir, final de curso y .zip del grupo |
| `panel-familias-actividades` | En el informe para la familia, cada competencia y criterio lista todas sus actividades (sin «+N más»); el PDF de siempre no cambia |
| `accesibilidad` | WCAG 2 A/AA (axe-core) en todas las pestañas y modos, y contraste |
| `actualizacion` | Aviso «Hay una versión nueva · Actualizar» |

### Ejecutarlas en tu ordenador

Hace falta [Node.js](https://nodejs.org) 18 o posterior. Desde la carpeta del repositorio:

```bash
npm install                        # solo la primera vez
npx playwright install chromium    # solo la primera vez
npm test                           # todas (tarda 1 o 2 minutos)
npm test -- dos-ventanas suspensos # solo esas, con el detalle de cada comprobación
RASTREO=completo npm test -- tutoria-texto-hostil   # el rastreo entero de Tutoría (varios minutos)
```

Al final dice cuántas comprobaciones son correctas; si alguna falla, muestra cuál y por qué.

### En GitHub, solas

El archivo `.github/workflows/pruebas.yml` hace que GitHub las ejecute cada vez que subes
un cambio. El resultado se ve en la pestaña **Actions** del repositorio (✓ verde o ✗ rojo).
No afecta a la app publicada en GitHub Pages.

### Añadir una prueba

Cada prueba es una entrada de `tests/navegador/pruebas.mjs` con un `nombre`, una
`descripcion` y una función que usa `t.ok(condición, descripción, detalle)`. Las utilidades
de `tests/navegador/utilidades.mjs` crean un Cuaderno o una Tutoría con datos de prueba.

## 3. Versión de la caché («sellar»)

Los dispositivos solo descargan una versión nueva cuando cambia `CACHE_NAME` en `sw.js`. Para no depender de
acordarse, `sw.js` guarda también `HUELLA`, un resumen de todos los archivos que se guardan para el uso sin conexión.

```bash
npm run sellar
```

Si algún archivo ha cambiado, sube `CACHE_NAME` y anota la huella nueva; si no, no toca nada. Hazlo antes de subir
cambios y sube también `sw.js`. La prueba `version-cache` falla si se sube un cambio sin sellar.
