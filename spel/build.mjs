// Bygger hela spelet till EN fil (allt inbakat: kod, typsnitt, stil) så att det fungerar helt utan nät.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const b64 = f => readFileSync(f).toString('base64');
const font = (fam, w, f) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64('node_modules/@fontsource/' + f)}) format('woff2')}`;
const fonts = [
  font('Grenze Gotisch', 700, 'grenze-gotisch/files/grenze-gotisch-latin-700-normal.woff2'),
  font('Alegreya Sans', 500, 'alegreya-sans/files/alegreya-sans-latin-500-normal.woff2'),
  font('Alegreya Sans', 800, 'alegreya-sans/files/alegreya-sans-latin-800-normal.woff2'),
].join('\n');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: ['chrome80'], write: false, legalComments: 'none', charset: 'utf8' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = readFileSync('src/style.css', 'utf8');
const html = readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
const out = '../app/src/main/assets';
mkdirSync(out, { recursive: true });
writeFileSync(out + '/index.html', html);
console.log('Klart:', out + '/index.html', (html.length / 1024).toFixed(0) + ' kB');
