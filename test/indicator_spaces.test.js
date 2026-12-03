// Indicadores reorganizados: «Docentes y capacitación» (services/teacher_training.js) y
// «Estudiantes y retos» (services/student_progress.js), con sus rutas, el panel y los textos.
// Uso: node test/indicator_spaces.test.js
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const signature = require('cookie-signature');

const COOKIE_SECRET = 'indicator-spaces-secret';
const ROOT = path.join(__dirname, '..');
const teacherTraining = require('../services/teacher_training');
const studentProgress = require('../services/student_progress');
const indicators = require('../services/indicators');

function verifyTeacherTraining() {
    const teachers = [
        { id: 't1', first_name: 'Ana', last_name: 'Alemán', email: 'ana@x.co', subject: 'aleman', training_completed: true, training_score: 92, training_date: '2026-10-01' },
        { id: 't2', first_name: 'Beto', last_name: 'Inglés', email: 'beto@x.co', subject: 'ingles', training_completed: false, training_score: 58 },
        { id: 't3', first_name: 'Caro', last_name: 'Música', email: 'caro@x.co', subject: 'musica', training_completed: false },
        { id: 't4', first_name: 'Dani', last_name: 'Exento', email: 'DANI@x.co', subject: 'aleman', training_completed: false },
        { id: 't5', first_name: 'Eva', last_name: 'Sin', email: 'eva@x.co', subject: '', training_completed: true, training_score: 80 }
    ];
    const exemptions = { 'dani@x.co': { reason: 'Licencia', by: 'dev@x.co', date: '2026-11-08' } };
    const result = teacherTraining.buildTeacherTraining({
        teachers, exemptions,
        segmentsOf: t => (t.id === 't1' ? ['primaria'] : t.id === 't2' ? ['primaria', 'secundaria'] : []),
        reviewOf: t => (t.id === 't3' ? { mapped: [{ subject: 'arte', classes: ['K3A'] }], suggested: 'arte', mismatch: true } : { mapped: [], suggested: null, mismatch: false }),
        courses: [{ teacherId: 't2', status: 'en_desarrollo' }, { teacherId: 't2', status: 'pendiente' }, { teacherId: null, status: 'pendiente' }],
        subjectIds: ['aleman', 'ingles', 'musica']
    });
    const s = result.summary;
    assert.deepStrictEqual([s.total, s.trained, s.untrained, s.exempt, s.pct, s.goal], [4, 2, 2, 1, 50, 70], 'Exempt teachers are out of the base');
    assert.strictEqual(s.needed, 1, 'One more trained teacher reaches 70 % of 4 (3)');
    assert.strictEqual(s.mismatches, 1);
    // El mismo porcentaje que el indicador a
    const indicator = indicators.computeIndicators({ students: [], assignedSegments: {}, mappingSegments: {}, teachers: teachers.map(t => ({ ...t, exempt: !!exemptions[t.email.toLowerCase()] })) });
    assert.deepStrictEqual([indicator.teachers.value, indicator.teachers.total, indicator.teachers.pct], [s.trained, s.total, s.pct], 'Same numbers as indicator a');

    const byId = id => result.teachers.find(t => t.id === id);
    assert.deepStrictEqual([byId('t2').status, byId('t2').attempted, byId('t2').failed, byId('t2').courses, byId('t2').coursesActive], ['untrained', true, true, 2, 1]);
    assert.deepStrictEqual([byId('t3').attempted, byId('t3').suggested, byId('t3').mismatch], [false, 'arte', true]);
    assert.deepStrictEqual([byId('t4').status, byId('t4').reason, byId('t4').countsInGoal], ['exempt', 'Licencia', false], 'Exemptions are matched by email without case');
    assert.strictEqual(byId('t1').date, '2026-10-01');
    assert.deepStrictEqual(result.teachers.map(t => t.name), ['Ana Alemán', 'Beto Inglés', 'Caro Música', 'Dani Exento', 'Eva Sin'], 'Sorted by name');
    assert.deepStrictEqual(result.bySubject.map(r => [r.subject, r.trained, r.total]), [['aleman', 1, 1], ['ingles', 0, 1], ['musica', 0, 1], ['_sin', 1, 1]],
        'By subject: in the subject order, teachers without a subject last, exempt left out');
    assert.deepStrictEqual(result.bySegment.find(r => r.segment === 'primaria'), { segment: 'primaria', total: 2, trained: 1, pct: 50 });
    assert.deepStrictEqual(teacherTraining.buildTeacherTraining({ teachers: [] }).summary, { total: 0, trained: 0, untrained: 0, exempt: 0, pct: 0, goal: 70, needed: 0, mismatches: 0 });
    console.log('✅ Teachers and training: trained, not trained and exempt with the rule of indicator a; courses, attempts and subjects');
}

