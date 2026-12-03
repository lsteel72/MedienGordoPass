// Indicadores › Estudiantes y retos: cuánto ha avanzado cada clase y cada estudiante en cada materia,
// reto por reto (0 a 6).
// - Una persona por código, como en los indicadores: "5A" y "K5A" con el mismo código son el mismo
//   estudiante y de cada reto vale su mejor resultado. "sinact" y las clases sin nivel no salen.
// - Puntaje de un reto: el porcentaje calculado al guardar (services/reto_result.js). Ganado: 80 % o más.
// - Estado de un estudiante en una materia: completo (ganó los 7), en curso (empezó alguno) o sin empezar.
// - No se envían los códigos de los estudiantes.

const { classInfo, SEGMENTS } = require('./class_levels');
const { groupStudents } = require('./indicators');

const RETOS = [0, 1, 2, 3, 4, 5, 6];
const STATUS = { NONE: 'none', PROGRESS: 'progress', COMPLETE: 'complete' };

// Mejor resultado de cada reto entre los registros de una misma persona
function mergeRetos(lists) {
    return RETOS.map(n => {
        const items = lists.map(list => (list && list[n]) || {});
        return {
            n,
            won: items.some(r => r.won),
            started: items.some(r => r.started || r.won),
            pct: Math.max(0, ...items.map(r => Number(r.pct) || 0))
        };
    });
}

function summarize(retos) {
    const wonCount = retos.filter(r => r.won).length;
    const started = retos.some(r => r.started);
    return { retos, wonCount, status: wonCount === RETOS.length ? STATUS.COMPLETE : started ? STATUS.PROGRESS : STATUS.NONE };
}

// Personas por clase: Map clave de clase -> [{ key, name, records: [estudiante] }]
function peopleByClass(students) {
    const byId = new Map((students || []).map(s => [s.id, s]));
    const classes = new Map();
    groupStudents(students).forEach(person => {
        const info = classInfo(person.className);
        if (!info) return;
        const records = person.ids.map(id => byId.get(id)).filter(Boolean);
        const named = records.find(r => r.full_name || r.username) || records[0];
        if (!classes.has(info.key)) classes.set(info.key, { className: info.key, segment: info.segment, people: [] });
        classes.get(info.key).people.push({ key: String(person.ids[0]), name: (named && (named.full_name || named.username)) || '—', records });
    });
    return classes;
}

const sortClasses = list => list.sort((a, b) => SEGMENTS.indexOf(a.segment) - SEGMENTS.indexOf(b.segment)
    || a.className.localeCompare(b.className, 'es', { numeric: true }));

/**
 * Resumen por clase.
 * @param {object} input
 * @param {Array}  input.students     [{ id, class_name, student_code, full_name, username }]
 * @param {Array}  input.subjects     ids de las materias (activas)
 * @param {string} input.subject      una materia o 'all'
 * @param {Function} input.retoStatus (estudiante, materia) -> [{ n, won, started, pct }] de los retos 0-6
 * @param {Function} [input.enabledFor] (clave de clase) -> { materia: true }
 */
function buildClassSummary({ students, subjects, subject, retoStatus, enabledFor }) {
    const enabled = enabledFor || (() => ({}));
    const subjectIds = subject === 'all' ? subjects : [subject];
    const classes = [...peopleByClass(students).values()].map(cls => {
        const bySubject = {};
        subjectIds.forEach(id => {
            const summaries = cls.people.map(p => summarize(mergeRetos(p.records.map(st => retoStatus(st, id)))));
            const total = summaries.length;
            bySubject[id] = {
                enabled: enabled(cls.className)[id] === true,
                total,
                started: summaries.filter(s => s.status !== STATUS.NONE).length,
                complete: summaries.filter(s => s.status === STATUS.COMPLETE).length,
                avgWon: total ? Math.round((summaries.reduce((sum, s) => sum + s.wonCount, 0) / total) * 10) / 10 : 0,
                retos: RETOS.map(n => ({
                    n,
                    won: summaries.filter(s => s.retos[n].won).length,
                    inProgress: summaries.filter(s => s.retos[n].started && !s.retos[n].won).length
                }))
            };
        });
        return { className: cls.className, segment: cls.segment, total: cls.people.length, subjects: bySubject };
    }).filter(cls => subjectIds.some(id => cls.subjects[id].enabled || cls.subjects[id].started));
    return { classes: sortClasses(classes) };
}

/**
 * Estudiantes de una clase.
 * @param {string} input.className  clave de la clase ("K5A")
 * @param {string} input.subject    una materia o 'all' (las habilitadas en la clase y las que tienen avance)
 */
function buildClassStudents({ students, subjects, subject, className, retoStatus, enabledFor, sortKey }) {
    const cls = peopleByClass(students).get(className);
    if (!cls) return { className, subjects: [], students: [] };
    const enabled = (enabledFor || (() => ({})))(className);
    const rows = cls.people.map(p => {
        const bySubject = {};
        (subject === 'all' ? subjects : [subject]).forEach(id => {
            bySubject[id] = summarize(mergeRetos(p.records.map(st => retoStatus(st, id))));
        });
        return { key: p.key, name: p.name, subjects: bySubject };
    });
    // Con "todas": las materias habilitadas en la clase y las que algún estudiante ya empezó
    const shown = subject === 'all'
        ? subjects.filter(id => enabled[id] === true || rows.some(r => r.subjects[id].status !== STATUS.NONE))
        : [subject];
    const key = sortKey || (name => String(name || '').toUpperCase());
    const out = rows.map(r => {
        const subjectsShown = Object.fromEntries(shown.map(id => [id, r.subjects[id]]));
        const totalWon = shown.reduce((sum, id) => sum + subjectsShown[id].wonCount, 0);
        return { key: r.key, name: r.name, subjects: subjectsShown, totalWon, totalRetos: shown.length * RETOS.length };
    }).sort((a, b) => key(a.name).localeCompare(key(b.name), 'es', { sensitivity: 'base' }));
    return { className, segment: cls.segment, subjects: shown, students: out };
}

// Clases con estudiantes, para el filtro
function classOptions(students) {
    return sortClasses([...peopleByClass(students).values()].map(c => ({ className: c.className, segment: c.segment, total: c.people.length })));
}

module.exports = { RETOS, STATUS, mergeRetos, summarize, buildClassSummary, buildClassStudents, classOptions };
