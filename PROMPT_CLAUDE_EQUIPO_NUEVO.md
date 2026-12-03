# Prompt para continuar el Medienpass en otro equipo (Claude Code)

> Cómo usarlo: abre Claude Code en la carpeta `medienpass_app` del equipo nuevo y escribe:
> «Lee PROMPT_CLAUDE_EQUIPO_NUEVO.md y sigue sus instrucciones».

---

Vas a continuar el trabajo de otra sesión de Claude Code sobre la app **Medienpass** del Colegio Alemán de
Barranquilla. Esa sesión trabajó en otro equipo entre el 13 y el 20 de noviembre de 2026. Este documento
resume lo que pidió el usuario esa semana: qué se hizo, cómo está hecho y qué queda pendiente.

Tu primer trabajo es **comprobar qué cambios trae esta copia del proyecto** (paso 0). Después:
- completa o rehaz lo que falte, siguiendo la especificación;
- verifícalo;
- sigue con los pendientes cuando el usuario lo pida.

## Copia unificada con GitHub (1 de diciembre de 2026)

Desde el 1 de diciembre hay **una sola versión**. La base es el repositorio
https://github.com/chronosedwin8/medienpassaburrido (rama `main`, commit `967e25a`, del 21 de noviembre),
que es lo publicado en el sitio. Encima se agregaron las solicitudes 19 a 25 de este documento.
- **Del repositorio:**
  - ingreso con Microsoft (`services/microsoft_sso.js`, variables `AZURE_*`, app de Azure «mediempassLucho»);
  - matrícula de Phidias (`services/phidias.js`, `services/student_directory.js`, `/admin/phidias`);
  - actividades asignadas (`services/assignments.js`, `/teacher/assignments`, `migrations/003_activity_assignments.sql`);
  - `DESPLIEGUE.md`.
- **Donde las dos copias hicieron lo mismo, quedó la versión del repositorio:**
  - Reto 0 sencillo;
  - retos de Primaria;
  - avance del Reto 0;
  - retroalimentación;
  - retos siempre disponibles;
  - ingreso con Microsoft.
- **Sobre esa versión se aplicaron:**
  - las banderas y el título del Reto 0 en su idioma (18);
  - el panel 2 con el «Este soy yo» anterior (19);
  - el aviso del nivel 2 (22);
  - el duplicado de retos (21);
  - el plan de acción (23);
  - Indicadores (24);
  - el registro de docentes (25).
- **Ya no aplican:**
  - la 20: en el repositorio la misión se guarda sola, tarjeta por tarjeta;
  - la 26: se usa el ingreso con Microsoft del repositorio.
- **Respaldo de la copia anterior:** `despliegue/respaldo_copia_local_antes_de_github_2026-12-01.tgz`.
- **Pruebas:** `npm test` tiene 13 grupos, con los del repositorio (`sso_phidias_assignments`) y los de esta copia.

## Contexto

- **Stack:**
  - Node.js y Express 5, con vistas EJS y cookies firmadas.
  - Supabase con clave anon. Las tablas `students`, `activity_responses`, `teachers` y `multimedia_products` se leen con `supabaseClient.js`.
  - Pruebas: `npm test`, con 9 grupos. Para las pruebas en navegador se usa Puppeteer, que está en `node_modules`.
- **Sitio de los estudiantes:** https://medienpass.panel.fundales.com, en CapRover con nginx.
  - Se despliega con `Dockerfile` y `captain-definition` de la raíz.
  - Al 20 de noviembre, la versión publicada era una de entre el 7 y el 12 de noviembre.
  - El equipo local sirve para desarrollo y pruebas, en el puerto 3000.
- **Datos al 20 de noviembre:**
  - 1.194 estudiantes: 1.061 activos (817 de K3 a K12) y 133 en «sinact», que son los que no están en la matrícula actual.
  - Las clases son PK1-3, KIN1-3, KKP, y K1A a K12C. Algunas se importaron sin K («5C»).
- **Tablas:**
  - **`students`:** `id`, `username`, `class_name`, `created_at`, `full_name`, `student_code`. En las clases K, `username` es el código.
  - **`activity_responses`:** `id`, `student_id`, `activity_id` (`profile` es el Reto 0; `reto{N}_{materia}` son los retos 1 a 6), `data` (JSON con las respuestas), `updated_at`, `created_at`, `period`, `school_year`.
- **Calificación (`services/reto_result.js`):**
  - **Retos 1 a 6, por pregunta:** una respuesta correcta da 3 estrellas, y 2 más si la explicación es coherente.
    - Una respuesta incorrecta con explicación coherente da 3; sin ella, 0.
    - La explicación es coherente con al menos 40 caracteres y 8 palabras, y si al menos la mitad de las palabras son distintas.
  - **Para ganar:** se necesita el 80 %.
  - **Reto 0:** 10 preguntas de evaluación por materia.
- **Identificadores de las preguntas:** `r{reto}_{materia}_k{grado}_q{n}`. El campo de explicación es `…_explain`. La respuesta guardada es la posición de la opción (0, 1 o 2).
- **Usuario:**
  - Es el desarrollador, perfil admin.
  - Escribe mensajes cortos, a veces en mayúsculas («VERIFICA», «CORRIJE KLASSE 5A»).
  - Prefiere ir «corrigiendo en la marcha».

## Reglas obligatorias

1. **Idioma:** responde siempre en español.
2. **Supabase:**
   - No borres datos.
   - No escribas sin un pedido explícito del usuario.
   - Antes de cualquier escritura autorizada, guarda en `data/` un JSON con el estado anterior y el motivo. Ejemplos: `data/student_fixes_2026-11-19.json` y `data/teacher_subjects_backup_2026-11-08.json`.
3. **`.env`:** no muestres su contenido; tiene las claves.
4. **Pruebas contra el sitio publicado:**
   - Solo puedes hacer GET y `POST /login`, que solo crea la cookie.
   - En el navegador, aborta cualquier otra petición que no sea GET.
