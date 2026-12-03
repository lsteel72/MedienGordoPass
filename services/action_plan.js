// Plan de acción · Objetivo SMART 3.1: competencias en medios en las áreas de idiomas, K3 a K9.
// Nueve indicadores, en Indicadores › KPIs:
//   - Cinco salen solos de los datos del Medienpass (2, 5, 7, 8 y 9).
//   - Cuatro los registra a mano coordinación, dirección o el desarrollador (1, 3, 4 y 6), con su evidencia.
//   - En cualquiera de los nueve se puede dejar una nota y un enlace de evidencia.
//
// Lo manual, los periodos y el seguimiento de los coordinadores se guardan por año escolar en
// data/action_plan.json:
//   { "2627": { "manual": { "i1": {...} }, "periods": [{ label, start, end }], "followUps": { correo: ["2026-11-30"] } } }

const fs = require('fs');
const path = require('path');
const { classInfo } = require('./class_levels');
const evidenceLinks = require('./evidence_links');
const { groupStudents, teacherSegments } = require('./indicators');

const FILE = process.env.ACTION_PLAN_FILE
    ? path.resolve(process.env.ACTION_PLAN_FILE)
    : path.join(__dirname, '..', 'data', 'action_plan.json');

const LANGUAGE_SUBJECTS = ['aleman', 'ingles', 'espanol'];
const MIN_GRADE = 3;
const MAX_GRADE = 9;
// Calendario B: el año escolar "2627" va del 1 de agosto de 2026 al 31 de julio de 2027
const YEAR_START_MONTH = 8;
const TIME_ZONE = 'America/Bogota';
const MAX_NOTE = 500;
const MAX_NUMBER = 100000;
const MAX_PERIODS = 6;
const MAX_FOLLOW_UP_DAYS = 400;

// kind: 'auto' (sale de los datos) o 'manual'. withDone: lleva la casilla Sí/No.
// metByDone: se cumple con la casilla (el número es un dato de apoyo).
const INDICATORS = [
    { id: 'i1', num: 1, kind: 'manual', goal: 70, withDone: true },
    { id: 'i2', num: 2, kind: 'auto', goal: 100 },
    { id: 'i3', num: 3, kind: 'manual', goal: 100, withDone: true, metByDone: true },
    { id: 'i4', num: 4, kind: 'manual', goal: 100 },
    { id: 'i5', num: 5, kind: 'auto', goal: 80 },
    { id: 'i6', num: 6, kind: 'manual', goal: 100 },
    { id: 'i7', num: 7, kind: 'auto', goal: 100 },
    { id: 'i8', num: 8, kind: 'auto', goal: 100 },
    { id: 'i9', num: 9, kind: 'auto', goal: 70 }
];
const byId = Object.fromEntries(INDICATORS.map(i => [i.id, i]));

