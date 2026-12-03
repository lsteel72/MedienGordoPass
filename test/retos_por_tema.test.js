// Pedidos del 2-dic-2026:
// - Reto 0 con 6 niveles: el 3 es «Preguntas por materia de las competencias KMK» (numeradas, con su competencia).
// - Retos por tema de los planificadores (data_planner_topics.js; piloto: Ciencias, primer periodo): el docente
//   elige un tema y lo carga en el editor; mismas ids, KMK, pregunta de IA y posición de la respuesta correcta.
// - Preguntas por materia de Ciencias con los temas del planificador de cada grado.
// - Resumen de KPIs según el perfil, «Mis indicadores» del docente y eliminar/restaurar materias.
// Uso: node test/retos_por_tema.test.js
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const signature = require('cookie-signature');

const COOKIE_SECRET = 'retos-por-tema-secret';
const ROOT = path.join(__dirname, '..');
const LANGS = ['es', 'de', 'en'];
const { TOPICS, topicPacks, topicsFor, reto0SubjectQuestions } = require('../data_planner_topics');
const { generateEvidenceForReto } = require('../data_questions');
const legacyPositions = require('./fixtures/legacy_correct_positions.json');

const radios = list => list.filter(q => q.type === 'radio_group');
const holes = text => /undefined|\[object|\$\{|null/.test(text);

function verifyTopicRetos() {
    assert.ok(TOPICS.length >= 30, 'Science topics of the first period, K3 to K12');
    for (let g = 3; g <= 12; g++) assert.ok(topicsFor('ciencias', g).length >= 3, `K${g} has at least 3 topics`);
    assert.strictEqual(topicsFor('aleman', 8).length, 0, 'Only Science for now');
    assert.strictEqual(new Set(TOPICS.map(t => t.id)).size, TOPICS.length, 'Unique topic ids');
    let mentions = 0, total = 0;
    for (const topic of TOPICS) {
        const packs = topicPacks(topic);
        for (let n = 1; n <= 6; n++) {
            const normal = radios(generateEvidenceForReto(n, topic.subject, topic.grade));
            const own = radios(generateEvidenceForReto(n, topic.subject, topic.grade, packs));
            assert.strictEqual(own.length, 6, `${topic.id} reto ${n}: 6 questions`);
            own.forEach((q, i) => {
                const where = `${topic.id} reto ${n} q${i + 1}`;
                assert.strictEqual(q.id, normal[i].id, `${where}: same id`);
                assert.strictEqual(q.kmk, normal[i].kmk, `${where}: same KMK subcompetence`);
                assert.strictEqual(!!q.ai, !!normal[i].ai, `${where}: same AI question`);
                assert.strictEqual(q.options.findIndex(o => o.correct), legacyPositions[`r${n}q${i + 1}`], `${where}: the right answer keeps its position`);
                LANGS.forEach(lang => assert.ok(q.label[lang] && q.options.every(o => o[lang]) && (!q.hint || q.hint[lang]), `${where}: ${lang}`));
                assert.ok(!holes(JSON.stringify([q.label, q.options, q.hint])), `${where}: no holes`);
                const pack = packs.primary || packs.full;
                total++;
                if (JSON.stringify(q).includes(pack.es.topic)) mentions++;
            });
        }
    }
    assert.ok(mentions / total > 0.6, `Most questions name their topic (${mentions} of ${total})`);
    console.log(`✅ Challenges by topic: ${TOPICS.length} topics, ${total} questions with the same ids, KMK, AI question and answer positions`);
}

function verifyReto0Planner() {
    for (let g = 3; g <= 12; g++) {
        const list = reto0SubjectQuestions('ciencias', g, { simple: g <= 5 });
        assert.deepStrictEqual(list.map(q => q.id), [1, 2, 3, 4].map(n => `reto0_ciencias_q${n}`), `K${g}: same ids`);
        assert.deepStrictEqual(list.map(q => q.kmk), [1, 5, 3, 6], `K${g}: each question says its KMK competence`);
        const first = topicsFor('ciencias', g)[0].title;
        LANGS.forEach(lang => assert.ok(list[0].label[lang].includes(first[lang]) && !holes(JSON.stringify(list)), `K${g} (${lang}) names the first topic`));
    }
    assert.strictEqual(reto0SubjectQuestions('musica', 8), null, 'Without planner topics the questions stay');
    const { getReto0ForSubject } = require('../data_reto0');
    for (const subject of ['aleman', 'tecnologia', 'matematicas', 'mint_sach']) {
        const subjectQuestions = getReto0ForSubject(subject).evidence.filter(q => q.id.startsWith('reto0_'));
        assert.strictEqual(subjectQuestions.length, 4, `${subject}: 4 subject questions`);
        assert.ok(subjectQuestions.every(q => q.kmk >= 1 && q.kmk <= 6), `${subject}: each one has its KMK competence`);
    }
    console.log('✅ Reto 0: subject questions with their KMK competence; Science uses the first planner topics of each grade');
}

function verifyTexts() {
    const files = { est: '../public/js/i18n.js', doc: '../public/js/i18n-docentes.js', adm: '../public/js/i18n-admin.js' };
    const sources = [
        'views/activity.ejs', 'views/partials/instruments-sidebar.ejs', 'public/js/instrument-editor.js',
        'views/teacher/progress.ejs', 'views/admin/dashboard.ejs'
    ].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
    const keys = [...new Set(sources.match(/(est_r0_panel3|doc_inst_temas|doc_mis_ind|adm_rs|adm_mat_(eliminar|confirmar_eliminar|eliminada|eliminadas|eliminadas_ayuda|restaurar|restaurada))[a-z0-9_]*/g))]
        .filter(k => !k.endsWith('_'));
    // Claves armadas en el JavaScript
    ['directivo', 'coordinador', 'desarrollador'].forEach(r => keys.push('adm_rs_lead_' + r, 'adm_rs_rol_' + r));
    for (const key of new Set(keys)) {
        const dict = require(files[key.split('_')[0]]);
        LANGS.forEach(lang => assert.ok((dict[lang] || {})[key], `${lang}: missing ${key}`));
    }
    console.log(`✅ Texts: ${new Set(keys).size} new keys in German, English and Spanish`);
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
        env: { ...process.env, PORT: String(port), SUPABASE_URL: '', SUPABASE_ANON_KEY: '', COOKIE_SECRET, PHIDIAS_BASE_URL: '', PHIDIAS_TOKEN: '', ...env },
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
    dev: { email: 'tema.dev@colegioaleman.edu.co', first_name: 'Dana', last_name: 'Dev' },
    coordinador: { email: 'tema.coord@colegioaleman.edu.co', first_name: 'Carlos', last_name: 'Coord' }
};
const signedCookie = (name, value) => `${name}=${encodeURIComponent('s:' + signature.sign(value, COOKIE_SECRET))}`;
const adminCookie = user => `lang=es; ${signedCookie('admin_auth', 'true')}; ${signedCookie('admin_user', JSON.stringify(user))}`;
const teacherCookie = `lang=es; ${signedCookie('teacher_auth', 'true')}; ${signedCookie('teacher_data', JSON.stringify({ email: 'profe.ciencias@colegioaleman.edu.co', subject: 'ciencias', first_name: 'Ana' }))}`;
const studentCookie = (cls, id) => `lang=es; ${signedCookie('student_id', id)}; ${signedCookie('student_data', JSON.stringify({ id, username: id, class_name: cls }))}`;

async function verifyServer(baseUrl) {
    const get = (route, cookie) => fetch(`${baseUrl}${route}`, { redirect: 'manual', headers: cookie ? { Cookie: cookie } : {} });

    // Retos por tema: lista y preguntas para el editor
    const list = await (await get('/api/topic-retos?subject=ciencias&grade=8', teacherCookie)).json();
    assert.ok(list.success && list.topics.length === 4, 'K8 Science: 4 topics (Biology and Chemistry)');
    assert.ok(list.topics.every(t => t.title && t.title.es && t.area && !t.full && !t.primary), 'The list has titles, not the packs');
    assert.deepStrictEqual((await (await get('/api/topic-retos?subject=aleman&grade=8', teacherCookie)).json()).topics, []);
    const one = await (await get('/api/topic-retos/cie-p1-k8-modelos-atomicos/1', teacherCookie)).json();
    assert.ok(one.success && one.questions.length === 6, '6 questions for the editor');
    assert.deepStrictEqual(one.questions.map(q => q.id), [1, 2, 3, 4, 5, 6].map(n => `r1_ciencias_k8_q${n}`));
    assert.ok(JSON.stringify(one.questions).includes('modelos atómicos'), 'They are about the topic');
    assert.strictEqual((await get('/api/topic-retos/nada/1', teacherCookie)).status, 404);
    assert.strictEqual((await get('/api/topic-retos/cie-p1-k8-modelos-atomicos/9', teacherCookie)).status, 400);
    assert.notStrictEqual((await get('/api/topic-retos?subject=ciencias&grade=8')).status, 200, 'Only teachers');
    const editor = await (await get('/teacher/student-preview', teacherCookie)).text();
    assert.ok(editor.includes('id="topicRetosBlock"') && editor.includes('loadTopicIntoEditor()') && editor.includes('const plannerReto0 = {"ciencias"'),
        'The editor offers the planner topics and the preview knows the per-grade Science questions');

    // Reto 0: 6 niveles; el 3 con las preguntas de la materia numeradas y su competencia KMK
    const page = await (await get('/profile?subject=ciencias', studentCookie('K8A', 'local_tema_k8'))).text();
    assert.ok(page.includes('id="panel-6"') && !page.includes('id="panel-7"'), 'Six levels');
    assert.strictEqual((page.match(/class="reto0-step"/g) || []).length, 6, 'Six step buttons');
    const level2 = page.slice(page.indexOf('id="panel-content-2"'), page.indexOf('id="panel-content-3"'));
    const level3 = page.slice(page.indexOf('id="panel-content-3"'), page.indexOf('id="panel-content-4"'));
    assert.ok(level2.includes('id="name"') && !level2.includes('reto0_ciencias_q1'), 'Level 2: only the personal data');
    assert.ok(level3.includes('id="reto0_ciencias_q1"') && level3.includes('id="reto0_ciencias_q4"'), 'Level 3: the 4 subject questions');
    assert.strictEqual((level3.match(/class="kmk-question-num"/g) || []).length, 4, 'Numbered');
    assert.ok(level3.includes('KMK 1 · Buscar, procesar y archivar') && level3.includes('id="panel3Status"'), 'With their KMK competence and what is missing');
    assert.ok(level3.includes('«Metabolismo: fotosíntesis y nutrición»'), 'K8 Science asks about the first planner topic');
    assert.ok(page.includes('Preguntas por materia de las competencias KMK') && page.includes('saveProfileModule(4, this)'), 'The teachers level is now the 4th');
    const tech = await (await get('/profile?subject=tecnologia', studentCookie('K4A', 'local_tema_k4'))).text();
    const techLevel3 = tech.slice(tech.indexOf('id="panel-content-3"'), tech.indexOf('id="panel-content-4"'));
    assert.ok(techLevel3.includes('id="reto0_tec_q1"'), 'Technology questions (reto0_tec_…) are in level 3 too');

    // Mis indicadores del docente (sin base de datos responde vacío)
    const mine = await (await get('/api/teacher/my-indicators', teacherCookie)).json();
    assert.ok(mine.success && mine.noDatabase && Array.isArray(mine.courses), 'My indicators answers without a database');
    assert.ok((await (await get('/teacher/progress', teacherCookie)).text()).includes('id="myIndicators"'), 'The teacher sees My indicators');

    // Resumen de KPIs según el perfil
    const panel = await (await get('/admin', adminCookie(USERS.coordinador))).text();
    assert.ok(panel.includes('id="roleSummary"') && panel.includes("coordinador: ['untrained', 'weakClasses', 'evidence', 'planManual']"), 'Role summary in the KPIs');

    // Materias: eliminar (reversible) y restaurar, solo el desarrollador
    const post = (route, who) => fetch(`${baseUrl}${route}`, { method: 'POST', redirect: 'manual', headers: { Cookie: adminCookie(USERS[who]) } });
    assert.notStrictEqual((await post('/api/admin/subjects/musica/delete', 'coordinador')).status, 200, 'Only the developer deletes subjects');
    const deleted = await (await post('/api/admin/subjects/musica/delete', 'dev')).json();
    assert.ok(deleted.success, 'The developer deletes a subject');
    let subjectsList = (await (await get('/api/admin/subjects', adminCookie(USERS.dev))).json()).subjects;
    assert.deepStrictEqual(['deleted', 'active'].map(k => subjectsList.find(s => s.id === 'musica')[k]), [true, false]);
    assert.ok(!(await (await post('/api/admin/subjects/musica/delete', 'dev')).json()).success, 'Not twice');
    const restored = await (await post('/api/admin/subjects/musica/restore', 'dev')).json();
    assert.ok(restored.success);
    subjectsList = (await (await get('/api/admin/subjects', adminCookie(USERS.dev))).json()).subjects;
    assert.deepStrictEqual(['deleted', 'active'].map(k => subjectsList.find(s => s.id === 'musica')[k]), [false, true], 'Restored and active again');
    console.log('✅ Server: topic routes for teachers, 6-level Reto 0 with numbered KMK questions, My indicators, role summary, delete and restore subjects');
}

async function run() {
    verifyTopicRetos();
    verifyReto0Planner();
    verifyTexts();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'medienpass-temas-'));
    const rolesFile = path.join(dir, 'teacher_roles.json');
    fs.writeFileSync(rolesFile, JSON.stringify({ [USERS.dev.email]: 'desarrollador', [USERS.coordinador.email]: 'coordinador' }));
    try {
        const server = await startTestServer({
            TEACHER_ROLES_FILE: rolesFile,
            SUBJECTS_CONFIG_FILE: path.join(dir, 'subjects_config.json'),
            ACTION_PLAN_FILE: path.join(dir, 'action_plan.json'),
            LOCAL_ACTIVITY_CACHE_FILE: path.join(dir, 'cache.json'),
            CUSTOM_INSTRUMENTS_PATH: path.join(dir, 'instruments.json'),
            ASSIGNMENTS_FILE: path.join(dir, 'assignments.json'),
            PHIDIAS_ROSTER_FILE: path.join(dir, 'roster.json'),
            STUDENT_DIRECTORY_DIR: dir
        });
        try {
            await verifyServer(server.baseUrl);
        } finally {
            await server.stop();
        }
        console.log('\nAll topic, Reto 0 and summary tests passed.');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
