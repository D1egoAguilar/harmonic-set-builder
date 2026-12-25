import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, parseKey, parseBpm, rel, arrange, tags } from './core.mjs';
import { song, SR } from './synth.mjs';

test('lee la tonalidad en Camelot, Open Key y notación musical', () => {
  const casos = { '8A': '8A', '08a': '8A', '12B': '12B', '1m': '8A', '1d': '8B', Am: '8A', C: '8B', 'F#m': '11A', 'Bb minor': '3A', 'D♭': '3B', 'G major': '9B' };
  for (const [a, b] of Object.entries(casos)) assert.equal(parseKey(a), b, a);
  for (const malo of ['', '13A', 'Hola', null]) assert.equal(parseKey(malo), null);
});

test('lee el BPM y descarta valores imposibles', () => {
  assert.equal(parseBpm('127,98'), 128);
  assert.equal(parseBpm('12'), null);
  assert.equal(parseBpm(undefined), null);
});

test('reglas de mezcla armónica', () => {
  assert.equal(rel('8A', '8A'), '0');
  assert.equal(rel('12A', '1A'), '+1');
  assert.equal(rel('1B', '12B'), '-1');
  assert.equal(rel('8A', '10A'), 'x');
  assert.equal(rel('8A', '8B', false), 'x');
  assert.equal(rel('8A', '8B', true), 'ab');
  assert.equal(rel('8A', null), '?');
});

test('ordena sin choques, sin bajar BPM y deja al final las incompletas', () => {
  const lista = [[126, '10A'], [120, '8A'], [null, '8A'], [124, '9A'], [122, '9A'], [128, '11A']].map(([bpm, key]) => ({ bpm, key }));
  const r = arrange(lista, { ab: false, prio: 'key' });
  assert.deepEqual(r.map(t => t.bpm), [120, 122, 124, 126, 128, null]);
  for (let i = 1; i < 5; i++) assert.notEqual(rel(r[i - 1].key, r[i].key), 'x');
});

test('no pierde ni repite canciones', () => {
  const lista = Array.from({ length: 40 }, (_, i) => ({ i, bpm: 110 + (i * 7) % 25, key: (i * 5) % 12 + 1 + (i % 2 ? 'A' : 'B') }));
  assert.deepEqual(arrange(lista, { ab: true, prio: 'bpm' }).map(t => t.i).sort((a, b) => a - b), lista.map(t => t.i));
});

test('lee etiquetas ID3 de un mp3', async () => {
  const e = new TextEncoder(), frames = [['TIT2', 'Tema'], ['TPE1', 'Artista'], ['TBPM', '128'], ['TKEY', 'Am']].map(([id, v]) => {
    const d = e.encode(v); return [...e.encode(id), 0, 0, 0, d.length + 1, 0, 0, 3, ...d]; }).flat();
  const f = new Blob([new Uint8Array([...e.encode('ID3'), 3, 0, 0, 0, 0, frames.length >> 7, frames.length & 127, ...frames])]);
  assert.deepEqual(await tags(f), { title: 'Tema', artist: 'Artista', bpm: '128', key: 'Am' });
});

for (const [bpm, root, minor, camelot] of [[100, 0, false, '8B'], [120, 9, true, '8A'], [124, 5, true, '4A'], [128, 7, false, '9B'], [140, 2, true, '7A']])
  test(`calcula ${bpm} BPM y ${camelot} de una canción inventada`, () => {
    const r = analyze(song({ bpm, root, minor }), SR);
    assert.ok(Math.abs(r.bpm - bpm) < .3, `BPM ${r.bpm}`);
    assert.equal(r.key, camelot);
  });