5. **Publicación:** no publiques en CapRover ni pidas credenciales por tu cuenta. Publica el usuario.
6. **Confirmación:** confirma antes de cualquier acción irreversible o que salga del equipo.
7. **Preguntas de los retos:** en cualquier cambio de preguntas conserva:
   - los identificadores;
   - la subcompetencia KMK;
   - la pregunta de IA de cada reto;
   - la **posición de la respuesta correcta**.

   Así, lo ya respondido se califica igual. Las posiciones están en `test/fixtures/legacy_correct_positions.json`.
8. **Repeticiones:** dos materias nunca repiten un enunciado ni un grupo de opciones (`npm test` lo comprueba).
9. **Al cerrar cada cambio:**
   - `npm test` debe pasar;
   - prueba en el navegador lo que vea el estudiante;
   - actualiza el README y la guía (`public/js/i18n-manuales.js`, en DE/EN/ES).
10. **Textos de la interfaz:** van en `public/js/i18n.js` (estudiantes), `i18n-admin.js` e `i18n-docentes.js`, siempre en los 3 idiomas.

## Paso 0 · Comprobar el estado de esta copia

Ejecuta `npm install` y luego `npm test`. Después revisa estas marcas:

| Cambio | Marca en el código |
|---|---|
| Avance del Reto 0 (solicitud 1) | existe `services/reto0_progress.js` |
| Reto 0 sencillo K3-K5 (2) | `data_reto0_quiz.js` exporta `isSimpleGrade` |
| Retos de Primaria K3-K6 (3) | existe `data_questions_primary.js` y `data_questions.js` llama a `primaryQuestion` |
| Ingreso corregido (4) | `server.js` tiene `findStudentForLogin` y `getLoginClasses`; `services/class_levels.js` tiene `loginClassName` y `classNameVariants` |
| Inicio liviano (4) | `views/index.ejs` tiene `slimActivity`; `server.js` usa `compression` |
| Sin «sinact» en el ingreso (11) | `getLoginClasses` filtra con `classLevels.classInfo` |
| Retroalimentación (14 y 15) | `views/activity.ejs` tiene `quiz-card` y `renderQuizFeedback`; `i18n.js` tiene claves `est_quiz_*` |
| Retos siempre disponibles (16) | `views/index.ejs` tiene `showAllRetos` y no tiene `id="retoCombo"` |
| «Este soy yo» en alemán e inglés (18) | `views/activity.ejs` tiene `reto0Flags` y `reto0BadgeTitle` |
| Panel 2 con el «Este soy yo» anterior (19) | `services/reto0_progress.js` exporta `LEGACY_PROFILE_FIELDS` |
| Misión que se guarda sola (20, del repositorio) | `views/activity.ejs` tiene `saveMissionState`; ya no hay botón «Guardar mi Misión» |
| Duplicar reto en otra Klasse (21) | `server.js` tiene `/api/instruments/duplicate`; `instrument-editor.js` tiene `openDuplicateDialog` |
| Aviso de respuestas faltantes en el nivel 2 (22) | `views/activity.ejs` tiene `panel2Status` y `updatePanel2Status` |
| Plan de acción 3.1 en KPIs (23) | existe `services/action_plan.js`; `server.js` tiene `/api/admin/action-plan`; `dashboard.ejs` tiene `plan-accion-card` |
| Docentes y capacitación, Estudiantes y retos (24) | existen `services/teacher_training.js` y `services/student_progress.js`; `dashboard.ejs` tiene `docentes-capacitacion-card` y `estudiantes-retos-card` |
| Solicitudes de registro y «Agregar docente» con materia (25) | existe `services/teacher_registration.js`; `dashboard.ejs` tiene `pendingTeachersBtn` y `dbTeacherSubjectField` |
| Ingreso con Microsoft (26, del repositorio) | `services/microsoft_sso.js` lee `AZURE_TENANT_ID`; existe `views/partials/ms-signin.ejs`; `server.js` tiene `/auth/microsoft/callback` |
| Reto 0 con 6 niveles (27) | `views/activity.ejs` tiene `id="panel-6"` y `kmk-question-num`; `services/reto0_progress.js` exporta `PANELS` (6) |
| Retos por tema del planificador (28) | existe `data_planner_topics.js`; `server.js` tiene `/api/topic-retos`; `instrument-editor.js` tiene `loadTopicIntoEditor` |
| Resumen de KPIs por perfil (29) | `dashboard.ejs` tiene `id="roleSummary"`; `server.js` tiene `/api/teacher/my-indicators` |
| Eliminar materias (30) | `services/subject_store.js` exporta `deleteSubject` y `restoreSubject` |
| Red local para una sala (31) | existe `despliegue/red_local_salon.ps1` |

Si todo está, no lo rehagas: verifícalo y sigue con los pendientes. Si falta algo, impleméntalo según la
especificación de abajo y dile al usuario qué faltaba.

**No repitas los cambios de datos (4, 6 y 12).** Ya están en Supabase y rigen para todos los equipos.

## Solicitudes de la semana (13 al 20 de noviembre de 2026)

### 13 de noviembre

**1. Avance del Reto 0.** Pedido: los botones de progreso no mostraban el avance, tampoco la misión 4.
- `services/reto0_progress.js` (`reto0ProgressBySubject`) cuenta los 5 paneles con lo guardado:
  1. avatar;
  2. datos personales y las 4 preguntas de la materia;
  3. profesores guardados con su botón (`r0_teachers`);
  4. misión: las tarjetas exploradas se guardan en `r0m_<materia>`; el panel cuenta con todas exploradas o con la evaluación presentada;
  5. evaluación ganada.
- Los botones 1 a 5, la barra y el botón del Reto 0 en el inicio usan ese cálculo. La misión vuelve al abrir la página; antes volvía a 0 XP.
- Prueba: `verifyReto0Progress` en `test/verify_features.test.js`.
- Estado: hecho, sin publicar.

