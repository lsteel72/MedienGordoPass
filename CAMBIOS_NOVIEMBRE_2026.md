# Cambios del Medienpass · 2 al 20 de noviembre de 2026

Lista de los cambios pedidos y hechos en estos días, con su estado al 20 de noviembre. Lo verifiqué en
medienpass.panel.fundales.com entrando como estudiante, solo leyendo.

**Estados**
- **Publicado:** ya está en el sitio de los estudiantes.
- **En la base de datos:** corrección hecha en Supabase; ya rige en el sitio.
- **Sin publicar:** hecho y probado en el equipo REG-18; va en el paquete
  `despliegue/medienpass-caprover-2026-11-20.tar`.

---

## 2 de noviembre · Panel administrativo y portal docente (Publicado)

1. **Configuración de asignaturas por Klasse reparada.** La tabla estaba tapada por un bloque gris.
2. **Docentes editables en pantalla.** La materia se elige en un combo con las materias actuales.
3. **«AVANCE RETOS».**
   - Reemplazó el indicador del Reto 0.
   - Muestra los retos 0 a 6 con filtro por materia.
4. **Mapeo de profesores editable.** Se quitaron los registros repetidos del docente de Alemán.
5. **Solicitudes de registro docente.** Ahora muestran la lista de materias.
6. **Menú «Materias».** Junto a Estudiantes, Docentes y Configuración. Permite editar, activar y desactivar materias.
7. **Certificados con escudo.** Llevan el escudo del colegio con fondo blanco.
8. **Nombres del portal docente.**
   - «Monitoreo de alumnos» pasó a «Configura tus Retos del 0 al 6».
   - «Modalidad y PDF» pasó a «Configura tus Retos del 1 al 6».
9. **Editor de retos del docente.**
   - Solo tiene el modo editable, por materia, con énfasis en la competencia KMK de cada reto.
   - Se quitaron «Subir PDF» y «Formato CSV IA».
   - Lo que el docente edita llega a sus estudiantes.

## 7 de noviembre (Publicado)

10. **Indicadores institucionales por segmento.** Segmentos: Preescolar (PK, KIN, K1), Primaria (K2 a K6) y Secundaria (K7 a K12).
    - **Indicadores:**
      - docentes capacitados;
      - estudiantes con al menos 3 retos ganados;
      - estudiantes con vínculo de evidencia.
    - **Reto ganado:** con el 80 % o más. Cuentan números de reto distintos (1 a 6) en cualquier materia; el Reto 0 no cuenta.
    - **Metas propuestas:** 70 %, 85 % y 85 %. Están pendientes de confirmar.
11. **Medienpass visual para PK, KIN, K1 y K2.** Tres preguntas con dibujos por reto y nada que escribir.
12. **Retos de K3 a K12 propios de cada materia.**
    - Ninguna materia repite enunciados ni opciones.
    - La respuesta correcta conserva su posición.
13. **Capacitación docente y test KMK.**
    - El test tiene 12 preguntas y se aprueba con el 75 %.
    - La capacitación y el Reto 0 se rediseñaron sin cambiar su contenido.
14. **Botón AYUDA y correos de capacitación.**
    - AYUDA está en las páginas de estudiantes y docentes, con un módulo en el panel.
    - El módulo de correos para docentes usa Microsoft Graph. Para enviar faltan las credenciales de TI del colegio.
    - El libreto (5 correos, guion de 7 videos y segmento AYUDA) está en https://claude.ai/artifact/SrRxEC4FYmeGtB1kko2uYe.
15. **Perfiles del panel administrativo.** El ingreso pregunta «¿Soy coordinador?», «¿Soy directivo?» o «¿Soy desarrollador?».
    - **Desarrollador:** el rol «admin» es lo mismo que desarrollador y tiene todo.
    - **Directivo y coordinador:** ven informes, «Docentes y cursos», certificados y listas de solo lectura, sin códigos de estudiantes ni documentos de docentes.
16. **Rediseño al estilo de colegioaleman.edu.co.**
    - Lleva el logo oficial, los colores del colegio y la franja Alemania-Colombia.
    - El nombre del estudiante siempre está visible en la barra negra. Antes saludaba con el código.
17. **Año escolar.**
    - Solo lo configura el desarrollador, en Administración › Año escolar, y se pueden agregar años.
    - El estudiante ya no elige el año: sus respuestas se guardan en el año en curso.
18. **Certificado del estudiante.**
    - El cuadro aparece solo cuando gana los retos 0 a 6 de una materia, y es el certificado de la materia completa.
    - Solo entonces se acepta el correo institucional.
