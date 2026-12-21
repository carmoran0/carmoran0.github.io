// node --test developer/fotos.test.js
// Comprueba fotos/fotos.json contra los archivos de fotos/ (las rutas son relativas a la raíz del repo).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const fotos = () => JSON.parse(fs.readFileSync('fotos/fotos.json', 'utf8'));

test('fotos.json: cada entrada tiene sus campos', () => {
    for (const f of fotos()) {
        assert.deepEqual(Object.keys(f).sort(), ['alt', 'archivo', 'fecha', 'frase', 'lugar']);
        assert.ok(f.alt.trim(), `alt vacío en ${f.archivo}`);
        assert.match(f.fecha, /^\d{4}-\d{2}$/);
        assert.equal(typeof f.frase, 'string');
        assert.equal(typeof f.lugar, 'string');
    }
});

test('fotos.json: cada foto y su miniatura existen', () => {
    for (const { archivo } of fotos()) {
        assert.ok(fs.existsSync(`fotos/${archivo}`), `falta fotos/${archivo}`);
        assert.ok(fs.existsSync(`fotos/mini/${archivo}`), `falta fotos/mini/${archivo}`);
    }
});

test('miniaturas de 15 KB como mucho', () => {
    for (const { archivo } of fotos()) assert.ok(fs.statSync(`fotos/mini/${archivo}`).size <= 15000, archivo);
});

test('sin nombres repetidos', () => {
    const a = fotos().map((f) => f.archivo);
    assert.equal(new Set(a).size, a.length);
});
