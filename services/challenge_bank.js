// Banco de retos que se propone al docente en «Crear retos». Siempre editable:
// - el contenido de partida está en data_challenge_bank.js y nunca se modifica;
// - lo editado, creado o quitado se guarda en data/challenge_bank.json (CHALLENGE_BANK_FILE);
// - quitar un reto no lo borra: se puede restaurar, y quien ya lo tenía asignado lo sigue viendo.
// Los retos del banco se asignan como los demás (services/assignments.js) con su id «banco-…».
// Los ids llevan guion, no guion bajo, para que ningún informe por materia los cuente como reto 1-6.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const base = require('../data_challenge_bank');
const { isValidLink } = require('./evidence_links');

const FILE = process.env.CHALLENGE_BANK_FILE
    ? path.resolve(process.env.CHALLENGE_BANK_FILE)
    : path.join(__dirname, '..', 'data', 'challenge_bank.json');
const KINDS = ['medienpass', 'codigo', 'minecraft'];
const LANGS = ['es', 'de', 'en'];
// Textos cortos a propósito: los leen niños
const LIMITS = { title: 40, step: 45, steps: 4, tool: 30, emoji: 8, quests: 40 };
const ID_RE = /^banco-[a-z0-9-]{3,40}$/;

const isBankId = id => typeof id === 'string' && ID_RE.test(id);

function read() {
    let raw;
    try { raw = fs.readFileSync(FILE, 'utf8'); } catch (e) { return { items: {}, quests: {} }; }
    const data = JSON.parse(raw); // un archivo dañado es un error visible: no se pisa con uno vacío
    return { items: data.items || {}, quests: data.quests || {} };
}
function write(data) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE + '.tmp', JSON.stringify(data, null, 1));
    fs.renameSync(FILE + '.tmp', FILE);
}

// Un texto sin traducir se muestra en el idioma que tenga
const fill = text => {
    const any = LANGS.map(l => text && text[l]).find(Boolean) || '';
    return Object.fromEntries(LANGS.map(l => [l, (text && text[l]) || (text && text.es) || any]));
};

function merged() {
    const stored = read();
    const baseIds = new Set(base.ITEMS.map(i => i.id));
    return [
        ...base.ITEMS.map(i => ({ ...i, ...(stored.items[i.id] || {}), id: i.id, custom: false, edited: !!stored.items[i.id] })),
        ...Object.entries(stored.items).filter(([id]) => !baseIds.has(id)).map(([id, i]) => ({ ...i, id, custom: true, edited: false }))
    ];
}
const list = () => merged().filter(i => !i.deleted);
const removed = () => merged().filter(i => i.deleted);
const get = id => (isBankId(id) ? merged().find(i => i.id === id) || null : null);

function quests() {
    const stored = read().quests;
    const all = base.QUESTS.map(q => ({ ...q, ...(stored[q.n] || {}) }));
    Object.keys(stored).map(Number).filter(n => !all.some(q => q.n === n)).forEach(n => all.push({ n, ...stored[n] }));
    return all.sort((a, b) => a.n - b.n);
}

function cleanText(value, max) {
    const out = {};
    LANGS.forEach(l => {
        const text = String((value && typeof value === 'object' ? value[l] : l === 'es' ? value : '') || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
        if (text) out[l] = text;
    });
    return out;
}
const hasText = text => Object.keys(text).length > 0;

function normalize(input, { subjectIds = [] } = {}) {
    const errors = [];
    const value = {
        quest: Number(input.quest),
        kind: KINDS.includes(input.kind) ? input.kind : 'medienpass',
        tool: String(input.tool || '').trim().slice(0, LIMITS.tool),
        emoji: String(input.emoji || '').trim().slice(0, LIMITS.emoji) || '⭐',
        kmk: [...new Set((Array.isArray(input.kmk) ? input.kmk : []).map(Number))].filter(n => n >= 1 && n <= 6).sort(),
        title: cleanText(input.title, LIMITS.title),
        steps: (Array.isArray(input.steps) ? input.steps : []).map(s => cleanText(s, LIMITS.step)).filter(hasText).slice(0, LIMITS.steps),
        subject: String(input.subject || ''),
        from: Number(input.from),
        to: Number(input.to),
        link: String(input.link || '').trim()
    };
    if (!hasText(value.title)) errors.push('title');
    if (!value.steps.length) errors.push('steps');
    if (!quests().some(q => q.n === value.quest)) errors.push('quest');
    if (!subjectIds.includes(value.subject)) errors.push('subject');
    const grade = n => Number.isInteger(n) && n >= 0 && n <= 12;
    if (!grade(value.from) || !grade(value.to) || value.from > value.to) errors.push('grades');
    if (value.link && !isValidLink(value.link)) errors.push('link');
    return { errors, value };
}

// Los retos de partida los edita cualquier docente (se pueden restaurar); los creados, su autor o el panel
function canEdit(item, user) {
    if (!item || !user) return false;
    return !item.custom || !!user.panel || (!!user.email && item.created_by === user.email);
}

const stamp = user => ({ updated_by: user.email || '', updated_by_name: user.name || '', updated_at: new Date().toISOString() });

function create(value, user) {
    const data = read();
    const id = `banco-${crypto.randomUUID()}`;
    data.items[id] = { ...value, created_by: user.email || '', ...stamp(user) };
    write(data);
    return get(id);
}
function update(id, value, user) {
    const data = read();
    data.items[id] = { ...(data.items[id] || {}), ...value, ...stamp(user) };
    write(data);
    return get(id);
}
const remove = (id, user) => update(id, { deleted: true }, user);
// Reto de partida: vuelve al original. Creado por un docente: vuelve a la lista.
function restore(id, user) {
    const data = read();
    if (base.ITEMS.some(i => i.id === id)) delete data.items[id];
    else if (data.items[id]) Object.assign(data.items[id], { deleted: false }, stamp(user));
    write(data);
    return get(id);
}

// WebQuest: nombre y emoji. Sin n, agrega una nueva al final.
function saveQuest(n, input, user) {
    const title = cleanText(input.title, LIMITS.title);
    if (!hasText(title)) return null;
    const all = quests();
    const current = all.find(q => q.n === Number(n));
    if (n != null && !current) return null;
    if (!current && all.length >= LIMITS.quests) return null;
    const number = current ? current.n : Math.max(0, ...all.map(q => q.n)) + 1;
    const data = read();
    data.quests[number] = {
        title, emoji: String(input.emoji || '').trim().slice(0, LIMITS.emoji) || '⭐',
        weeks: String(input.weeks || '').trim().slice(0, 12), ...stamp(user)
    };
    write(data);
    return quests().find(q => q.n === number);
}

module.exports = { KINDS, LIMITS, isBankId, fill, list, removed, get, quests, normalize, canEdit, create, update, remove, restore, saveQuest };
