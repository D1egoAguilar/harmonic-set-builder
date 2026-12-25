// Saca de index.html las funciones que no dependen de la página, para probarlas en Node.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('function analyze('), html.indexOf('/* ---------- pantalla'));
export const { analyze, parseKey, parseBpm, rel, arrange, tags } =
  new Function(code + ';return {analyze,parseKey,parseBpm,rel,arrange,tags}')();