function verifyStudentProgress() {
    const students = [
        { id: 'a1', class_name: 'K5A', student_code: '10', full_name: 'Zoe Zapata Pérez' },
        { id: 'a2', class_name: '5A', student_code: '10', full_name: 'Zoe Zapata Pérez' }, // la misma persona
        { id: 'b1', class_name: 'K5A', student_code: '20', full_name: 'Ana Gómez Ruiz' },
        { id: 'c1', class_name: 'K5A', student_code: '30', full_name: 'Luis Díaz Mora' },
        { id: 'd1', class_name: 'K7B', student_code: '40', full_name: 'Mía Ríos Paz' },
        { id: 'x1', class_name: 'sinact', student_code: '50', full_name: 'Fuera' }
    ];
    // a1 ganó R0 y R1 de alemán; a2 (la misma persona) tiene R2 en curso con 40 %; b1 ganó los 7 de alemán
    const status = {
        'a1|aleman': { 0: { won: true, started: true, pct: 90 }, 1: { won: true, started: true, pct: 85 } },
        'a2|aleman': { 2: { won: false, started: true, pct: 40 }, 1: { won: false, started: true, pct: 50 } },
        'b1|aleman': Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(n => [n, { won: true, started: true, pct: 100 }])),
        'd1|ingles': { 3: { won: false, started: true, pct: 20 } }
    };
    const retoStatus = (st, subject) => [0, 1, 2, 3, 4, 5, 6].map(n => ({ n, won: false, started: false, pct: 0, ...((status[`${st.id}|${subject}`] || {})[n] || {}) }));
    const enabledFor = key => (key === 'K5A' ? { aleman: true } : {});

    const summary = studentProgress.buildClassSummary({ students, subjects: ['aleman', 'ingles'], subject: 'aleman', retoStatus, enabledFor });
    assert.deepStrictEqual(summary.classes.map(c => c.className), ['K5A'], 'Only classes with the subject enabled or started; 5A is K5A; sinact is left out');
    const k5 = summary.classes[0].subjects.aleman;
    assert.deepStrictEqual([summary.classes[0].total, k5.started, k5.complete, k5.avgWon], [3, 2, 1, 3], 'Three people (the repeated code counts once); average (2 + 7 + 0) / 3');
    assert.deepStrictEqual(k5.retos.slice(0, 3).map(r => [r.won, r.inProgress]), [[2, 0], [2, 0], [1, 1]]);

    const all = studentProgress.buildClassSummary({ students, subjects: ['aleman', 'ingles'], subject: 'all', retoStatus, enabledFor });
    assert.deepStrictEqual(all.classes.map(c => c.className), ['K5A', 'K7B'], 'With all subjects, a class appears when any subject is enabled or started');
    assert.deepStrictEqual([all.classes[1].subjects.ingles.started, all.classes[1].subjects.aleman.enabled], [1, false]);

    const sortKey = name => { const p = name.toUpperCase().split(' '); return p.length > 2 ? p.slice(-2).join(' ') + ' ' + p.slice(0, -2).join(' ') : name.toUpperCase(); };
    const one = studentProgress.buildClassStudents({ students, subjects: ['aleman', 'ingles'], subject: 'aleman', className: 'K5A', retoStatus, enabledFor, sortKey });
    assert.deepStrictEqual(one.students.map(s => s.name), ['Luis Díaz Mora', 'Ana Gómez Ruiz', 'Zoe Zapata Pérez'], 'Sorted by surname');
    const zoe = one.students.find(s => s.name.startsWith('Zoe')).subjects.aleman;
    assert.deepStrictEqual(zoe.retos.slice(0, 3).map(r => [r.won, r.started, r.pct]), [[true, true, 90], [true, true, 85], [false, true, 40]],
        'The best result of each challenge across the records of the same person');
    assert.deepStrictEqual([zoe.wonCount, zoe.status], [2, 'progress']);
    assert.strictEqual(one.students.find(s => s.name.startsWith('Ana')).subjects.aleman.status, 'complete');
    assert.strictEqual(one.students.find(s => s.name.startsWith('Luis')).subjects.aleman.status, 'none');
    assert.ok(!JSON.stringify(one).includes('student_code') && !/"(10|20|30)"/.test(JSON.stringify(one)), 'No student codes are sent');

    const allStudents = studentProgress.buildClassStudents({ students, subjects: ['aleman', 'ingles'], subject: 'all', className: 'K5A', retoStatus, enabledFor, sortKey });
    assert.deepStrictEqual(allStudents.subjects, ['aleman'], 'All subjects: only the enabled ones and those somebody started');
    assert.deepStrictEqual(allStudents.students.map(s => [s.totalWon, s.totalRetos]), [[0, 7], [7, 7], [2, 7]]);
    assert.deepStrictEqual(studentProgress.buildClassStudents({ students, subjects: ['aleman'], subject: 'aleman', className: 'K9Z', retoStatus }).students, []);
    assert.deepStrictEqual(studentProgress.classOptions(students).map(c => [c.className, c.total]), [['K5A', 3], ['K7B', 1]]);
    console.log('✅ Students and challenges: one person per code, best result per challenge, class summary and per-student bars, no codes');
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
    dev: { email: 'spaces.dev@colegioaleman.edu.co', first_name: 'Dana', last_name: 'Dev' },
    coordinador: { email: 'spaces.coord@colegioaleman.edu.co', first_name: 'Carlos', last_name: 'Coord' },
    directivo: { email: 'spaces.rector@colegioaleman.edu.co', first_name: 'Rita', last_name: 'Rectora' },
    profesor: { email: 'spaces.profe@colegioaleman.edu.co', first_name: 'Pia', last_name: 'Profe' }
};
const signedCookie = (name, value) => `${name}=${encodeURIComponent('s:' + signature.sign(value, COOKIE_SECRET))}`;
const adminCookie = user => `lang=es; ${signedCookie('admin_auth', 'true')}; ${signedCookie('admin_user', JSON.stringify(user))}`;

