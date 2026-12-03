// Indicadores › Docentes y capacitación: quién ya se capacitó en KMK, quién falta y quién está exento.
// - La regla es la del indicador a (services/indicators.js): los exentos no cuentan en la base, así que
//   el porcentaje es el mismo en el Resumen de metas y aquí.
// - Por docente: asignatura (y lo que dice el mapeo), segmento, cursos a cargo (Docentes y cursos) y,
//   si no se ha capacitado, si ya presentó el test y no lo aprobó.

const GOAL = 70;          // meta del indicador a
const PASS_SCORE = 75;    // el test docente se aprueba con el 75 %
const NO_SUBJECT = '_sin';

const pct = (value, total) => (total > 0 ? Math.round((value / total) * 100) : 0);
const fullName = t => [t.first_name, t.last_name].filter(Boolean).join(' ').trim() || t.email || '—';
const normalizeEmail = email => String(email || '').trim().toLowerCase();

/**
 * @param {object} input
 * @param {Array}  input.teachers     [{ id, first_name, last_name, email, subject, training_completed, training_score, training_date }]
 * @param {object} input.exemptions   { correo: { reason, by, date } }
 * @param {Function} [input.segmentsOf]  (docente) -> ['primaria', ...]
 * @param {Function} [input.reviewOf]    (docente) -> { mapped, suggested, mismatch, ambiguous } (services/teacher_subjects.js)
 * @param {Array}  [input.courses]    cursos de Docentes y cursos: [{ teacherId, status }]
 * @param {Array}  [input.subjectIds] materias en el orden en que se muestran
 */
function buildTeacherTraining({ teachers, exemptions, segmentsOf, reviewOf, courses, subjectIds }) {
    const exempted = exemptions || {};
    const courseCount = new Map();
    (courses || []).forEach(c => {
        if (!c.teacherId) return;
        const row = courseCount.get(c.teacherId) || { total: 0, active: 0 };
        row.total++;
        if (c.status === 'en_desarrollo') row.active++;
        courseCount.set(c.teacherId, row);
    });

    const rows = (teachers || []).map(t => {
        const exemption = exempted[normalizeEmail(t.email)] || null;
        const trained = !!t.training_completed;
        const score = t.training_score == null || t.training_score === '' ? null : Number(t.training_score);
        const review = reviewOf ? reviewOf(t) : { mapped: [], suggested: null, mismatch: false, ambiguous: false };
        const counts = courseCount.get(t.id) || { total: 0, active: 0 };
        return {
            id: t.id,
            name: fullName(t),
            email: t.email || '',
            subject: t.subject || '',
            segments: segmentsOf ? segmentsOf(t) : [],
            // Un exento que ya se capacitó cuenta como capacitado (igual que en el indicador a no cuenta en la base)
            status: trained ? 'trained' : exemption ? 'exempt' : 'untrained',
            countsInGoal: !exemption,
            score: Number.isFinite(score) ? score : null,
            attempted: !trained && Number.isFinite(score),
            failed: !trained && Number.isFinite(score) && score < PASS_SCORE,
            date: trained ? (t.training_date || null) : null,
            reason: exemption ? exemption.reason || '' : '',
            exemptBy: exemption ? exemption.by || '' : '',
            exemptDate: exemption ? exemption.date || null : null,
            courses: counts.total,
            coursesActive: counts.active,
            mapped: review.mapped || [],
            suggested: review.suggested || null,
            mismatch: !!review.mismatch
        };
    }).sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));

    const base = rows.filter(r => r.countsInGoal);
    const trained = base.filter(r => r.status === 'trained').length;
    const needed = Math.max(0, Math.ceil((GOAL / 100) * base.length) - trained);

    // Por asignatura y por segmento, con la misma base (sin exentos)
    const group = keyOf => {
        const map = new Map();
        base.forEach(r => keyOf(r).forEach(key => {
            const row = map.get(key) || { key, total: 0, trained: 0 };
            row.total++;
            if (r.status === 'trained') row.trained++;
            map.set(key, row);
        }));
        return map;
    };
    const order = subjectIds || [];
    const bySubject = [...group(r => [r.subject && order.includes(r.subject) ? r.subject : NO_SUBJECT]).values()]
        .map(row => ({ subject: row.key, total: row.total, trained: row.trained, pct: pct(row.trained, row.total) }))
        .sort((a, b) => (a.subject === NO_SUBJECT) - (b.subject === NO_SUBJECT) || order.indexOf(a.subject) - order.indexOf(b.subject));
    const bySegment = [...group(r => (r.segments.length ? r.segments : ['sin_segmento'])).values()]
        .map(row => ({ segment: row.key, total: row.total, trained: row.trained, pct: pct(row.trained, row.total) }));

    return {
        summary: {
            total: base.length,
            trained,
            untrained: base.length - trained,
            exempt: rows.filter(r => r.status === 'exempt').length,
            pct: pct(trained, base.length),
            goal: GOAL,
            needed,
            mismatches: rows.filter(r => r.status === 'untrained' && r.mismatch).length
        },
        teachers: rows,
        bySubject,
        bySegment
    };
}

module.exports = { GOAL, PASS_SCORE, NO_SUBJECT, buildTeacherTraining };