19. **Tecnología.**
    - Los retos 1 a 6 se ambientan en Ozaria, CodeCombat, codeSpark, OneNote, Teams, Minecraft Education y BookStudio, mezclados en cada reto.
    - Los retos 1 a 3 tienen la temática de Ready Player One («Misión OASIS»).
20. **Competencia de cada pregunta.** Cada pregunta muestra la competencia que trabaja, por ejemplo «KMK 1.1 · Buscar y filtrar».

## 8 de noviembre (Publicado, salvo el punto 34)

21. **Reto 0 editable por el docente desde la pregunta 10.** Las preguntas 1 a 9 son fijas. Aplica de K3 a K12.
22. **Materia nueva: Deportes 🏅.**
    - Está habilitada en las 51 clases.
    - Trata natación, polimotor, voleibol, baloncesto y atletismo.
23. **Alemán e Inglés en su idioma.** Se abren en alemán o en inglés; los botones DE | EN | ES lo cambian.
24. **Bitácora de novedades eliminada.**
    - La tabla no se podía crear en Supabase.
    - `/teacher/bitacora` lleva a Capacitación.
25. **Menú del docente.**
    - «Configura tus Retos del 0 al 6» reúne la vista del estudiante y el editor.
    - «Consulta los avances» tiene un combo de Klassen.
26. **IA en todos los retos, sin cambiar las 6 competencias KMK.**
    - Cada competencia tiene su dimensión de IA.
    - Cada reto tiene una pregunta de IA por materia, marcada «🤖 IA». En el Reto 0 es la pregunta 10.
27. **Capacitación con colores de bandera.** Las competencias 1 a 3 usan los colores de Alemania y las 4 a 6 los de Colombia.
28. **Lector inmersivo propio.**
    - Usa la voz del dispositivo.
    - Permite agrandar la letra, usar una regla de lectura y ver el texto en otro idioma.
29. **Asignatura del docente como base de los informes.**
    - Está en Mapeo › «Asignatura de cada docente».
    - Es editable y trae la columna «Según el mapeo».
30. **Excepciones de la capacitación KMK.**
    - Solo las da el desarrollador.
    - Los exentos no cuentan en el indicador ni reciben recordatorios.
31. **Materias nuevas desde Administración › Materias.** Reciben contenido general con su nombre.
32. **Organización del panel.**
    - Menú a la izquierda.
    - «Estudiantes sin empezar el Medienpass», por clase.
33. **Certificados apaisados de estudiantes y docentes.** Las firmas son «Mg. Luis Carlos Acero · Coordinación» y «Dir. Hellman Vallejo · Dirección PSP».
34. **Materia de los docentes corregida (en la base de datos).**
    - Se corrigió a 27 docentes que figuraban como Alemán, usando el Excel de Primaria y el Reto 0.
    - El respaldo está en `data/teacher_subjects_backup_2026-11-08.json` y el registro en `data/teacher_subject_changes.json`.
    - Quedan sin evidencia 40 docentes como «Alemán» y 19 sin materia.

## Antes del 19 de noviembre (Sin publicar, salvo el punto 37)

35. **Avance del Reto 0.** Los botones 1 a 5 y la barra muestran lo guardado, también la misión del panel 4, que antes volvía a 0 XP.
36. **Reto 0 sencillo para K3, K4 y K5.**
    - Las tarjetas y las preguntas usan palabras de su edad.
    - Son las mismas preguntas y respuestas, así que lo ya respondido se califica igual.
37. **App en el equipo REG-18 (solo local).** Se reinicia sola si se cae (`despliegue/servidor_windows.ps1`). El inicio automático con Windows no quedó configurado.

## 19 de noviembre · Ingreso de los estudiantes

38. **K5C no podía entrar (en la base de datos).**
    - **Causa:** la opción «Klasse 5C» salía de un registro mal importado y confundía a los estudiantes.
    - **Correcciones:**
      - María Paula Lambraño quedó en K5C con el código 3944;
      - Felix Herrera pasó a K5B, Niko Herrera a K3A y Benjamin Siebzehnruebl a K5A.
    - **Respaldo:** `data/student_fixes_2026-11-19.json`.
    - **Verificación:** entran los 25 estudiantes de la lista de K5C.
39. **«Klasse 5A» (en la base de datos).**
    - El registro duplicado de Martín Londoño pasó a «sinact».
    - El 20 de noviembre se completaron 5 datos de su Reto 0 de K5A con lo que había en el duplicado.
40. **Ingreso corregido (sin publicar).**
    - La lista ya no repite clases.
    - Busca la clase con o sin K, y un estudiante repetido entra con el registro de la clase con K.
    - El usuario se reconoce aunque esté escrito con mayúsculas.