async function verifyRoutesAndPanel(baseUrl) {
    const call = (who, route) => fetch(`${baseUrl}${route}`, { redirect: 'manual', headers: { Cookie: adminCookie(USERS[who]) } });
    for (const who of ['dev', 'coordinador', 'directivo']) {
        const training = await (await call(who, '/api/admin/teacher-training')).json();
        assert.ok(training.success && training.summary && Array.isArray(training.teachers), `${who} opens Teachers and training`);
        assert.strictEqual(training.canEdit, who === 'dev', 'Only the developer corrects subjects and exemptions');
        const progress = await (await call(who, '/api/admin/student-progress?subject=aleman')).json();
        assert.ok(progress.success && progress.mode === 'classes' && Array.isArray(progress.classes), `${who} opens Students and challenges`);
    }
    for (const route of ['/api/admin/teacher-training', '/api/admin/student-progress']) {
        assert.strictEqual((await call('profesor', route)).status, 302, `A teacher without a panel profile cannot open ${route}`);
    }
    const byClass = await (await call('coordinador', '/api/admin/student-progress?class=5A&subject=all')).json();
    assert.ok(byClass.success && byClass.mode === 'students' && byClass.className === 'K5A', '5A is read as K5A');
    assert.strictEqual((await call('dev', '/api/admin/student-progress?subject=nada')).status, 400);
    assert.strictEqual((await call('dev', '/api/admin/student-progress?class=sinact')).status, 400);

    const devPanel = await (await call('dev', '/admin')).text();
    const coordPanel = await (await call('coordinador', '/admin')).text();
    for (const panel of [devPanel, coordPanel]) {
        assert.ok(panel.includes('id="docentes-capacitacion-card"') && panel.includes('id="estudiantes-retos-card"'), 'Both new spaces are in the panel');
        assert.ok(panel.includes('data-sub="docentes_capacitacion"') && panel.includes('data-sub="estudiantes_retos"'), 'Both are in the menu');
        assert.ok(!panel.includes('id="kmk-docente-card"') && !panel.includes('id="avance-retos-card"') && !panel.includes('data-sub="kmk"') && !panel.includes('data-sub="avance"'),
            'The old KMK and Avance retos spaces are replaced');
        assert.ok(panel.includes("kmk: 'docentes_capacitacion'") && panel.includes("avance: 'estudiantes_retos'"), 'Old links lead to the new spaces');
        assert.strictEqual((panel.match(/class="ind-purpose"/g) || []).length >= 2, true, 'Each space says what it is for');
    }
    assert.ok(devPanel.includes('data-tt-tab="quiz"') && !coordPanel.includes('data-tt-tab="quiz"'), 'The KMK quiz is only for the developer');
    console.log('✅ New spaces: routes for the three profiles, 5A read as K5A, old menu entries replaced and their links redirected');
}

