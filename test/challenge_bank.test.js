// Banco de retos («Crear retos»): contenido corto en 3 idiomas, edición, permisos, asignación y el
// reto en el portal del estudiante. Sin red: el servidor de prueba corre sin Supabase.
// Uso: node -r ./test/isolate.js test/challenge_bank.test.js
const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const signature = require('cookie-signature');

const SECRET = 'test-cookie-secret-bank';
const cookie = (name, value) => `${name}=${encodeURIComponent('s:' + signature.sign(value, SECRET))}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'medienpass-bank-'));
process.env.CHALLENGE_BANK_FILE = path.join(dir, 'bank.json');
const bank = require('../services/challenge_bank');

function testContent() {
    const items = bank.list();
    assert.strictEqual(bank.quests().length, 10);
    assert.strictEqual(items.length, 30);
    items.forEach(i => {
        assert.ok(bank.isBankId(i.id), i.id);
        assert.deepStrictEqual([i.from, i.to], [3, 3]);
        [i.title, ...i.steps].forEach(text => ['es', 'de', 'en'].forEach(l => {
            assert.ok(text[l], `${i.id}: falta ${l}`);
            assert.ok(text[l].split(' ').length <= 6, `${i.id}: "${text[l]}" es largo para Klasse 3`);
        }));
        assert.deepStrictEqual(bank.normalize(i, { subjectIds: ['tecnologia'] }).errors, [], i.id);
    });
    console.log('✅ Bank: 10 WebQuests, 30 short activities in 3 languages');
}

const freePort = () => new Promise(resolve => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => resolve(port)); }); });

async function testServer() {
    const port = await freePort();
    const child = spawn(process.execPath, ['server.js'], {
        cwd: path.join(__dirname, '..'), stdio: 'ignore',
        env: { ...process.env, PORT: String(port), SUPABASE_URL: '', SUPABASE_ANON_KEY: '', PHIDIAS_BASE_URL: '', PHIDIAS_TOKEN: '', COOKIE_SECRET: SECRET,
            LOCAL_ACTIVITY_CACHE_FILE: path.join(dir, 'cache.json'), ASSIGNMENTS_FILE: path.join(dir, 'assignments.json'), TEACHER_ROLES_FILE: path.join(dir, 'roles.json') }
    });
    const call = async (url, who, method = 'GET', body) => {
        const res = await fetch(`http://127.0.0.1:${port}${url}`, { method, redirect: 'manual', headers: { cookie: who, 'Content-Type': 'application/json', Accept: 'application/json' }, body: body && JSON.stringify(body) });
        const text = await res.text();
        let json = null; try { json = JSON.parse(text); } catch (e) { /* página */ }
        return { status: res.status, text, json };
    };
    const teacher = email => [cookie('teacher_auth', 'true'), cookie('teacher_data', JSON.stringify({ id: email, email, first_name: 'Docente', last_name: 'Prueba', subject: 'tecnologia' })), 'lang=es'].join('; ');
    const kid = (id, className) => [cookie('student_id', id), cookie('student_data', JSON.stringify({ id, username: id, full_name: 'Estudiante', class_name: className })), 'lang=es'].join('; ');
    const ana = teacher('ana@colegioaleman.edu.co'), luis = teacher('luis@colegioaleman.edu.co'), k3 = kid('local_k3', 'K3A'), k4 = kid('local_k4', 'K4A'), kin = kid('local_kin', 'KIN3');
    try {
        for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${port}/login`); break; } catch (e) { await new Promise(r => setTimeout(r, 250)); } }

        assert.notStrictEqual((await call('/api/bank', k3)).status, 200, 'Un estudiante no ve el banco');
        assert.strictEqual((await call('/teacher/bank', ana)).status, 200);
        let data = (await call('/api/bank', ana)).json;
        assert.strictEqual(data.suggested, 1);
        const base = data.items[0];

        // Editar un reto de partida y volver al original
        let r = await call('/api/bank/' + base.id, ana, 'PUT', { ...base, title: { es: 'Otro <b>nombre' } });
        assert.strictEqual(r.status, 200, r.text);
        assert.strictEqual(r.json.item.title.es, 'Otro bnombre');
        assert.ok(r.json.item.edited);
        r = await call(`/api/bank/${base.id}/restore`, luis, 'POST');
        assert.deepStrictEqual(r.json.item.title, base.title);

        // Crear: otro docente no lo edita; un enlace que no es web se rechaza
        assert.strictEqual((await call('/api/bank', ana, 'POST', { ...base, link: 'javascript:alert(1)' })).status, 400);
        const mine = (await call('/api/bank', ana, 'POST', { ...base, title: { es: 'Mi reto' }, steps: [{ es: 'Dibuja.' }] })).json.item;
        assert.strictEqual((await call('/api/bank/' + mine.id, luis, 'PUT', mine)).status, 403);
        assert.strictEqual((await call(`/api/bank/${mine.id}/remove`, luis, 'POST')).status, 403);
        console.log('✅ Bank editing: base items go back to the original; custom ones only by their author');

        // Asignar
        assert.strictEqual((await call('/api/assignments', ana, 'POST', { subject: 'tecnologia', retos: [], bank_ids: ['banco-noexiste'], class_names: ['K3A'] })).status, 400);
        r = await call('/api/assignments', ana, 'POST', { subject: 'tecnologia', retos: [], bank_ids: [base.id, mine.id], class_names: ['K3A', 'KIN3'] });
        assert.strictEqual(r.status, 200, r.text);
        const assigned = r.json.assignment;
        assert.deepStrictEqual(assigned.bank.map(b => b.id), [base.id, mine.id]);
        assert.strictEqual(assigned.title, base.title.es);
        r = await call('/api/assignments/' + assigned.id, ana, 'PUT', { title: 'Nuevo título', retos: [], subject: 'tecnologia', class_names: ['K3A', 'KIN3'] });
        assert.strictEqual(r.json.assignment.bank.length, 2, 'Editar la asignación conserva los retos del banco');
        assert.strictEqual((await call('/api/bank', ana)).json.suggested, 2, 'Ya asignó la 1: se propone la 2');
        assert.strictEqual((await call('/api/bank', luis)).json.suggested, 1);

        // Estudiante: lo ve su clase, lo marca y lo puede desmarcar; quitado del banco sigue abierto
        const retos = async who => ((await call('/api/student/assignments', who)).json.assignments || []).flatMap(a => a.retos);
        assert.strictEqual((await retos(k4)).length, 0);
        assert.deepStrictEqual((await retos(k3)).map(x => [x.status, x.href]), [['pending', '/banco/' + base.id], ['pending', '/banco/' + mine.id]]);
        assert.ok((await call('/', k3)).text.includes('/banco/' + base.id));
        assert.ok((await call('/', kin)).text.includes('/banco/' + base.id), 'También en el inicio visual');
        assert.strictEqual((await call(`/api/bank/${mine.id}/remove`, ana, 'POST')).status, 200);
        const page = await call('/banco/' + mine.id, k3);
        assert.ok(page.text.includes('Dibuja.') && page.text.includes('currentRetoName'));
        assert.strictEqual((await call(`/api/student/bank/${base.id}/done`, k3, 'POST', { done: true })).json.done, true);
        assert.deepStrictEqual((await retos(k3)).map(x => x.status), ['won', 'pending']);
        await call(`/api/student/bank/${base.id}/done`, k3, 'POST', { done: false });
        assert.strictEqual((await retos(k3))[0].status, 'pending');
        assert.strictEqual((await call('/banco/banco-noexiste', k3)).status, 302);
        console.log('✅ Bank assignments: the class sees them, marks "I did it" and can undo it');
    } finally {
        child.kill();
    }
}

(async () => {
    testContent();
    await testServer();
    console.log('🎉 Challenge bank tests passed');
    process.exit(0);
})().catch(e => { console.error('❌', e); process.exit(1); });