41. **Página de inicio liviana (sin publicar).** Pasa de 9 MB a 14 KB y se envía comprimida.
42. **Revisión general.** Entran los 1.061 estudiantes activos.
    - El código 3339 no existe en Supabase ni en las matrículas.
    - Falta que envíes el nombre y la clase de ese estudiante.

## 20 de noviembre (Sin publicar)

43. **«Klasse sinact» fuera de la lista de ingreso.**
44. **Retos 1 a 6 más sencillos de K3 a K6, con dificultad que sube poco a poco.**
    - **K3 y K4:** situaciones de todos los días.
    - **K5 y K6:** la misma competencia con su nombre (fuente confiable, netiqueta, phishing, huella digital, burbuja de filtro).
    - **K7 a K12:** sin cambios.
    - **Tecnología:** en K3 a K6 usa codeSpark, Ozaria y Minecraft Education, sin la temática de Ready Player One.
    - **Calificación:** conservan los identificadores, la competencia KMK, la pregunta de IA y la posición de la respuesta correcta. Se revisaron las 56 respuestas guardadas y ninguna cambia de calificación.
45. **Retroalimentación al responder.**
    - Cada pregunta tiene un número grande y el color y los dibujos de su reto y su materia.
    - La primera respuesta queda fija, y la opción se pinta en verde o rojo.
    - Aparece «¿Por qué?» con la explicación.
46. **Campo «¿por qué?» dividido en dos.**
    - **Respuesta:** XP de la respuesta, +3 o 0, con carita alegre o triste.
    - **Explicación:** con el aviso de que da más estrellas (+2 si acertó, +3 si no).
47. **Retos siempre disponibles: solo se elige la materia.**
    - Al elegirla aparecen el Reto 0 y los retos 1 a 6. Ya no existe el segundo combo.
    - Ningún reto queda con candado. La tabla de retos por clase del panel pasó a ser el aviso «Retos siempre disponibles».
    - La página funciona aunque el navegador bloquee su memoria.
    - Tecnología ya no muestra las 4 tarjetas viejas de Minecraft, tres de ellas sin preguntas.
    - **Causa encontrada en el sitio publicado:** la página de 8,8 MB tardaba de 6 a 37 segundos, y los retos solo salían después del segundo combo.
48. **Revisión de la base de K3 a K12.** Entran los 817 estudiantes de esos grados, y la calificación no cambió.
49. **Documentación y pruebas.**
    - Se actualizaron la guía del estudiante, el manual técnico y el README.
    - Hay una prueba automática nueva: 462 páginas de retos abren con sus 6 preguntas.
    - `npm test` pasa completo.
50. **Paquete de publicación.**
    - Está en `despliegue/medienpass-caprover-2026-11-20.tar`: pesa 25 MB y no lleva `.env`.
    - **Antes de subirlo:** el paquete trae copias de archivos que la app cambia mientras funciona:
      - `subject_config.json`, `level_config.json`;
      - `data/*.json` (roles, preguntas editadas por docentes);
      - `public/js/i18n*.js` (textos).

      Si CapRover no los guarda en directorios persistentes, reemplazarán lo configurado en línea.

---

## Pendientes y decisiones abiertas

- **Publicar** los puntos 35, 36, 40, 41 y 43 a 47.
- **Primera respuesta fija (punto 45).** Fue una decisión mía; si prefieres que puedan cambiarla, se quita.
- **Metas de los indicadores (punto 10).** Están por confirmar.
- **Código 3339.** Falta saber de qué estudiante y de qué clase es.
- **Docentes.** 40 figuran como «Alemán» y 19 sin materia. El mapeo de profesores solo cubre Primaria.
- **Correos.** Faltan las credenciales de Microsoft Graph para enviarlos.

## Para el equipo nuevo

1. **Copiar la carpeta.** Copia la carpeta completa del proyecto, incluido `.env`, que tiene las claves de Supabase y no va en el paquete. No lo compartas.
2. **Instalar y probar.**
   - En la carpeta, ejecuta `npm install` y luego `npm test`: deben pasar los 9 grupos de pruebas.
   - Para usar la app en ese equipo, ejecuta `node server.js` y entra a http://localhost:3000. Si quieres que se reinicie sola, usa los scripts de `despliegue/`.
3. **Guardar respaldos.** Conserva estos archivos de `data/`:
   - `student_fixes_2026-11-19.json`;
   - `teacher_subjects_backup_2026-11-08.json`;
   - `teacher_subject_changes.json`.
4. **Consultar el detalle técnico.** Está en el `README.md`.