function verifyTexts() {
    const dict = require('../public/js/i18n-admin.js');
    const source = fs.readFileSync(path.join(ROOT, 'views', 'admin', 'dashboard.ejs'), 'utf8') + fs.readFileSync(path.join(ROOT, 'views', 'partials', 'admin-sidebar.ejs'), 'utf8');
    const keys = [...new Set(source.match(/adm_(tt|sp|ind_para_que|nav_docentes_capacitacion|nav_estudiantes_retos)[a-z0-9_]*/g))].filter(k => !k.endsWith('_'));
    ['none', 'progress', 'complete'].forEach(s => keys.push('adm_sp_estado_' + s));
    for (const lang of ['de', 'en', 'es']) {
        const missing = keys.filter(k => !(dict[lang] || {})[k]);
        assert.deepStrictEqual(missing, [], `${lang}: missing ${missing.join(', ')}`);
    }
    console.log(`✅ Texts of the new spaces: ${keys.length} keys in German, English and Spanish`);
}

async function run() {
    verifyTeacherTraining();
    verifyStudentProgress();
    verifyTexts();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'medienpass-spaces-'));
    const rolesFile = path.join(dir, 'teacher_roles.json');
    fs.writeFileSync(rolesFile, JSON.stringify({ [USERS.dev.email]: 'desarrollador', [USERS.coordinador.email]: 'coordinador', [USERS.directivo.email]: 'directivo' }));
    try {
        const server = await startTestServer({
            TEACHER_ROLES_FILE: rolesFile,
            ACTION_PLAN_FILE: path.join(dir, 'action_plan.json'),
            LOCAL_ACTIVITY_CACHE_FILE: path.join(dir, 'cache.json'),
            CUSTOM_INSTRUMENTS_PATH: path.join(dir, 'instruments.json')
        });
        try {
            await verifyRoutesAndPanel(server.baseUrl);
        } finally {
            await server.stop();
        }
        console.log('\nAll indicator space tests passed.');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
