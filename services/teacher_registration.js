// Datos de un docente nuevo: la solicitud de registro del Portal Docente, su aprobación en el panel y
// «Agregar nuevo» del editor de la base de datos.
// - El ingreso docente busca el correo en minúsculas (POST /teacher/login). Antes la solicitud guardaba
//   el correo tal como se escribió ("Laura.Perez@…") y el docente aprobado no podía entrar.
// - Sin @ se completa con el dominio del colegio, igual que en el ingreso.
// - La materia es una de las registradas o queda vacía.

const SCHOOL_DOMAIN = 'colegioaleman.edu.co';
const MAX_NAME = 80;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value) {
    let email = String(value || '').trim().toLowerCase();
    if (email && !email.includes('@')) email += '@' + SCHOOL_DOMAIN;
    return email;
}

// El documento es la clave del docente: sin espacios a los lados ni en medio
const normalizeDoc = value => String(value || '').replace(/\s+/g, '');
const cleanName = value => String(value || '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

/**
 * @param {object} input  { first_name, last_name, email, doc_number, subject }
 * @param {Function} isKnownSubject  (id) -> boolean
 * @returns {{ teacher } | { error: 'missing' | 'email' | 'subject' }}
 */
function normalizeTeacher(input, isKnownSubject) {
    const body = input && typeof input === 'object' ? input : {};
    const teacher = {
        first_name: cleanName(body.first_name),
        last_name: cleanName(body.last_name),
        email: normalizeEmail(body.email),
        doc_number: normalizeDoc(body.doc_number),
        subject: String(body.subject || '').trim()
    };
    if (!teacher.first_name || !teacher.last_name || !teacher.email || !teacher.doc_number) return { error: 'missing' };
    if (!EMAIL_RE.test(teacher.email)) return { error: 'email' };
    if (teacher.subject && !(isKnownSubject && isKnownSubject(teacher.subject))) return { error: 'subject' };
    return { teacher };
}

// Id de un docente creado desde el panel (igual que «Agregar nuevo» del editor de la base de datos)
const teacherId = email => 'teacher_' + normalizeEmail(email);

// ¿La solicitud repite un correo o un documento de otra solicitud? (sin mayúsculas ni espacios)
function isDuplicateRequest(pending, teacher) {
    return (pending || []).some(p => normalizeEmail(p.email) === teacher.email || normalizeDoc(p.doc_number) === teacher.doc_number);
}

module.exports = { SCHOOL_DOMAIN, normalizeEmail, normalizeDoc, normalizeTeacher, teacherId, isDuplicateRequest };
