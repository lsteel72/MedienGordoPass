// Solicitudes de registro de docentes y «Agregar docente» (con la materia en un combo).
// Uso: node test/teacher_registration.test.js
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const signature = require('cookie-signature');

const COOKIE_SECRET = 'teacher-registration-secret';
const ROOT = path.join(__dirname, '..');
const reg = require('../services/teacher_registration');

function verifyService() {
    const known = id => ['aleman', 'musica'].includes(id);
    const ok = reg.normalizeTeacher({ first_name: '  Laura  Inés ', last_name: 'Pérez ', email: ' Laura.Perez@ColegioAleman.edu.co ', doc_number: ' 1 234 567 ', subject: 'musica' }, known);
    assert.deepStrictEqual(ok.teacher, { first_name: 'Laura Inés', last_name: 'Pérez', email: 'laura.perez@colegioaleman.edu.co', doc_number: '1234567', subject: 'musica' },
        'Email in lowercase (the teacher login looks it up that way), document without spaces');
    assert.strictEqual(reg.normalizeTeacher({ first_name: 'A', last_name: 'B', email: 'lperez', doc_number: '9' }, known).teacher.email, 'lperez@colegioaleman.edu.co', 'Without @ the school domain is added, as in the login');
    assert.strictEqual(reg.normalizeTeacher({ first_name: 'A', last_name: 'B', email: 'x@y.co' }, known).error, 'missing');
    assert.strictEqual(reg.normalizeTeacher({ first_name: 'A', last_name: 'B', email: 'x@y', doc_number: '9' }, known).error, 'email');
    assert.strictEqual(reg.normalizeTeacher({ first_name: 'A', last_name: 'B', email: 'x@y.co', doc_number: '9', subject: 'nada' }, known).error, 'subject');
    assert.strictEqual(reg.normalizeTeacher({ first_name: 'A', last_name: 'B', email: 'x@y.co', doc_number: '9', subject: '' }, known).teacher.subject, '', 'No subject is allowed');
    assert.strictEqual(reg.teacherId('X@Y.co'), 'teacher_x@y.co');
    assert.ok(reg.isDuplicateRequest([{ email: 'LAURA@x.co', doc_number: '1 2' }], { email: 'laura@x.co', doc_number: '99' }), 'Duplicates ignore case');
    assert.ok(reg.isDuplicateRequest([{ email: 'otra@x.co', doc_number: '1 2' }], { email: 'laura@x.co', doc_number: '12' }), 'and spaces in the document');
    assert.ok(!reg.isDuplicateRequest([{ email: 'otra@x.co', doc_number: '5' }], { email: 'laura@x.co', doc_number: '12' }));
    console.log('✅ Teacher data: lowercase email, school domain, document without spaces, known subject, duplicates without case');
}

async function getAvailablePort() {
    const server = net.createServer();
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    const { port } = server.address();
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    return port;
}

async function startTestServer(env) {
    const port = await getAvailablePort();
    const child = spawn(process.execPath, ['server.js'], {
        cwd: ROOT,
        env: { ...process.env, PORT: String(port), SUPABASE_URL: '', SUPABASE_ANON_KEY: '', COOKIE_SECRET, ...env },
        stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { output += chunk; });
    const stop = async () => {
        if (child.exitCode === null) {
            const exited = new Promise(resolve => child.once('exit', resolve));
            child.kill();
            await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 3000))]);
        }
    };
    const baseUrl = `http://127.0.0.1:${port}`;
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
        if (child.exitCode !== null) throw new Error(`Test server exited early: ${output}`);
        try {
            if ((await fetch(`${baseUrl}/login`, { signal: AbortSignal.timeout(1000) })).ok) return { baseUrl, stop };
        } catch (e) { /* aún no */ }
        await new Promise(resolve => setTimeout(resolve, 200));
    }
    await stop();
    throw new Error(`Test server did not start: ${output}`);
}

const USERS = {
    dev: { email: 'reg.dev@colegioaleman.edu.co', first_name: 'Dana', last_name: 'Dev' },
    coordinador: { email: 'reg.coord@colegioaleman.edu.co', first_name: 'Carlos', last_name: 'Coord' }
};
const signedCookie = (name, value) => `${name}=${encodeURIComponent('s:' + signature.sign(value, COOKIE_SECRET))}`;
const adminCookie = user => `lang=es; ${signedCookie('admin_auth', 'true')}; ${signedCookie('admin_user', JSON.stringify(user))}`;

