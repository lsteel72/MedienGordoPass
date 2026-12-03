// Avance del Reto 0 («Este soy yo») en una materia: los 6 niveles con lo guardado en "profile".
//   1. Avatar elegido (profile_photo).
//   2. «Este soy yo»: los 5 datos personales (nombre, clase, quién soy, dispositivos y compromiso
//      digital), o el «Este soy yo» anterior completo (los 11 campos de data.js › sharedProfile: color,
//      deporte, materia y apps favoritas, sueños digitales…). Casi 200 estudiantes lo llenaron así
//      (solicitud 19, 24-nov-2026).
//   3. «Preguntas por materia de las competencias KMK»: las 4 preguntas de la materia (solicitud del
//      2-dic-2026: antes iban dentro del nivel 2). Sus ids salen de data_reto0.js: Tecnología, Matemáticas y
//      MINT no usan reto0_<materia>_qN, y por eso antes su nivel nunca quedaba hecho.
//   4. Profesores guardados con su botón (r0_teachers). Los nombres vienen escritos del mapeo («NO APLICA»
//      si falta) y se guardan con cualquier botón, por eso no bastan.
//   5. Misión: las tarjetas exploradas se guardan en r0m_<materia> ({ seen: [...], total }). Cuenta con
//      todas exploradas.
//   6. Evaluación ganada (la decide reto_result.js; se recibe en `won`).
// Barra dividida (solicitud del 3-dic-2026): además de hecho / no hecho, cada nivel dice cuánto lleva
// (`parts`: { done, total }) para ver que el estudiante trabajó todo el contenido de cada nivel:
// 1/1 avatar, 3/5 datos, 2/4 preguntas, 1/1 profesores, 9/15 tarjetas de la misión, 7/10 preguntas
// respondidas de la evaluación. Los niveles 4 y 5 ya no se dan por hechos con solo empezar la
// evaluación: eso los daba por hechos sin haberlos trabajado. Solo el Reto 0 ganado los cuenta (quien
// lo ganó antes de que existieran estas marcas lo conserva).
// Lo usan los botones 1 a 6 y la barra del Reto 0, y el botón del Reto 0 en el inicio.

const { baseProfileEvidence, subjectQuestionIds } = require('../data_reto0');

const PANELS = 6;
// Tarjetas de la misión (views/activity.ejs): 3 pilares, 3 pasos, 6 competencias y 3 reglas de seguridad
const MISSION_CARDS = 15;
// Preguntas de la evaluación del sistema (data_reto0_quiz.js); la clase puede tener otras (editor de retos)
const EVALUATION_QUESTIONS = 10;
const filled = v => v !== undefined && v !== null && v !== false && String(v).trim() !== '';

// Datos personales del nivel 2 (los mismos ids en la versión sencilla de K3-K5)
const PERSONAL_FIELDS = baseProfileEvidence.map(item => item.id);

// Campos del «Este soy yo» anterior (data.js › sharedProfile), antes de las preguntas por materia
const LEGACY_PROFILE_FIELDS = ['name', 'class', 'favorite_sport', 'favorite_color', 'favorite_subject', 'devices',
    'favorite_apps', 'tech_like', 'about_me', 'digital_dreams', 'digital_citizenship'];
const legacyProfileDone = d => LEGACY_PROFILE_FIELDS.every(id => filled(d[id]));

function missionOf(data, subject) {
    const raw = data && data['r0m_' + subject];
    if (!raw) return { seen: [], total: 0 };
    try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed)) return { seen: parsed.map(String), total: 0 };
        return { seen: Array.isArray(parsed.seen) ? parsed.seen.map(String) : [], total: Number(parsed.total) || 0 };
    } catch (e) {
        return { seen: [], total: 0 };
    }
}

const part = (done, total) => ({ done: Math.max(0, Math.min(done, total)), total });

// options.quizIds: ids de la evaluación de la clase y la materia (la resuelve server.js); sin ellos,
// las 10 del sistema (r0_<materia>_q1 … q10).
function reto0ProgressBySubject(data, subject, { won = false, quizIds = null } = {}) {
    const d = data || {};
    const count = ids => ids.filter(id => filled(d[id])).length;
    const mission = missionOf(d, subject);
    const missionTotal = mission.total || MISSION_CARDS;
    const missionSeen = new Set(mission.seen).size;
    const subjectIds = subjectQuestionIds(subject);
    const evaluationIds = Array.isArray(quizIds) && quizIds.length
        ? quizIds
        : Array.from({ length: EVALUATION_QUESTIONS }, (_, i) => `r0_${subject}_q${i + 1}`);
    const legacyProfile = legacyProfileDone(d);

    const panels = [
        filled(d.profile_photo),
        PERSONAL_FIELDS.every(id => filled(d[id])) || legacyProfile,
        subjectIds.every(id => filled(d[id])),
        filled(d.r0_teachers) || !!won,
        missionSeen >= missionTotal || !!won,
        !!won
    ];
    // Lo que lleva cada nivel; un nivel hecho se muestra completo
    const parts = [
        part(panels[0] ? 1 : 0, 1),
        part(panels[1] ? PERSONAL_FIELDS.length : count(PERSONAL_FIELDS), PERSONAL_FIELDS.length),
        part(count(subjectIds), subjectIds.length),
        part(panels[3] ? 1 : 0, 1),
        part(panels[4] ? missionTotal : missionSeen, missionTotal),
        part(won ? evaluationIds.length : count(evaluationIds), evaluationIds.length)
    ];
    const done = panels.filter(Boolean).length;
    return { panels, parts, done, total: PANELS, pct: Math.round((done / PANELS) * 100), mission };
}

module.exports = { reto0ProgressBySubject, missionOf, LEGACY_PROFILE_FIELDS, PERSONAL_FIELDS, PANELS, MISSION_CARDS, EVALUATION_QUESTIONS };
