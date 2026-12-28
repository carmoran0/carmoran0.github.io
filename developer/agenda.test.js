// node --test developer/agenda.test.js
const test = require('node:test');
const assert = require('node:assert');
const { agenda } = require('../assets/agenda.js');

const s = (iso) => Date.parse(iso) / 1000;
const ev = (o) => ({ title: 'T', slug: 'x', start_datetime: 0, end_datetime: 0, media: [], place: { name: 'P' }, ...o });
const una = (o, now = Date.parse('2026-12-10T10:00:00Z')) => agenda([ev(o)], now).carteles[0];

test('etiqueta en hora de Madrid', () => {
    const e = una({ start_datetime: s('2026-12-17T18:30:00Z'), end_datetime: s('2026-12-17T20:00:00Z') });
    assert.equal(e.dia, 17);
    assert.equal(e.cuando, 'jue 17, 19:30');
    assert.equal(e.semana, 'jue');
});
test('pasada la medianoche en Madrid es el día siguiente', () => {
    const e = una({ start_datetime: s('2026-12-17T23:30:00Z'), end_datetime: s('2026-12-18T01:00:00Z') }, Date.parse('2026-12-17T23:10:00Z'));
    assert.equal(e.dia, 18);
    assert.equal(e.cuando, 'vie 18, 00:30');
    assert.equal(e.hoy, true);
});
test('evento de varios días ya empezado: «hasta el» y día de fin', () => {
    const e = una({ multidate: true, start_datetime: s('2026-12-14T18:00:00Z'), end_datetime: s('2026-12-18T22:00:00Z') }, Date.parse('2026-12-16T10:00:00Z'));
    assert.equal(e.enCurso, true);
    assert.equal(e.cuando, 'hasta el 18');
    assert.equal(e.dia, 18);
    assert.equal(e.hoy, false);
});
test('sin cartel: img null', () => {
    assert.equal(una({ start_datetime: s('2026-12-17T18:00:00Z'), end_datetime: s('2026-12-17T19:00:00Z') }).img, null);
});
test('url del evento y del cartel', () => {
    const e = una({ slug: 'vermut-solidario', media: [{ url: 'c5f7.jpg' }], start_datetime: s('2026-12-17T18:00:00Z'), end_datetime: s('2026-12-17T19:00:00Z') });
    assert.equal(e.url, 'https://zgz.convoca.la/event/vermut-solidario');
    assert.equal(e.img, 'https://zgz.convoca.la/media/thumb/c5f7.jpg');
});
test('8 carteles; «Más adelante» con 5–8 solo en móvil y 9–12 siempre', () => {
    const evs = Array.from({ length: 14 }, (_, i) => ev({ slug: 'e' + i, start_datetime: s('2026-12-17T10:00:00Z') + i * 3600, end_datetime: s('2026-12-20T10:00:00Z') }));
    const { carteles, mas } = agenda(evs, Date.parse('2026-12-10T10:00:00Z'));
    assert.equal(carteles.length, 8);
    assert.equal(mas.length, 8);
    assert.ok(mas.slice(0, 4).every((m) => m.soloMovil));
    assert.ok(mas.slice(4).every((m) => !m.soloMovil));
    assert.ok(carteles.every((c) => !c.soloMovil));
});
test('con 6 eventos «Más adelante» son solo móvil', () => {
    const evs = Array.from({ length: 6 }, (_, i) => ev({ slug: 'e' + i, start_datetime: s('2026-12-17T10:00:00Z') + i * 3600, end_datetime: s('2026-12-20T10:00:00Z') }));
    const { mas } = agenda(evs, Date.parse('2026-12-10T10:00:00Z'));
    assert.equal(mas.length, 2);
    assert.ok(mas.every((m) => m.soloMovil));
});
test('descarta los ya terminados y lista vacía si no hay', () => {
    const now = Date.parse('2026-12-17T12:00:00Z');
    assert.deepEqual(agenda([ev({ start_datetime: s('2026-12-16T10:00:00Z'), end_datetime: s('2026-12-16T12:00:00Z') })], now), { carteles: [], mas: [] });
    assert.deepEqual(agenda([], now), { carteles: [], mas: [] });
});
test('sin end_datetime (ausente o null) no revienta', () => {
    const base = { title: 'a', slug: 's', start_datetime: s('2026-12-17T18:00:00Z'), media: [] };
    const now = Date.parse('2026-12-10T10:00:00Z');
    for (const e of [base, { ...base, end_datetime: null }]) {
        const r = agenda([e], now);
        assert.equal(r.carteles.length, 1);
        assert.equal(r.carteles[0].dia, 17);
    }
});