**2. Reto 0 sencillo.** Pedido: Klasse 4 con terminología sencilla, y en Tecnología herramientas como Word y Microsoft 365.
- Se hizo para K3, K4 y K5: `isSimpleGrade` en `data_reto0_quiz.js`, y `reto0ForGrade` en `server.js` la elige.
- Las tarjetas, las competencias, su parte de IA y algunas preguntas usan frases cortas.
- En Tecnología: Word, PowerPoint, OneNote, Teams, OneDrive y codeSpark.
- Mismas preguntas, mismos identificadores y la respuesta correcta en el mismo lugar.
- Prueba: `testPrimarySimpleReto0`. Estado: hecho, sin publicar.

**3. Retos 1 a 6 más sencillos.** Pedido: «reajusta todos los retos a temáticas más sencillas respetando los niveles cognitivos K4 a K6, incrementando poco a poco la dificultad; de ahí en adelante deja igual». El 20 de noviembre agregó: «inicia desde Klasse 3».
- **Archivo `data_questions_primary.js`:**
  - **`PRIMARY_PACKS[materia]`:** tema, trabajo, programa y app para niños de 8 a 12 años, en es/de/en. En alemán, el tema va en nominativo entre „…“ y el trabajo en acusativo.
  - **Materias nuevas:** paquete general con su nombre.
  - **`PRIMARY_TEMPLATES[reto][pregunta] = Q(posiciónCorrecta, basic, plus)`:**
    - `basic` es para K3 y K4: situaciones de todos los días, frases cortas.
    - `plus` es para K5 y K6: nombra el concepto (fuente confiable, netiqueta, phishing, huella digital, burbuja de filtro).
    - Cada versión devuelve `{ label, options[3], hint }`. `hint` es la explicación del porqué.
- **`generateEvidenceForReto` (`data_questions.js`):** usa `primaryQuestion` en los grados 3 a 6 para **todas** las materias, también Tecnología y Deportes. De K7 a K12 siguen la plantilla común y las preguntas propias de Tecnología y Deportes, sin cambios.
- **Repeticiones:** cada pregunta nombra la materia, su tema o su trabajo en el enunciado y en al menos una opción, para que ninguna materia repita.
- **Posición correcta y KMK (no cambiar), por reto:**

  | Reto | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 |
  |---|---|---|---|---|---|---|
  | 1 | 0 · 1.1 | 1 · 1.2 | 1 · 1.3 | 0 · 1.2 | 0 · 1.1 IA | 1 · 1.2 |
  | 2 | 1 · 2.1 | 1 · 2.2 | 0 · 2.4 | 0 · 2.3 | 1 · 2.4 IA | 1 · 2.5 |
  | 3 | 0 · 3.1 | 1 · 3.1 | 1 · 3.3 IA | 0 · 3.2 | 0 · 3.3 | 1 · 3.2 |
  | 4 | 1 · 4.1 | 1 · 4.1 | 0 · 4.2 IA | 0 · 4.2 | 1 · 4.3 | 0 · 4.1 |
  | 5 | 1 · 5.1 | 1 · 5.1 | 0 · 5.5 | 1 · 5.3 IA | 1 · 5.2 | 1 · 5.4 |
  | 6 | 1 · 6.1 | 0 · 6.2 | 1 · 6.2 IA | 0 · 6.2 | 0 · 6.1 | 1 · 6.2 |

- **«Misión OASIS» (Ready Player One):** Tecnología la tiene en los retos 1 a 3. En K3 a K6 no se muestra (`server.js`, `getActivitiesForClass` borra `theme`).
- **Prueba `testPrimaryRetos`:** mismos identificadores, KMK, IA y posición; K3 igual a K4 y K5 igual a K6; K3 distinto de K5, y K5 distinto de K7; K12 igual a K7.
- **Comprobación con lo guardado:** las 56 respuestas de retos de Supabase se calificaron antes y después, y ninguna cambió.
  - La versión anterior se reconstruye con `evidence_k7` cambiando `_k7_` por `_k{grado}_`.
  - Se compara con `retoResult`.
- Estado: hecho, sin publicar.

### 19 de noviembre · ingreso de los estudiantes

**4. K5C no podía entrar.** Las capturas mostraban «Klasse 5C» + 3253 → «Código no encontrado en esta clase».
- **Causa:** la lista salía de los `class_name` de Supabase, y un registro mal importado creaba «Klasse 5C» junto a «Klasse K5C».
- **Datos (autorizados, ya hechos, no repetir):**
  - María Paula Lambraño quedó en K5C con el código y usuario 3944. Antes no tenía código y el número estaba dentro del nombre.
  - Felix Herrera Pfeiffer quedó en K5B, Niko Herrera Pfeiffer en K3A y Benjamin Siebzehnruebl en K5A.
  - Copia del estado anterior: `data/student_fixes_2026-11-19.json`.
- **Código (sin publicar):**
  - **`services/class_levels.js`:** `loginClassName` convierte "5C" en "K5C". `classNameVariants` devuelve ["K5C", "5C"].
  - **`server.js`:**
    - `getLoginClasses` da una opción por clase, en orden natural.
    - `findStudentForLogin` busca la clase con y sin K y el código exacto. Si hay dos registros, gana el de la clase con K. El usuario se compara en minúsculas.
    - Lo usan `GET /login`, `/api/student/code/:className/:code` y `POST /login`.
  - **`views/index.ejs` y `server.js`:** el inicio liviano envía de cada reto solo `{ id, level, subject, fields }` (`slimActivity`). Antes enviaba todas las preguntas de todos los grados (9 MB). Además va comprimido con el paquete `compression`.
- **Pruebas:** asserts de `loginClassName` y `classNameVariants` en `test/indicators.test.js`.