async function verifyRoutes(baseUrl, pendingFile) {
    const register = body => fetch(`${baseUrl}/api/teacher/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
    const admin = (who, route, { method = 'GET', body } = {}) => fetch(`${baseUrl}${route}`, {
        method, redirect: 'manual',
        headers: { Cookie: adminCookie(USERS[who]), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined
    });
    const readPending = () => JSON.parse(fs.readFileSync(pendingFile, 'utf8'));

    // Solicitud desde el Portal Docente
    let result = await register({ first_name: ' Laura ', last_name: 'Pérez', email: 'Laura.Perez@ColegioAleman.edu.co', doc_number: ' 123 456 ', subject: 'musica' });
    assert.ok(result.success, 'The request is sent');
    let pending = readPending();
    assert.strictEqual(pending.length, 1);
    assert.deepStrictEqual([pending[0].email, pending[0].doc_number, pending[0].first_name, pending[0].subject], ['laura.perez@colegioaleman.edu.co', '123456', 'Laura', 'musica'],
        'Saved in lowercase, so the approved teacher can log in');
    result = await register({ first_name: 'Laura', last_name: 'Pérez', email: 'LAURA.PEREZ@colegioaleman.edu.co', doc_number: '999' });
    assert.ok(!result.success && /pendiente/.test(result.message), 'The same email with other capitals is a duplicate');
    assert.ok(!(await register({ first_name: 'Sin', last_name: 'Doc', email: 'x@colegioaleman.edu.co' })).success, 'Missing fields are rejected');
    result = await register({ first_name: 'Mario', last_name: 'Ruiz', email: 'mruiz', doc_number: '777', subject: 'nada' });
    assert.ok(result.success);
    assert.deepStrictEqual([readPending()[1].email, readPending()[1].subject], ['mruiz@colegioaleman.edu.co', ''], 'Without @ the domain is added; an unknown subject is left empty');
    assert.notStrictEqual(readPending()[0].id, readPending()[1].id);

    // Panel: solo el desarrollador
    assert.strictEqual((await admin('coordinador', '/api/admin/pending-teachers')).status, 403);
    const list = await (await admin('dev', '/api/admin/pending-teachers')).json();
    assert.strictEqual(list.pending.length, 2);

    // Aprobar sin base de datos: no se pierde la solicitud (antes decía «aprobado» y la borraba)
    const laura = readPending()[0];
    const approve = await (await admin('dev', `/api/admin/approve-teacher/${encodeURIComponent(laura.id)}`, { method: 'POST', body: { subject: 'aleman' } })).json();
    assert.ok(!approve.success && /pendiente/.test(approve.message), 'Without the database the approval says so');
    assert.strictEqual(readPending().length, 2, 'and the request stays pending');

    // Rechazar
    assert.strictEqual((await admin('dev', '/api/admin/reject-teacher/no-existe', { method: 'POST' })).status, 404);
    const mario = readPending()[1];
    assert.ok((await (await admin('dev', `/api/admin/reject-teacher/${encodeURIComponent(mario.id)}`, { method: 'POST' })).json()).success);
    assert.deepStrictEqual(readPending().map(p => p.id), [laura.id], 'Only the rejected request is removed');

    // «Agregar docente» del editor de la base de datos: validado antes de tocar la base
    const create = body => admin('dev', '/api/admin/db-records/teachers', { method: 'POST', body });
    let response = await create({ first_name: 'A', last_name: 'B', email: 'a@colegioaleman.edu.co' });
    assert.strictEqual(response.status, 400);
    assert.strictEqual((await response.json()).code, 'missing');
    response = await create({ first_name: 'A', last_name: 'B', email: 'a@colegioaleman.edu.co', doc_number: '1', subject: 'nada' });
    assert.strictEqual((await response.json()).code, 'subject', 'The subject must be one of the list');
    response = await create({ first_name: 'A', last_name: 'B', email: 'A@ColegioAleman.edu.co', doc_number: '1', subject: 'musica' });
    assert.strictEqual(response.status, 200, 'Valid data reach the database step');
    assert.strictEqual((await admin('coordinador', '/api/admin/db-records/teachers', { method: 'POST', body: {} })).status, 403);
    response = await admin('dev', '/api/admin/db-records/teachers/teacher_a', { method: 'POST', body: { first_name: 'A', last_name: 'B', email: 'a@x.co', doc_number: '1', subject: 'nada' } });
    assert.strictEqual(response.status, 400, 'Editing also checks the subject');

    // Panel: botón con el número de solicitudes y «Agregar docente» con el combo de materia
    const devPanel = await (await admin('dev', '/admin')).text();
    const coordPanel = await (await admin('coordinador', '/admin')).text();
    assert.ok(devPanel.includes('id="pendingTeachersBtn"') && devPanel.includes('id="pendingTeachersCount"') && devPanel.includes('onclick="openTeacherAdd()"'),
        'The requests button (with its count) and «Add teacher» are visible in Teachers');
    assert.ok(devPanel.includes('function dbTeacherSubjectField') && devPanel.includes('data-field="subject"') && devPanel.includes("select[data-field]"),
        'The add and edit forms have the subject combo and it is saved');
    assert.ok(!coordPanel.includes('id="pendingTeachersBtn"'), 'Coordinators do not manage registrations');
    console.log('✅ Registration requests: lowercase email, duplicates, approval keeps the request if the database fails, reject; «Add teacher» with subject combo');
}

function verifyTexts() {
    const dict = require('../public/js/i18n-admin.js');
    for (const lang of ['de', 'en', 'es']) {
        for (const key of ['adm_doc_agregar', 'adm_js_doc_faltan_datos', 'adm_solicitudes_registro', 'adm_materia_docente']) {
            assert.ok(dict[lang][key], `${lang}: ${key}`);
        }
    }
    console.log('✅ Texts in German, English and Spanish');
}

async function run() {
    verifyService();
    verifyTexts();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'medienpass-registration-'));
    const rolesFile = path.join(dir, 'teacher_roles.json');
    const pendingFile = path.join(dir, 'pending.json');
    fs.writeFileSync(rolesFile, JSON.stringify({ [USERS.dev.email]: 'desarrollador', [USERS.coordinador.email]: 'coordinador' }));
    fs.writeFileSync(pendingFile, '[]');
    try {
        const server = await startTestServer({
            TEACHER_ROLES_FILE: rolesFile,
            PENDING_TEACHERS_FILE: pendingFile,
            ACTION_PLAN_FILE: path.join(dir, 'action_plan.json'),
            LOCAL_ACTIVITY_CACHE_FILE: path.join(dir, 'cache.json'),
            CUSTOM_INSTRUMENTS_PATH: path.join(dir, 'instruments.json')
        });
        try {
            await verifyRoutes(server.baseUrl, pendingFile);
        } finally {
            await server.stop();
        }
        console.log('\nAll teacher registration tests passed.');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
