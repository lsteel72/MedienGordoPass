// Plan de acción · Objetivo SMART 3.1 (Indicadores › KPIs): cálculo de los 9 indicadores,
// registro manual, periodos y seguimiento de los coordinadores.
// Uso: node test/action_plan.test.js
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const signature = require('cookie-signature');

const COOKIE_SECRET = 'action-plan-test-secret';
const ROOT = path.join(__dirname, '..');
const plan = require('../services/action_plan');

const USERS = {
    dev: { email: 'plan.dev@colegioaleman.edu.co', first_name: 'Dana', last_name: 'Dev' },
    directivo: { email: 'plan.rector@colegioaleman.edu.co', first_name: 'Rita', last_name: 'Rectora' },
    coordinador: { email: 'plan.coord@colegioaleman.edu.co', first_name: 'Carlos', last_name: 'Coord' },
    profesor: { email: 'plan.profe@colegioaleman.edu.co', first_name: 'Pia', last_name: 'Profe' }
};
const ROLES = {
    [USERS.dev.email]: 'desarrollador',
    [USERS.directivo.email]: 'directivo',
    [USERS.coordinador.email]: 'coordinador',
    'otra.coord@colegioaleman.edu.co': 'coordinador'
};

const signedCookie = (name, value) => `${name}=${encodeURIComponent('s:' + signature.sign(value, COOKIE_SECRET))}`;
const adminCookie = user => `lang=es; ${signedCookie('admin_auth', 'true')}; ${signedCookie('admin_user', JSON.stringify(user))}`;

function verifyHelpers() {
    assert.deepStrictEqual(plan.yearRange('2627'), { start: '2026-08-01', end: '2027-07-31' }, 'Calendar B: August to July');
    assert.strictEqual(plan.today(new Date('2026-12-01T03:00:00Z')), '2026-11-30', 'Today is counted in Colombia (UTC-5)');
    assert.ok(plan.isNotebookLink('https://colegio.sharepoint.com/sites/x') && plan.isNotebookLink('https://www.onenote.com/notebooks/x')
        && plan.isNotebookLink('https://1drv.ms/o/x') && !plan.isNotebookLink('https://chatgpt.com/x'));

    // Registro manual
    assert.strictEqual(plan.normalizeManual('i10', {}).error, 'unknown_indicator');
    const ok = plan.normalizeManual('i1', { done: true, value: '8', total: '10', date: '2026-11-30', link: ' https://onenote.com/x ', note: '  Revisado  ' }, 'Carlos Coord', new Date('2026-11-30T15:00:00Z'));
    assert.deepStrictEqual(ok.entry, { value: 8, total: 10, done: true, date: '2026-11-30', link: 'https://onenote.com/x', note: 'Revisado', updatedBy: 'Carlos Coord', updatedAt: '2026-11-30T15:00:00.000Z' });
    for (const [body, error] of [
        [{ value: 11, total: 10 }, 'numbers'], [{ value: 3 }, 'numbers'], [{ value: -1, total: 4 }, 'numbers'],
        [{ value: 2.5, total: 4 }, 'numbers'], [{ value: 'x', total: 4 }, 'numbers'],
        [{ date: '2026-02-30' }, 'date'], [{ link: 'javascript:alert(1)' }, 'link']
    ]) {
        assert.strictEqual(plan.normalizeManual('i4', body).error, error, `${JSON.stringify(body)} gives ${error}`);
    }
    assert.deepStrictEqual(Object.keys(plan.normalizeManual('i3', {}).entry).sort(), ['done', 'updatedAt', 'updatedBy'], 'Empty numbers are allowed; the yes/no box is saved');
    const autoNote = plan.normalizeManual('i5', { value: 99, total: 100, note: 'Falta subir los OVA', done: true }).entry;
    assert.ok(autoNote.note === 'Falta subir los OVA' && !('value' in autoNote) && !('done' in autoNote), 'An automatic indicator only keeps the note, date and link');
    assert.strictEqual(plan.normalizeManual('i6', { note: 'x'.repeat(900) }).entry.note.length, 500);

    // Periodos
    assert.strictEqual(plan.normalizePeriods([{ label: 'P1', start: '2026-08-01', end: '2026-10-31' }, { label: 'P2', start: '2026-10-31', end: '2027-01-31' }]).error, 'periods', 'Periods cannot overlap');
    assert.strictEqual(plan.normalizePeriods([{ label: '', start: '2026-08-01', end: '2026-10-31' }]).error, 'periods', 'A period needs a name');
    assert.strictEqual(plan.normalizePeriods([{ label: 'P1', start: '2026-10-01', end: '2026-09-01' }]).error, 'periods');
    assert.strictEqual(plan.normalizePeriods(new Array(7).fill({ label: 'x', start: '2026-08-01', end: '2026-08-02' })).error, 'periods');
    assert.deepStrictEqual(plan.normalizePeriods([{ label: 'P2', start: '2026-11-16', end: '2027-03-31' }, { label: 'P1', start: '2026-08-01', end: '2026-11-15' }]).periods.map(p => p.label), ['P1', 'P2'], 'Periods are sorted');
    const periods = [{ label: 'P1', start: '2026-08-01', end: '2026-11-15' }, { label: 'P2', start: '2026-12-01', end: '2027-03-31' }];
    assert.strictEqual(plan.currentPeriod(periods, '2026-11-20').label, 'P1', 'Between two periods, the last one that started');
    assert.strictEqual(plan.currentPeriod(periods, '2026-07-01').label, 'P1', 'Before the first period, the first');

    // Seguimiento: un día por coordinador
    const store = {};
    assert.strictEqual(plan.recordFollowUp(store, '2627', ' Coord@X.co ', '2026-11-30'), true);
    assert.strictEqual(plan.recordFollowUp(store, '2627', 'coord@x.co', '2026-11-30'), false, 'The same day counts once');
    assert.strictEqual(plan.recordFollowUp(store, '2627', 'coord@x.co', 'ayer'), false);
    assert.deepStrictEqual(store['2627'].followUps, { 'coord@x.co': ['2026-11-30'] });
    console.log('✅ Action plan helpers: school year, today in Colombia, manual records, periods and coordinator follow-up');
}