const pct = (value, total) => (total > 0 ? Math.round((value / total) * 100) : 0);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(text) {
    if (!DATE_RE.test(String(text || ''))) return false;
    const d = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

// Fecha de hoy en Colombia: "2026-11-30"
function today(now = new Date()) {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

// "2627" -> { start: "2026-08-01", end: "2027-07-31" }
function yearRange(yearId) {
    const start = 2000 + Number(String(yearId).slice(0, 2));
    const month = String(YEAR_START_MONTH).padStart(2, '0');
    const endMonth = String(YEAR_START_MONTH - 1).padStart(2, '0');
    const lastDay = new Date(Date.UTC(start + 1, YEAR_START_MONTH - 1, 0)).getUTCDate();
    return { start: `${start}-${month}-01`, end: `${start + 1}-${endMonth}-${String(lastDay).padStart(2, '0')}` };
}

// Día ("2026-11-30") de una fecha guardada por Supabase, en hora de Colombia
function dayOf(value) {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : today(d);
}

const inRange = (day, range) => !!day && day >= range.start && day <= range.end;

function read() {
    try {
        const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
        return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (e) {
        return {};
    }
}

function yearEntry(store, year) {
    const entry = store[year] && typeof store[year] === 'object' ? store[year] : {};
    return {
        manual: entry.manual && typeof entry.manual === 'object' ? entry.manual : {},
        periods: Array.isArray(entry.periods) ? entry.periods : [],
        followUps: entry.followUps && typeof entry.followUps === 'object' ? entry.followUps : {}
    };
}

// Periodos del año, en orden. Sin periodos: el año completo (label null)
function periodsOf(store, year) {
    const list = yearEntry(store, year).periods
        .filter(p => p && isValidDate(p.start) && isValidDate(p.end) && p.start <= p.end)
        .map(p => ({ label: String(p.label || '').trim(), start: p.start, end: p.end }))
        .sort((a, b) => a.start.localeCompare(b.start));
    return list.length ? list : [{ label: null, ...yearRange(year) }];
}

// El periodo de hoy; entre dos periodos, el último que empezó; antes del primero, el primero
function currentPeriod(periods, day) {
    return periods.find(p => day >= p.start && day <= p.end)
        || [...periods].reverse().find(p => p.start <= day)
        || periods[0];
}

// Lo que se envía al registrar un indicador: { entry } o { error }
function normalizeManual(id, input, by, now = new Date()) {
    const def = byId[id];
    if (!def) return { error: 'unknown_indicator' };
    const body = input && typeof input === 'object' ? input : {};
    const entry = {};
    if (def.kind === 'manual') {
        const numberOf = value => (value === '' || value == null ? null : Number(value));
        const value = numberOf(body.value);
        const total = numberOf(body.total);
        const okNumber = n => n === null || (Number.isInteger(n) && n >= 0 && n <= MAX_NUMBER);
        if (!okNumber(value) || !okNumber(total)) return { error: 'numbers' };
        if ((value === null) !== (total === null)) return { error: 'numbers' };
        if (value !== null && value > total) return { error: 'numbers' };
        if (value !== null) { entry.value = value; entry.total = total; }
        if (def.withDone) entry.done = body.done === true;
    }
    const date = String(body.date || '').trim();
    if (date && !isValidDate(date)) return { error: 'date' };
    const link = String(body.link || '').trim();
    if (link && !evidenceLinks.isValidLink(link)) return { error: 'link' };
    if (date) entry.date = date;
    if (link) entry.link = link;
    const note = String(body.note || '').trim().slice(0, MAX_NOTE);
    if (note) entry.note = note;
    entry.updatedBy = String(by || '').trim();
    entry.updatedAt = now.toISOString();
    return { entry };
}

function saveManual(store, year, id, entry) {
    const current = yearEntry(store, year);
    store[year] = { ...store[year], ...current, manual: { ...current.manual, [id]: entry } };
    return store;
}

// Periodos que define el desarrollador: { periods } o { error }
function normalizePeriods(list) {
    if (!Array.isArray(list) || list.length > MAX_PERIODS) return { error: 'periods' };
    const periods = list.map(p => ({
        label: String((p && p.label) || '').trim().slice(0, 40),
        start: String((p && p.start) || '').trim(),
        end: String((p && p.end) || '').trim()
    }));
    if (periods.some(p => !p.label || !isValidDate(p.start) || !isValidDate(p.end) || p.start > p.end)) return { error: 'periods' };
    periods.sort((a, b) => a.start.localeCompare(b.start));
    if (periods.some((p, i) => i > 0 && p.start <= periods[i - 1].end)) return { error: 'periods' };
    return { periods };
}

function savePeriods(store, year, periods) {
    const current = yearEntry(store, year);
    store[year] = { ...store[year], ...current, periods };
    return store;
}

// Indicador 2: un día de consulta de un coordinador. Devuelve true si es nuevo (hay que guardar).
function recordFollowUp(store, year, email, day) {
    const key = String(email || '').trim().toLowerCase();
    if (!key || !isValidDate(day)) return false;
    const current = yearEntry(store, year);
    const days = Array.isArray(current.followUps[key]) ? current.followUps[key] : [];
    if (days.includes(day)) return false;
    store[year] = { ...store[year], ...current, followUps: { ...current.followUps, [key]: [...days, day].sort().slice(-MAX_FOLLOW_UP_DAYS) } };
    return true;
}

// Vínculo de Class Notebook / OneNote (OneNote, SharePoint u OneDrive de Microsoft 365)
function isNotebookLink(link) {
    try {
        const host = new URL(link).hostname.toLowerCase();
        return /(^|\.)(onenote\.com|onenote\.officeapps\.live\.com|sharepoint\.com|onedrive\.live\.com)$/.test(host) || host === '1drv.ms';
    } catch (e) {
        return false;
    }
}

function status(def, { value, total, done, hasEntry }) {
    if (def.kind === 'manual' && !hasEntry) return 'empty';
    if (def.metByDone) return done ? 'met' : 'progress';
    if (def.withDone && !done) return total > 0 || hasEntry ? 'progress' : 'empty';
    if (!total) return def.withDone && done ? 'progress' : 'empty';
    return pct(value, total) >= def.goal ? 'met' : 'progress';
}

/**
 * @param {object} input
 * @param {string} input.year            "2627"
 * @param {string} [input.day]           hoy ("2026-11-30")
 * @param {object} input.store           contenido de data/action_plan.json
 * @param {Array}  input.students        [{ id, class_name, student_code }]
 * @param {Array}  input.teachers        [{ email, subject, training_completed, exempt }]
 * @param {object} input.assignedSegments, input.mappingSegments  (como en services/indicators.js)
 * @param {Array}  input.responses       respuestas de retos (Reto 0 incluido) del año: [{ student_id }]
 * @param {Array}  input.products        [{ student_id, link, created_at, updated_at }]
 * @param {Array}  input.courses         cursos de "Docentes y cursos" (services/teacher_courses.js)
 * @param {Array}  input.coordinators    correos con el perfil coordinador
 */
function computePlan({ year, day, store, students, teachers, assignedSegments, mappingSegments, responses, products, courses, coordinators }) {
    const todayDay = day || today();
    const entry = yearEntry(store || {}, year);
    const periods = periodsOf(store || {}, year);
    const period = currentPeriod(periods, todayDay);
    const range = yearRange(year);
    const people = groupStudents(students).map(p => ({ ...p, info: classInfo(p.className) })).filter(p => p.info);

    // Productos con vínculo válido: días en que se crearon o cambiaron
    const productsByStudent = new Map();
    (products || []).forEach(p => {
        const links = evidenceLinks.validLinks(p.link);
        if (!links.length) return;
        const days = [dayOf(p.created_at), dayOf(p.updated_at)].filter(Boolean);
        if (!productsByStudent.has(p.student_id)) productsByStudent.set(p.student_id, []);
        productsByStudent.get(p.student_id).push({ days, notebook: links.some(isNotebookLink) });
    });
    const productIn = (person, r) => person.ids.some(id => (productsByStudent.get(id) || []).some(p => p.days.some(d => inRange(d, r))));
    const notebookIn = (person, r) => person.ids.some(id => (productsByStudent.get(id) || []).some(p => p.notebook && p.days.some(d => inRange(d, r))));

    const results = {};

    // 2. Seguimiento de los coordinadores en el periodo
    const coordinatorRows = [...new Set((coordinators || []).map(e => String(e).trim().toLowerCase()).filter(Boolean))].sort().map(email => {
        const days = (entry.followUps[email] || []).filter(d => inRange(d, period));
        return { email, days: days.length, last: days.length ? days[days.length - 1] : null };
    });
    results.i2 = { value: coordinatorRows.filter(c => c.days > 0).length, total: coordinatorRows.length, detail: { coordinators: coordinatorRows } };

    // 5. Estudiantes de K3 a K9 con al menos un producto digital en el año
    const k3k9 = people.filter(p => p.info.grade >= MIN_GRADE && p.info.grade <= MAX_GRADE);
    results.i5 = {
        value: k3k9.filter(p => productIn(p, range)).length,
        total: k3k9.length,
        detail: { notebook: k3k9.filter(p => notebookIn(p, range)).length }
    };

    // 7. Cursos de idiomas de K3 a K9 en los que ya se aplica el Medienpass
    const langCourses = (courses || []).filter(c => {
        const info = classInfo(c.className);
        return info && info.grade >= MIN_GRADE && info.grade <= MAX_GRADE && LANGUAGE_SUBJECTS.includes(c.subject);
    });
    const activeCourse = c => c.status === 'en_desarrollo';
    const courseTeachers = new Map();
    langCourses.filter(c => c.teacherId).forEach(c => courseTeachers.set(c.teacherId, (courseTeachers.get(c.teacherId) || false) || activeCourse(c)));
    results.i7 = {
        value: langCourses.filter(activeCourse).length,
        total: langCourses.length,
        detail: {
            teachersActive: [...courseTeachers.values()].filter(Boolean).length,
            teachers: courseTeachers.size,
            withoutTeacher: langCourses.filter(c => !c.teacherId).length,
            pending: langCourses.filter(c => !activeCourse(c)).map(c => ({ className: c.className, subject: c.subject }))
        }
    };

    // 8. Participantes del Medienpass (algún reto guardado este año) con un producto en cada periodo
    const participantIds = new Set((responses || []).map(r => r.student_id));
    const participants = people.filter(p => p.ids.some(id => participantIds.has(id)));
    const periodRows = periods.filter(p => p.start <= todayDay).map(p => ({
        label: p.label, start: p.start, end: p.end,
        value: participants.filter(person => productIn(person, p)).length,
        total: participants.length
    })).map(row => ({ ...row, pct: pct(row.value, row.total) }));
    results.i8 = {
        value: participants.filter(person => productIn(person, period)).length,
        total: participants.length,
        detail: { periods: periodRows, notebook: participants.filter(person => notebookIn(person, period)).length }
    };

    // 9. Docentes de Preescolar y Primaria formados (los exentos no cuentan)
    const early = (teachers || []).filter(t => !t.exempt).map(t => ({ t, segments: teacherSegments(t, assignedSegments, mappingSegments) }))
        .filter(({ segments }) => segments.includes('preescolar') || segments.includes('primaria'));
    const segmentCount = segment => {
        const list = early.filter(({ segments }) => segments.includes(segment));
        return { value: list.filter(({ t }) => t.training_completed).length, total: list.length };
    };
    results.i9 = {
        value: early.filter(({ t }) => t.training_completed).length,
        total: early.length,
        detail: { preescolar: segmentCount('preescolar'), primaria: segmentCount('primaria') }
    };

    // 4. Sugerencia para el total: docentes registrados con asignatura de idiomas
    const languageTeachers = (teachers || []).filter(t => LANGUAGE_SUBJECTS.includes(t.subject) && !t.exempt).length;

    const indicatorsOut = INDICATORS.map(def => {
        const manual = entry.manual[def.id] || null;
        let value = 0;
        let total = 0;
        let detail = {};
        if (def.kind === 'auto') {
            ({ value, total, detail } = results[def.id]);
        } else if (manual && Number.isInteger(manual.total)) {
            value = manual.value;
            total = manual.total;
        }
        if (def.id === 'i4') detail = { suggestedTotal: languageTeachers };
        const done = def.withDone ? !!(manual && manual.done) : null;
        return {
            id: def.id, num: def.num, kind: def.kind, goal: def.goal, withDone: !!def.withDone,
            value, total, pct: pct(value, total), done,
            status: status(def, { value, total, done, hasEntry: !!manual }),
            detail, manual
        };
    });

    const count = s => indicatorsOut.filter(i => i.status === s).length;
    return {
        year,
        today: todayDay,
        range,
        periods: periods[0].label === null ? [] : periods,
        period,
        indicators: indicatorsOut,
        summary: { met: count('met'), progress: count('progress'), empty: count('empty'), total: indicatorsOut.length }
    };
}

module.exports = {
    FILE, INDICATORS, LANGUAGE_SUBJECTS, MIN_GRADE, MAX_GRADE, YEAR_START_MONTH,
    today, yearRange, dayOf, read, yearEntry, periodsOf, currentPeriod,
    normalizeManual, saveManual, normalizePeriods, savePeriods, recordFollowUp, isNotebookLink, computePlan
};