**5. «Revisa este tipo de errores en general para que todos puedan entrar».**
- Se revisaron los 1.194 estudiantes, solo leyendo: clases fuera de formato, códigos vacíos, repetidos o con letras, y usuarios con espacios o mayúsculas.
- Con la versión publicada entraban 1.193. No entraba Ágata Moreno («sinact», código con letras).
- Otros 16 de «sinact» tienen letras en el código. No se consideran error.

**6. «CORRIJE KLASSE 5A».** El duplicado de Martín Londoño (id b804d4ae…, mismo código 3169 que su registro de K5A, id 95b2dd76…) pasó a «sinact». Está hecho, no repetir.

**7 a 9. Verificaciones.**
- **Sitio publicado:** entran los 1.061 estudiantes activos. El recorrido es: elegir la clase en la lista, `GET /api/student/code/<clase>/<código>`, `POST /login` y esperar un 302 a `/`.
- **Lista de K5C:** entran sus 25 estudiantes.
- **Código 3339:** no existe en Supabase ni en las matrículas. Falta que el usuario dé el nombre y la clase.
- **Forma de trabajo acordada:** cuando un estudiante no pueda entrar, el usuario envía código, nombre y clase, y se revisa en el sitio publicado.

### 20 de noviembre

**10. Publicar.**
- El paquete está en `despliegue/medienpass-caprover-2026-11-20.tar`, para CapRover › Deployment › Tarball.
- Para rehacerlo, desde la raíz:
  `tar -cf despliegue/medienpass-caprover-AAAA-MM-DD.tar --exclude node_modules --exclude .env --exclude .git --exclude .vscode --exclude despliegue --exclude scratch --exclude logs --exclude "*.log" --exclude "*.broken" --exclude test --exclude data/local_activity_responses.json --exclude data/pending_teachers.json --exclude "data/student_fixes_*" --exclude "data/*backup*" --exclude CAMBIOS_NOVIEMBRE_2026.md --exclude PROMPT_CLAUDE_EQUIPO_NUEVO.md -C . .`
  (estos dos documentos no van al servidor: tienen nombres de estudiantes)
- **Riesgo, avísalo siempre:** el paquete trae archivos que la app cambia mientras funciona:
  - `subject_config.json`, `level_config.json`, `class_teacher_config.json`;
  - `data/*.json` (roles, preguntas editadas por docentes);
  - `public/js/i18n*.js` (textos editados en «Textos e idiomas»).

  Si CapRover no los guarda en directorios persistentes, reemplazan lo configurado en línea. El usuario publicará junto con otros ajustes que tiene en el servidor.

**11. Quitar «Klasse sinact» de la lista de ingreso.** `getLoginClasses` solo deja las clases con nivel (`classLevels.classInfo`: PK, KIN, KKP, K1 a K12). Sin publicar.

**12. Reto 0 de Martín.** Se completaron 5 campos vacíos de su Reto 0 de K5A (`favorite_apps`, `digital_dreams`, `favorite_color`, `favorite_sport`, `favorite_subject`) con lo de su duplicado. Copia previa en `reto0_martin` de `data/student_fixes_2026-11-19.json`. Está hecho, no repetir.

**13. Revisar la base de datos de K3 a K12 «confirmando que la validación no falle».**
- Ingreso en el sitio publicado: 817 de 817.
- Calificación de lo guardado: sin cambios.
- No hay respuestas con el grado de otra clase ni valores fuera de las opciones.

**14. Retroalimentación en los retos 1 a 6 (`views/activity.ejs`).** Pedido: «enseña después que el estudiante seleccionó correcta o incorrecta explicando por qué; números grandes en cada test; imágenes de fondo alusivas, enfoque divertido».
- **Tarjeta:** cada pregunta evaluativa (radio con opción correcta, no visual) es una tarjeta `.form-group.quiz-card.quiz-reto-N` con:
  - un número grande (`.quiz-num`);
  - el color del reto (variables `--quiz` por reto);
  - dibujos de fondo (`.quiz-deco`). Salen de `app.locals.quizDecor(level, materia, n)` en `server.js`: el emoji de la materia (`picturesOf`) más 3 emojis de la competencia del reto, rotando por pregunta.
- **Al elegir:**
  - la **primera respuesta queda fija**: las demás opciones se desactivan;
  - la correcta se pinta en verde y la equivocada en rojo;
  - aparece `#quizfb_<id>` con «¡Correcto!» o «Esta vez no. La respuesta correcta es la b)» y «¿Por qué?» con `item.hint`.
  - El `hint` ya no se muestra antes de responder.
- **Funciones:** `renderQuizFeedback` se llama desde `recalculateInteractiveStars`, que corre al elegir, al escribir y al cargar lo guardado. `pickRadioOption` maneja el clic en el renglón de la opción.
- **Decisión de la sesión anterior, pendiente de confirmar:** que la primera respuesta quede fija. El usuario puede pedir quitarlo.

**15. Campo «¿por qué?» dividido en dos.** Pedido: «envía un mensaje que eso le dará más estrellas, pero divide en dos visiblemente: si respondió bien, cuántos XP ganó, y si no, 0, con una carita triste o alegre».
- La tarjeta `.quiz-explain-card` tiene dos lados (`.quiz-split`):
  - **Izquierda (`#quizxp_<id>`):** «Tu respuesta N», la carita (🤔 sin responder, 😀 correcta, 😢 incorrecta) y +3 XP o 0 XP, con su nota.
  - **Derecha:** el aviso «¡Una buena explicación te da más estrellas!», el campo de texto y el estado (`#quizex_<id>`):
    - «¡Explicación clara! +2 ⭐» si acertó, o +3 si no;
    - «Escribe una explicación completa… Llevas N palabras»;
    - «Por ahora 0 ⭐…».
- **Puntaje:** no cambia; son las reglas de `reto_result.js`.
- **Textos:**
  - Claves `est_quiz_*` en `public/js/i18n.js`, en DE/EN/ES.
  - La vista trae un respaldo en español (`qt(...)` en EJS y `QUIZ_FALLBACK` en el JS).
  - Al cambiar de idioma (evento `langchange`) se vuelven a escribir.

