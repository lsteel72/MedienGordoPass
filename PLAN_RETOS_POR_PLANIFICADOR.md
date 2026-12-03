# Plan: retos por tema a partir de los planificadores

Piloto hecho el 2 de diciembre de 2026 con **Ciencias, primer periodo 2025-2026**. Este plan sirve para llevar
lo mismo a las demás materias y periodos.

## Qué hace hoy el piloto

- **37 temas** de K3 a K12, tomados de los planificadores del primer periodo:
  - K3 a K7: Ciencias naturales;
  - K8 a K12: Biología (DSD, GS y LS) y Química.
- **Cada tema tiene sus retos 1 a 6** (6 preguntas por reto, 36 por tema). Se arman con las mismas plantillas de siempre, así que se conservan:
  - el id de cada pregunta;
  - la subcompetencia KMK;
  - la pregunta de IA del reto;
  - la posición de la respuesta correcta.

  Por eso lo que ya respondieron los estudiantes se sigue calificando igual.
- **El docente elige el tema** en *Configura tus Retos del 0 al 6* › «4. Realiza los cambios en tus retos» › *Retos por tema (planificador)*:
  1. carga el tema en el reto elegido;
  2. lo revisa en modo edición;
  3. pulsa Guardar.

  Sin Guardar, los estudiantes no ven ningún cambio.
- **Reto 0:** las 4 *Preguntas por materia de las competencias KMK* de Ciencias usan los tres primeros temas de cada grado.
- **Dónde está:**
  - los temas, en `data_planner_topics.js`;
  - las pruebas, en `test/retos_por_tema.test.js`.

## Lo que necesito por materia (adjuntos)

| Qué | Detalle |
|---|---|
| Planificadores | Los `.docx` de cada grado (K3 a K12) y del periodo que se quiere cargar. Del primer periodo basta. |
| Materia y periodo | El nombre de la carpeta o del archivo debe decir el grado y el periodo, como en la carpeta de Ciencias. |
| Docente que valida | Una persona por materia que revise los temas y las preguntas en el editor antes de que lleguen a los estudiantes. |
| Idioma de la clase | Si la materia se da en alemán, inglés o español. Las preguntas salen en los tres idiomas, pero el docente revisa primero el de su clase. |

K1 y K2 usan el Medienpass visual y no tienen retos de preguntas. Sus planificadores (Integradas) quedan para
una fase posterior.

## Pasos por materia

1. **Extraer los temas.** De cada planificador salen:
   - la unidad;
   - de 3 a 4 temas por grado y periodo, tomados de «Conceptos clave» y de los temas del plan de aprendizaje.
2. **Escribir lo propio de cada tema**, en español, alemán e inglés:
   - **K3 a K6:** tema, un trabajo de clase, un programa y una app.
   - **K7 a K12:**
     - tema;
     - nombre corto (para la carpeta);
     - una búsqueda;
     - un hecho comprobable;
     - un término difícil;
     - un titular falso;
     - una pregunta de debate.
   - Lo demás (informe, datos, video, producto…) se arma con el tema.
3. **Cargarlos** en `data_planner_topics.js` con `subject` (id de la materia) y `period`.
4. **Probar** con `npm test`. La prueba comprueba los ids, la competencia KMK, la pregunta de IA, la posición de la respuesta correcta, los tres idiomas y que no queden huecos.
5. **Validar con el docente** de la materia en el editor (modo edición). Se corrige lo que haga falta.
6. **Publicar** según `DESPLIEGUE.md` y avisar a los docentes que ya pueden elegir sus temas.

Tiempo aproximado: medio día por materia y periodo, más la revisión del docente.

## Orden propuesto

| Fase | Materias | Por qué |
|---|---|---|
| 1 | Ciencias: validación del piloto con los docentes del área | Ajustar el formato antes de repetirlo |
| 2 | Ciencias, segundo periodo | Los planificadores ya están en la carpeta descargada |
| 3 | Alemán, Inglés y Español | Son las del plan de acción 3.1 (K3 a K9) |
| 4 | Matemáticas, Individuos y sociedades, Tecnología, MINT | |
| 5 | Música, Arte y Deportes | |

## Límites a tener en cuenta

- **Qué evalúan los retos.** Los retos miden competencias digitales (KMK), no el contenido de la materia. El tema da el contexto de cada pregunta («Preparas un trabajo sobre los modelos atómicos…»), pero lo que se evalúa sigue siendo buscar, comunicar, producir, protegerse, resolver y analizar.
- **Preguntas generales.** Cerca del 4 % de las preguntas de la plantilla son generales y no nombran el tema; por ejemplo, las de contraseñas.
- **Las preguntas cargadas son el punto de partida.** El docente puede cambiar enunciados y opciones. Si cambia la respuesta correcta de una pregunta que ya existía, el editor avisa que esas respuestas se recalifican.