function verifyComputation() {
    const store = {
        2627: {
            periods: [{ label: 'P1', start: '2026-08-01', end: '2026-11-15' }, { label: 'P2', start: '2026-11-16', end: '2027-03-31' }],
            followUps: { 'c1@x.co': ['2026-10-01', '2026-11-20'] },
            manual: {
                i1: { done: true, value: 8, total: 10, updatedBy: 'Rita' },
                i3: { done: true, value: 9, total: 12, updatedBy: 'Rita' }
            }
        }
    };
    const students = [
        { id: 's1', class_name: 'K3A', student_code: '1' }, { id: 's1b', class_name: '3A', student_code: '1' }, // la misma persona
        { id: 's2', class_name: 'K5B', student_code: '2' }, { id: 's3', class_name: 'K9A', student_code: '3' },
        { id: 's4', class_name: 'K10A', student_code: '4' }, { id: 's5', class_name: 'PK1', student_code: '5' },
        { id: 's6', class_name: 'sinact', student_code: '6' }
    ];
    const products = [
        { student_id: 's1b', link: 'https://colegio.sharepoint.com/onenote/ova', created_at: '2026-09-10T15:00:00Z', updated_at: '2026-09-10T15:00:00Z' },
        { student_id: 's4', link: 'https://genial.ly/x', created_at: '2026-11-20T15:00:00Z', updated_at: null },
        { student_id: 's2', link: 'no es un vínculo', created_at: '2026-11-20T15:00:00Z' },
        { student_id: 's3', link: 'https://genial.ly/y', created_at: '2025-09-01T15:00:00Z', updated_at: '2025-09-01T15:00:00Z' } // otro año
    ];
    const courses = [
        { className: 'K3A', subject: 'aleman', status: 'en_desarrollo', teacherId: 't1' },
        { className: 'K3A', subject: 'ingles', status: 'pendiente', teacherId: 't1' },
        { className: 'K5B', subject: 'espanol', status: 'pendiente', teacherId: null },
        { className: 'K10A', subject: 'aleman', status: 'en_desarrollo', teacherId: 't2' }, // fuera de K3 a K9
        { className: 'K4A', subject: 'musica', status: 'en_desarrollo', teacherId: 't3' } // no es de idiomas
    ];
    const teachers = [
        { email: 't1@x.co', subject: 'aleman', training_completed: true },
        { email: 't2@x.co', subject: 'ingles', training_completed: false },
        { email: 't3@x.co', subject: 'musica', training_completed: true },
        { email: 't4@x.co', subject: 'espanol', training_completed: false, exempt: true }
    ];
    const result = plan.computePlan({
        year: '2627', day: '2026-11-30', store, students, products, courses, teachers,
        assignedSegments: { 't1@x.co': ['primaria'], 't2@x.co': ['preescolar'], 't3@x.co': ['secundaria'], 't4@x.co': ['primaria'] },
        mappingSegments: {},
        responses: [{ student_id: 's1' }, { student_id: 's2' }, { student_id: 's4' }],
        coordinators: ['c1@x.co', 'C2@x.co']
    });
    const get = id => result.indicators.find(i => i.id === id);
    assert.strictEqual(result.indicators.length, 9);
    assert.strictEqual(result.period.label, 'P2', 'Today falls in P2');

    assert.deepStrictEqual([get('i1').pct, get('i1').status], [80, 'met'], '1: guide published and 80% of observed lessons');
    assert.deepStrictEqual([get('i2').value, get('i2').total, get('i2').status], [1, 2, 'progress'], '2: only one coordinator followed up in P2');
    assert.deepStrictEqual(get('i2').detail.coordinators, [{ email: 'c1@x.co', days: 1, last: '2026-11-20' }, { email: 'c2@x.co', days: 0, last: null }]);
    assert.deepStrictEqual([get('i3').status, get('i3').pct], ['met', 75], '3: the training took place; attendance is extra data');
    assert.strictEqual(get('i4').status, 'empty', '4: nothing recorded yet');
    assert.strictEqual(get('i4').detail.suggestedTotal, 2, '4: suggested total = language teachers who are not exempt');
    assert.deepStrictEqual([get('i5').value, get('i5').total, get('i5').detail.notebook], [1, 3, 1],
        '5: K3-K9 only, one person per code, a product of another year or with an invalid link does not count');
    assert.strictEqual(get('i6').status, 'empty');
    assert.deepStrictEqual([get('i7').value, get('i7').total, get('i7').detail.teachersActive, get('i7').detail.teachers, get('i7').detail.withoutTeacher],
        [1, 3, 1, 1, 1], '7: language classes in K3-K9 only');
    assert.deepStrictEqual(get('i7').detail.pending, [{ className: 'K3A', subject: 'ingles' }, { className: 'K5B', subject: 'espanol' }]);
    assert.deepStrictEqual([get('i8').value, get('i8').total], [1, 3], '8: participants with a product in the current period');
    assert.deepStrictEqual(get('i8').detail.periods.map(p => [p.label, p.value, p.total]), [['P1', 1, 3], ['P2', 1, 3]]);
    assert.deepStrictEqual([get('i9').value, get('i9').total, get('i9').status], [1, 2, 'progress'], '9: preschool and primary, exempt teachers excluded');
    assert.deepStrictEqual(result.summary, { met: 2, progress: 5, empty: 2, total: 9 });

    // Sin periodos: se mide el año completo; un indicador manual sin Sí no se cumple aunque llegue al 70 %
    const bare = plan.computePlan({ year: '2627', day: '2026-11-30', store: { 2627: { manual: { i1: { done: false, value: 9, total: 10 } } } } });
    assert.deepStrictEqual([bare.period.label, bare.period.start, bare.period.end, bare.periods.length], [null, '2026-08-01', '2027-07-31', 0]);
    assert.strictEqual(bare.indicators.find(i => i.id === 'i1').status, 'progress', 'Without the guide, indicator 1 is not met');
    assert.deepStrictEqual(bare.summary, { met: 0, progress: 1, empty: 8, total: 9 }, 'With no data, the automatic indicators show no data');
    console.log('✅ Action plan: the 9 indicators from fixtures (automatic 2, 5, 7, 8, 9 and manual 1, 3, 4, 6)');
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

async function verifyRoutes(baseUrl, planFile) {
    const call = (who, route, { method = 'GET', body } = {}) => fetch(`${baseUrl}${route}`, {
        method, redirect: 'manual',
        headers: { Cookie: adminCookie(USERS[who]), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined
    });
    const readPlan = () => { try { return JSON.parse(fs.readFileSync(planFile, 'utf8')); } catch (e) { return {}; } };

    // Los tres perfiles ven el plan; el profesor no entra
    const coordView = await (await call('coordinador', '/api/admin/action-plan')).json();
    assert.ok(coordView.success && coordView.indicators.length === 9 && coordView.noDatabase === true);
    assert.deepStrictEqual([coordView.canEdit, coordView.canConfigure], [true, false], 'The coordinator records, but does not set periods');
    const year = coordView.year;
    assert.ok(/^\d{4}$/.test(year));
    const devView = await (await call('dev', '/api/admin/action-plan?year=' + year)).json();
    assert.deepStrictEqual([devView.canEdit, devView.canConfigure], [true, true]);
    assert.strictEqual((await call('directivo', '/api/admin/action-plan')).status, 200);
    assert.strictEqual((await call('profesor', '/api/admin/action-plan')).status, 302);

    // 2. La consulta del coordinador queda anotada (una por día); la del directivo no
    let followUps = {};
    for (let i = 0; i < 20 && !Object.keys(followUps).length; i++) {
        await new Promise(resolve => setTimeout(resolve, 100));
        followUps = (readPlan()[year] || {}).followUps || {};
    }
    assert.deepStrictEqual(Object.keys(followUps), [USERS.coordinador.email], 'Only the coordinator visit is recorded');
    assert.strictEqual(followUps[USERS.coordinador.email].length, 1);
    await call('coordinador', '/api/admin/indicators');
    await new Promise(resolve => setTimeout(resolve, 200));
    assert.strictEqual(readPlan()[year].followUps[USERS.coordinador.email].length, 1, 'A second visit the same day is not counted again');

    // Registro manual: los tres perfiles; validación
    const save = (who, id, body) => call(who, '/api/admin/action-plan/' + id, { method: 'POST', body: { year, ...body } });
    let response = await save('coordinador', 'i1', { done: true, value: 7, total: 10, note: '<img src=x onerror=alert(1)>', link: 'https://colegio.sharepoint.com/guia' });
    assert.strictEqual(response.status, 200);
    const after = await (await call('directivo', '/api/admin/action-plan?year=' + year)).json();
    const i1 = after.indicators.find(i => i.id === 'i1');
    assert.deepStrictEqual([i1.pct, i1.status, i1.manual.updatedBy, i1.manual.note], [70, 'met', 'Carlos Coord', '<img src=x onerror=alert(1)>'],
        'The record is shared with the other profiles (the note is shown escaped in the panel)');
    assert.strictEqual((await save('directivo', 'i4', { value: 30, total: 77 })).status, 200);
    assert.strictEqual((await save('dev', 'i7', { note: 'Completar el mapeo de K7 a K9' })).status, 200);
    assert.strictEqual((await save('profesor', 'i4', { value: 1, total: 2 })).status, 302);
    for (const [id, body, status, code] of [
        ['i4', { value: 9, total: 3 }, 400, 'numbers'], ['i6', { link: 'ftp://x' }, 400, 'link'],
        ['i3', { date: '30/11/2026' }, 400, 'date'], ['i10', {}, 404, 'unknown_indicator']
    ]) {
        response = await save('coordinador', id, body);
        assert.strictEqual(response.status, status, `${id} ${JSON.stringify(body)}`);
        assert.strictEqual((await response.json()).code, code);
    }
    const stored = readPlan()[year];
    assert.deepStrictEqual(Object.keys(stored.manual).sort(), ['i1', 'i4', 'i7']);
    assert.ok(stored.followUps[USERS.coordinador.email], 'Saving a record keeps the follow-up log');

    // Periodos: solo el desarrollador
    const periods = [{ label: 'Periodo 1', start: '2026-08-01', end: '2026-11-15' }, { label: 'Periodo 2', start: '2026-11-16', end: '2027-03-31' }];
    assert.strictEqual((await call('coordinador', '/api/admin/action-plan/periods', { method: 'POST', body: { year, periods } })).status, 403);
    assert.strictEqual((await call('dev', '/api/admin/action-plan/periods', { method: 'POST', body: { year, periods: [periods[0], { ...periods[1], start: '2026-11-01' }] } })).status, 400);
    assert.strictEqual((await call('dev', '/api/admin/action-plan/periods', { method: 'POST', body: { year, periods } })).status, 200);
    const withPeriods = await (await call('dev', '/api/admin/action-plan?year=' + year)).json();
    assert.deepStrictEqual(withPeriods.periods.map(p => p.label), ['Periodo 1', 'Periodo 2']);
    assert.deepStrictEqual(Object.keys(readPlan()[year].manual).sort(), ['i1', 'i4', 'i7'], 'Saving periods keeps the records');

    // El panel: la sección del plan en KPIs; el botón de periodos solo para el desarrollador
    const devPanel = await (await call('dev', '/admin')).text();
    const coordPanel = await (await call('coordinador', '/admin')).text();
    assert.ok(devPanel.includes('id="plan-accion-card"') && devPanel.includes('id="planPeriods"') && devPanel.includes("extraCards: ['plan-accion-card']"));
    assert.ok(coordPanel.includes('id="plan-accion-card"') && !coordPanel.includes('id="planPeriods"'), 'Coordinators see the plan without the period editor');
    assert.ok(devPanel.includes('Plan de acción · Objetivo SMART 3.1'));
    console.log('✅ Action plan routes: the three profiles view and record, the developer sets periods, coordinator visits are logged once a day');
}

function verifyTranslations() {
    // Todas las claves del plan existen en alemán, inglés y español
    const dict = require('../public/js/i18n-admin.js');
    const langs = ['de', 'en', 'es'].map(lang => [lang, dict[lang] || {}]);
    const source = fs.readFileSync(path.join(ROOT, 'views', 'admin', 'dashboard.ejs'), 'utf8');
    const keys = new Set(source.match(/adm_plan_[a-z0-9_]+/g));
    plan.INDICATORS.forEach(({ id, kind, withDone }) => {
        ['titulo', 'texto', ...(kind === 'auto' ? ['fuente'] : ['valor', 'total']), ...(withDone ? ['done'] : [])].forEach(k => keys.add(`adm_plan_${id}_${k}`));
    });
    ['met', 'progress', 'empty'].forEach(s => keys.add('adm_plan_estado_' + s));
    // Las claves que el panel arma con variables (adm_plan_${item.id}_…) no son claves reales
    [...keys].filter(k => /_$/.test(k)).forEach(k => keys.delete(k));
    for (const [lang, table] of langs) {
        const missing = [...keys].filter(k => !table[k]);
        assert.deepStrictEqual(missing, [], `${lang}: missing ${missing.join(', ')}`);
    }
    console.log(`✅ Action plan texts: ${keys.size} keys in German, English and Spanish`);
}

async function run() {
    verifyHelpers();
    verifyComputation();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'medienpass-plan-'));
    const rolesFile = path.join(dir, 'teacher_roles.json');
    const planFile = path.join(dir, 'action_plan.json');
    fs.writeFileSync(rolesFile, JSON.stringify(ROLES));
    try {
        const server = await startTestServer({
            TEACHER_ROLES_FILE: rolesFile,
            ACTION_PLAN_FILE: planFile,
            LOCAL_ACTIVITY_CACHE_FILE: path.join(dir, 'cache.json'),
            CUSTOM_INSTRUMENTS_PATH: path.join(dir, 'instruments.json')
        });
        try {
            await verifyRoutes(server.baseUrl, planFile);
        } finally {
            await server.stop();
        }
        verifyTranslations();
        console.log('\nAll action plan tests passed.');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