**16. Retos siempre disponibles y elegir solo la materia.** Pedido: «a veces no cargan los retos; garantiza que no ocurra».
- **Causa en el sitio publicado:**
  - la página de inicio pesaba 8,8 MB y tardaba de 6 a 37 segundos; mientras tanto, elegir la materia no hacía nada;
  - los retos solo salían tras elegirlos en un segundo combo (`#retoCombo`).
- **Inicio (`views/index.ejs`):**
  - Se quitó el segundo combo.
  - `showAllRetos(materia)` muestra en una cuadrícula (`#challengesContainer.all-retos`, con los contenedores en `display: contents`) el Reto 0 («Reto 0 · Este soy yo») y los retos 1 a 6.
  - `localStorage` y `sessionStorage` van con `safeStorage` (try/catch). Antes, si el navegador los bloqueaba, el script se detenía.
  - Los retos de Tecnología enlazan por `/activity/<año>/<id>`.
  - Las 4 actividades viejas `tech_*` no salen: `server.js` pasa `tecnologiaActivities: []` a la vista.
- **Servidor:**
  - `level_config.json` ya no bloquea retos: `visualStops` devuelve `locked: false`, y se quitó el bloqueo de la ruta `/`.
  - Una clase sin configuración de materias, o escrita sin K, tiene todas las materias habilitadas.
- **Panel:**
  - La tabla «Configuración de retos (niveles KMK)» se reemplazó por el aviso «Retos siempre disponibles» (claves `adm_retos_siempre_disponibles*` en `i18n-admin.js`).
  - Se quitó su JavaScript. La ruta `/api/admin/level-config` se conserva.
- **Prueba `verifyRetosAlwaysAvailable` (`test/verify_features.test.js`):**
  - el inicio de varias clases (incluidas K12C y "5A") muestra los 6 retos de las 11 materias, sin `retoCombo`;
  - 462 páginas de retos abren con 6 tarjetas;
  - la versión visual muestra 7 paradas sin candado, aunque la clase falte en la configuración.

**17. Listados.** Están en `CAMBIOS_NOVIEMBRE_2026.md`, que lista todos los cambios del 2 al 20 de noviembre, y en este archivo.

**18. Ajuste visual de «Este soy yo» (panel 2 del Reto 0) en Alemán e Inglés.** Pedido: «para las materias Alemán e Inglés las preguntas estarían en alemán, pero las respuestas en alemán bloquea la edición».
- **Revisión:** con un servidor local y en el sitio publicado (solo lectura) se pudo escribir en todos los campos de los paneles 2 y 3, en K4, K5 y K7. El bloqueo no se reprodujo; se le pidió al usuario el dispositivo, la clase y el campo donde ocurre.
- **Corregido en `views/activity.ejs`:**
  - El título del recuadro salía en español («Este soy yo - Reto 0 (Alemán)»). Ahora sale en el idioma de la página («Das bin ich - Reto 0 (Deutsch)», «This is me - Challenge 0 (English)») y cambia con DE | EN | ES (`data-lang-content`).
  - Las respuestas largas (`textarea`) decían «Escribe aquí...» fijo. Ahora usan `est_escribe_aqui`: «Schreib hier...» o «Write here...».
  - En Windows las banderas 🇩🇪 y 🇬🇧 salen como letras «DE» y «GB». En el recuadro y en la etiqueta de la materia de los paneles 4 y 5 ahora son banderas dibujadas en SVG (`reto0Flags`). Cada bandera inglesa lleva su propio id de recorte, y `subjectChip` es una función.
- **Prueba:** un escáner de textos en español en los paneles 1 a 5 y la evaluación (Alemán e Inglés, K4 y K7) ya no encuentra nada, salvo el nombre «Reto 0». `npm test` pasa.

### 24 de noviembre

**Aviso:** el 24 de noviembre el sitio publicado ya tenía una versión hecha en otro equipo, no la de esta copia. Por ejemplo, `applyReto0Progress` y la misión que se guardaba sola al tocar cada tarjeta, sin botón. Si tu copia es esa versión, aplica estas tres solicitudes sobre ella. No la reemplaces con otra copia sin que el usuario lo decida.

**19. Reto 0: el panel 2 («Este soy yo») no se marcaba como hecho aunque lo estaba.**
- **Causa:** 194 estudiantes llenaron el «Este soy yo» anterior, con 11 campos (`data.js › sharedProfile`): `name`, `class`, `favorite_sport`, `favorite_color`, `favorite_subject`, `devices`, `favorite_apps`, `tech_like`, `about_me`, `digital_dreams` y `digital_citizenship`. El panel 2 actual pide 5 datos y las 4 preguntas de la materia (`reto0_<materia>_q1` a `q4`), que ellos nunca vieron.
- **Arreglo (`services/reto0_progress.js`):** el panel 2 también cuenta como hecho, en todas las materias, si los 11 campos anteriores están llenos (`LEGACY_PROFILE_FIELDS`). Si solo están a medias, no cuenta.
- **Datos reales, solo lectura:** de 374 estudiantes de K3 a K12 con Reto 0, el panel 2 pasa de 163 a 272 marcados. No se cambió nada en la base de datos.
- **Prueba:** en `verifyReto0Progress` (`test/verify_features.test.js`).

**20. Botón de guardado en la misión del panel 4 («Misión importante»).** *Ya no aplica desde el 1-dic: en la versión del repositorio cada tarjeta se guarda sola (`saveMissionState`). Queda la descripción como historia.*
- **Esta copia ya tenía** «Guardar mi Misión y Continuar» (`saveProfileModule(4)`, campo `r0m_<materia>`). La versión publicada no lo tenía.
- **Agregado: estado junto al botón** (`#missionSaveStatus`):
  - «💾 Misión guardada: N de 15 tarjetas»;
  - «⚠️ Tienes N tarjetas nuevas sin guardar…»;
  - o la invitación a explorar.
