// node --test developer/main.test.js
// iTunes devuelve a veces otra canción del mismo artista: ni su carátula ni su preview valen.
const test = require('node:test');
const assert = require('node:assert');
const { sameSong } = require('../assets/main.js');

test('misma canción aunque cambien tildes, signos o coletillas', () => {
    assert.ok(sameSong('Mis crimenes', 'Mis crímenes'));
    assert.ok(sameSong('Heartbeat Odyssey', '心悸迷航 Heartbeat Odyssey'));
    assert.ok(sameSong('Laniakea (Remastered 2024)', 'Laniakea'));
    assert.ok(sameSong('德德哋', '德德哋'));
});
test('otra canción del mismo artista no vale', () => {
    assert.ok(!sameSong('Con las manos en la masa', 'ET.S'));
    assert.ok(!sameSong('Con las manos en la masa', 'Puta Renfe'));
});