- **Funcionamiento:**
  - Compara lo explorado con lo último cargado o guardado: `window.savedActivityValue`, que se actualiza en `markSaved`.
  - Cambia de idioma con DE | EN | ES. Las claves son `est_mision_*` en `i18n.js`.
  - Al salir con tarjetas sin guardar, el navegador avisa (`beforeunload`).

**21. «Duplicar reto en otra Klasse» en «Configura tus Retos del 0 al 6».**
- **Botones:**
  - en la barra lateral (`#btnDuplicateInstrument`, `views/partials/instruments-sidebar.ejs`);
  - al final de la hoja del Reto 0 y de los retos 1 a 6 (`duplicateButtonHtml` en `views/teacher/student-preview.ejs`).
- **Cuadro (`openDuplicateDialog` en `public/js/instrument-editor.js`):**
  - Casillas de las Klassen: 2 a 12 en los retos 1 a 6, y 3 a 12 en el Reto 0, sin la actual. Incluye «Seleccionar todas».
  - Avisa cuáles «ya tienen preguntas editadas: se reemplazan» (`GET /api/instruments/edited?subject=&reto=`).
  - Si hay cambios sin guardar, pide guardar primero.
- **Servidor (`POST /api/instruments/duplicate`):**
  - Mismos permisos que Guardar: la materia propia, o cualquiera para coordinador, directivo y desarrollador.
  - Valida todas las Klassen antes de escribir; si una falla, no copia a ninguna.
  - **Reutiliza, posición por posición, los ids que cada Klasse ya tenía** (`currentQuestionIds`). Así las respuestas guardadas siguen contando; con ids nuevos, esos retos quedarían sin hacer.
- **Prueba (`verifyDuplicate` en `test/teacher_editor.test.js`):** un estudiante de K7 que ya ganó el Reto 1 lo sigue teniendo ganado (30 de 35) después de copiar el de K5 con una pregunta más.
- **Textos:** claves `doc_inst_duplicar_reto` y `doc_inst_js_dup_*` en `i18n-docentes.js`; manual `man_g_doc_modo_estudiante_3`.

### 30 de noviembre

**22. Pruebas de rigor del nivel 2 del Reto 0 («no guardaba»).**
- **Revisión en el sitio publicado y en Supabase, solo lectura:**
  - Los guardados sí llegan. Hay 256 guardados del Reto 0 desde el 18 de noviembre, y lo que muestra el sitio es igual a lo que hay en Supabase en los 574 casos de estudiante × materia revisados.
  - El sitio marca bien a los 277 que tienen los 9 campos. No marca a los 131 que completaron el «Este soy yo» anterior; eso se arregla con la solicitud 19.
  - A 29 estudiantes les faltan entre 1 y 3 preguntas de la materia, y la que falta no es siempre la misma. Son respuestas vacías, no un campo que falle.
- **Causa de la impresión «no guardaba»:** el botón guardaba, decía «Módulo 2 guardado» y pasaba al panel 3, aunque faltaran respuestas. El nivel quedaba sin ✓ y nada explicaba por qué.
- **Arreglo en `views/activity.ejs`:**
  - Junto al botón aparece `#panel2Status`: «Te faltan N de 9 respuestas…», «Ya respondiste todo: pulsa Guardar…» o «✅ Nivel 2 completo y guardado». Se actualiza al escribir.
  - Si al guardar faltan respuestas: guarda lo escrito, muestra un aviso naranja (`toast-warning`), marca los campos vacíos en amarillo (`.field-missing`, `aria-invalid`), lleva al primero y no pasa al panel 3.
  - Un campo con solo espacios cuenta como vacío.
  - Textos: `est_r0_panel2_*` en `i18n.js`.
- **Pruebas:** un script de navegador hizo 22 comprobaciones y todas pasaron:
  - guardar a medias y completo, y recargar;
  - comillas, `<b>`, emoji y ñ;
  - cambiar a Alemán;
  - el formato anterior;
  - K4 en alemán;
  - avatar y misión que no se borran;
  - dos guardados seguidos.

  En `npm test` se agregó una comprobación en `verifyReto0Progress`.

**23. Plan de acción · Objetivo SMART 3.1 en Indicadores › KPIs.** Debajo de los tres indicadores institucionales, una tarjeta con los 9 indicadores del plan (competencias en medios en idiomas, K3 a K9).
- **Automáticos** (`services/action_plan.js`, `computePlan`):
  - **2.** Coordinadores con al menos una consulta a los informes del panel en el periodo, sobre las cuentas con perfil coordinador (`data/teacher_roles.json`). Cada consulta de un coordinador a una ruta con permiso `reports` queda anotada, una por día (`noteCoordinatorFollowUp` en `allow()`).
  - **5.** Estudiantes de K3 a K9 con un vínculo de evidencia válido en el año escolar (`multimedia_products`), meta 80 %.
  - **7.** Cursos de Alemán, Inglés y Español de K3 a K9 «En desarrollo» en Docentes y cursos (con las respuestas del año), meta 100 %.
  - **8.** Participantes (algún reto guardado en el año) con un vínculo de evidencia en el periodo actual, meta 100 %; aparte, cuántos son de Class Notebook u OneNote.
  - **9.** Docentes de Preescolar y Primaria capacitados en KMK, sin los exentos, meta 70 %.
- **Manuales** (los tres perfiles, permiso `plan`): **1** (guía publicada Sí/No + clases observadas, meta 70 %), **3** (capacitación de jefes de área realizada Sí/No + asistencia), **4** y **6** (x de y). Cualquier indicador admite nota, fecha y enlace.
- **Periodos** (solo el desarrollador): hasta 6 por año. Sin periodos se mide el año completo, de agosto a julio.
- **Datos:** `data/action_plan.json` (`ACTION_PLAN_FILE`), por año escolar: `manual`, `periods` y `followUps`. No hay tablas nuevas en Supabase. `test/isolate.js` lleva las pruebas a un archivo temporal.
- **Rutas:** `GET /api/admin/action-plan?year=`, `POST /api/admin/action-plan/:id`, `POST /api/admin/action-plan/periods`.
- **Textos:** claves `adm_plan_*` en `i18n-admin.js`; guía `man_g_coo_indicadores_5` y `_6`; manual técnico `man_t_indicadores_7`.
- **Pruebas:** `test/action_plan.test.js` (en `npm test`). Además, un script de navegador con datos reales en solo lectura hizo 12 comprobaciones (computador, celular y alemán) y todas pasaron.
- **Cifras reales del 30-nov:** 2 → 0 % (aún no había consultas anotadas), 5 → 1 de 609, 7 → 46 de 83 (55 %), 8 → 1 de 399, 9 → 5 de 41 (12 %).

**24. Indicadores más claros, fase 1 de 4.** El plan completo está en la memoria `indicadores-reorganizacion-2026-11-30`. Cada sección nueva empieza con «¿Para qué sirve?» (`.ind-purpose`) y tarjetas de resumen (`.ind-tile`).
- **Docentes y capacitación** (`#indicadores/docentes_capacitacion`, reemplaza «Capacitación KMK»):
  - Datos: `GET /api/admin/teacher-training`, que se calcula en `services/teacher_training.js`.
  - Tarjetas: capacitados frente a la meta del 70 %, sin capacitación, cuántos faltan para la meta y exentos.
  - Pestañas: sin capacitación (con sus cursos y si ya presentó el test), con capacitación (fecha y puntaje), exentos, por asignatura y el quiz (solo el desarrollador).
  - El porcentaje es el mismo del indicador a.
  - Inicio › Docentes pendientes queda como resumen con «Ver la lista completa».
- **Estudiantes y retos** (`#indicadores/estudiantes_retos`, reemplaza «Avance retos»):
  - Datos: `GET /api/admin/student-progress?year=&class=&subject=`, que se calcula en `services/student_progress.js`.
  - Por clase: barras R0 a R6 más las columnas b y c; con «Todas», retos ganados de 7 por materia.
  - Por estudiante: una barra con el puntaje de cada reto (verde ganado, ámbar en curso) y «x de 7».
  - Al hacer clic en un estudiante se ve su detalle en todas las materias.
  - Una persona por código; no se envían códigos.
- **Enlaces viejos:** `#indicadores/kmk` y `#indicadores/avance` llevan a las secciones nuevas (`SECTION_ALIASES`).
- **Prueba:** `test/indicator_spaces.test.js`.
- **Pendiente:** fases 2 a 4. Son Resumen de metas, Cursos y docentes con tarjetas, Evidencias, retirar Matriz, Grupos y PSP, gráficos de Inicio, el plan automático 1, 3, 4 y 6, y los periodos en Año escolar.

**25. Solicitudes de registro de docentes y «Agregar docente» con materia.**
- **Problemas que había:**
  - La solicitud guardaba el correo tal como se escribió, pero el ingreso docente lo busca en minúsculas. Un docente aprobado con mayúsculas en el correo no podía entrar.
  - Al aprobar no se revisaba la respuesta de Supabase: decía «aprobado e insertado» y borraba la solicitud aunque no se hubiera guardado nada.
  - El botón estaba escondido en el editor de base de datos.
  - «Agregar nuevo» dejaba la materia vacía.
- **Arreglo:**
  - `services/teacher_registration.js` (`normalizeTeacher`): correo en minúsculas, con @colegioaleman.edu.co si falta; documento sin espacios; materia de la lista.
  - El registro avisa si el docente ya existe.
  - Al aprobar, se busca por documento o correo y se crea con id `teacher_<correo>` o se actualiza el que ya existe. Si Supabase no lo acepta, la solicitud sigue pendiente y se dice el motivo.
  - En Docentes registrados hay botones «Solicitudes de registro (N)» y «Agregar docente» (solo el desarrollador).
  - Los formularios de agregar y editar tienen el combo de materia (`dbTeacherSubjectField`), y el rol se guarda después del docente.
- **Paquete:** el comando del tar excluye `data/pending_teachers.json`, para no borrar las solicitudes que ya estén en el servidor al publicar.
- **Prueba:** `test/teacher_registration.test.js`.

### 1 de diciembre

**26. Ingreso con Microsoft.** Se hizo en esta copia con variables `MS_*`, pero el 1-dic se cambió por el
del repositorio, que ya funciona en el sitio desde el 21-nov:
- **Archivos:** `services/microsoft_sso.js` y `views/partials/ms-signin.ejs`.
- **Rutas:** `/auth/microsoft?as=student|teacher|admin[&perfil=…]` y `/auth/microsoft/callback`.
- **Variables:** `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` y `APP_BASE_URL` (ver `DESPLIEGUE.md`).
- **Para probarlo en este equipo:** `despliegue\configurar_microsoft365.ps1` guarda esos datos en `.env` sin mostrarlos. La app de Azure debe tener la dirección de retorno `http://localhost:3000/auth/microsoft/callback`.

### 2 de diciembre

**27. Reto 0 con 6 niveles.** El nivel 2 «Este soy yo» deja solo los 5 datos personales. El nuevo nivel 3 es
«Preguntas por materia de las competencias KMK».
- **Preguntas:** las 4 de la materia, numeradas, cada una con su competencia (`SUBJECT_QUESTION_KMK` en `data_reto0.js`).
- **Niveles siguientes:** profesores (4), misión (5) y evaluación (6).
- **Avisos:** el nivel 3 tiene su propio aviso de respuestas faltantes (`#panel3Status`, claves `est_r0_panel3_*`).
- **Ids:** no cambian.
- **Corrección:** Tecnología, Matemáticas y MINT usan `reto0_tec_`, `reto0_mate_` y `reto0_mint_`, y antes su nivel nunca quedaba hecho. Ahora los ids salen de `subjectQuestionIds`.

**28. Retos por tema de los planificadores** (`data_planner_topics.js`). Piloto: Ciencias, primer periodo 2025-2026.
- **Temas:** 37, de K3 a K12, sacados de los planificadores del área.
- **Cómo se arman:** cada tema trae solo lo propio y las plantillas de siempre arman sus 36 preguntas. Se conservan:
  - los ids;
  - la subcompetencia KMK;
  - la pregunta de IA;
  - la posición de la respuesta correcta.
- **Uso en el editor:** en *Configura tus Retos* › 4, bloque «Retos por tema». El docente carga un tema en el reto elegido como cambios sin guardar, lo revisa y lo guarda.
- **Reto 0:** las preguntas por materia de Ciencias usan los temas de cada grado (`reto0SubjectQuestions`).
- **Plan para las demás materias:** `PLAN_RETOS_POR_PLANIFICADOR.md`.

**29. Resumen de KPIs por perfil.** Arriba de Indicadores › KPIs:
- **directivo:** metas a, b, c y plan 3.1;
- **coordinador:** docentes sin capacitación, clases para acompañar, evidencias y lo que le toca registrar en el plan;
- **desarrollador:** lo del directivo, más las solicitudes de registro;
- **todos:** la tabla «¿Quién mira qué?».

El docente ve «Mis indicadores» en *Consulta los avances*: su capacitación, cuántos de sus estudiantes empezaron y los retos ganados por curso.

**30. Eliminar materias.** Solo el desarrollador. Es reversible: `deleted: true` en `data/subjects_config.json` y se restaura desde «Materias eliminadas». No se borra ningún dato.

**31. Red local para probar en una sala de 26 computadores.**
- **Script:** `despliegue/red_local_salon.ps1` muestra las direcciones (`http://REG-18:3000` o la IP) y revisa el cortafuegos.
- **Prueba de carga:** 26 ingresos a la vez respondieron en menos de 2 segundos.
- **Datos:** se guardan en la base de datos real.
- **Ingreso con Microsoft:** no funciona desde otros equipos por http.
- **Wi-Fi y cable:** si este equipo está en el Wi-Fi «ESTUDIANTES» y la sala va por cable, no se ven entre sí: hay que conectar este equipo por cable a la red de la sala o pedir a TI que abra el puerto 3000.

**32. Barra del Reto 0 dividida por niveles** (3-dic-2026). Pedido: «las barras de progreso deben subdividirse para garantizar que el estudiante gestionó los contenidos completos» (en «Este soy yo» y sus niveles).
- `reto0ProgressBySubject` devuelve además `parts`: `{ done, total }` por nivel (1/1 avatar, 3/5 datos, 2/4 preguntas, 1/1 profesores, tarjetas de la misión sobre 15, respuestas de la evaluación sobre las de la clase). `server.js › reto0ProgressFor` le pasa los ids de la evaluación de la clase.
- **Página del Reto 0:** 6 tramos con nombre y conteo; verde = nivel completo; clic = abre el nivel. La barra de la misión va dividida por diapositiva (clic = va a la diapositiva).
- **Inicio:** la tarjeta del Reto 0 muestra los 6 tramos.
- **Cambio de regla:** empezar la evaluación ya no da por hechos los profesores ni la misión; solo el Reto 0 ganado los cuenta.
- Prueba: `testReto0Progress` y la prueba HTTP en `test/sso_phidias_assignments.test.js`.

**33. Pasarela de actualización en GitHub** (3-dic-2026): https://github.com/lsteel72/MedienGordoPass (rama `main`, público). Es la fuente del código para siempre.
- **En un equipo nuevo:**
  1. `git clone https://github.com/lsteel72/MedienGordoPass.git`.
  2. `npm install`.
  3. Copia aparte el `.env` y `data/`: no están en el repositorio.
- **Para subir cambios:** `powershell -ExecutionPolicy Bypass -File despliegue\actualizar_github.ps1 "mensaje"`.
  - Trae lo último, revisa que no vayan datos ni claves, guarda y sube.
  - Con `-Probar` corre las pruebas; con `-SoloBajar` solo trae.
- **Nunca subir** `.env`, `data/` (salvo `challenge_tools_config.json` y `school_years.json`), respaldos `.tgz` ni scripts con correos reales: el repositorio es público.

## Pendientes

- **Publicar**, cuando el usuario lo indique: la copia unificada (repositorio + solicitudes 18, 19, 21, 22, 23, 24 y 25). Sigue `DESPLIEGUE.md`: respaldar antes el estado de producción y arma el paquete con el `data/` de producción.
  - Primero confirma qué hay en el servidor y si los archivos de estado están en directorios persistentes. `data/action_plan.json` también es un archivo de estado: guarda lo que se registre en el plan.
  - Después de publicar, verifica en el sitio:
    - la lista de clases (sin «5C» ni «sinact»);
    - el ingreso de una clase por grado;
    - el peso del inicio (unos 14 KB comprimido);
    - que al elegir la materia aparezcan los retos 0 a 6.
- **Código 3339:** falta saber de qué estudiante y de qué clase es.
- **Primera respuesta fija:** el usuario debe confirmarlo.
- **Metas de los indicadores** (70 %, 85 % y 85 %): están por confirmar.
- **Docentes:** 40 figuran como «Alemán» y 19 sin materia, sin evidencia. El mapeo de profesores solo cubre Primaria.
- **Correos:** faltan las credenciales de Microsoft Graph para enviar los correos de capacitación.
- **En este equipo:** si el usuario quiere la app local siempre encendida, usa los scripts de `despliegue/` (`servidor_windows.ps1`, `instalar_inicio_automatico.cmd`). Pide confirmación antes de configurar el inicio automático de Windows.
