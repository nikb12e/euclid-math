// Builds dist/index.html: one self-contained page (plus icon.svg). No server needed; open it or host it anywhere static.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
const R = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');
const DESC = 'Euclid: practise factoring and number theory. Difference of squares, cubes, Vieta, division theorem, divisibility, primes, gcd and lcm, number bases. Theory first, then an endless practice loop and a scored test.';
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
const head = [
  '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<title>Euclid Math</title>', '<meta name="description" content="' + DESC + '">',
  '<meta name="theme-color" content="#ffffff">', '<link rel="icon" href="icon.svg" type="image/svg+xml">',
  R('head.html'),
].join('\n');
const js = ['window.EVKLID_OSS = true;', 'const XID = { enabled: false };', R('core.js'), R('gen.js'), R('guide.js'), R('ai.js'), R('app.js')].join('\n');
const html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n' + head + '\n<style>\n' + R('styles.css') + '</style>\n</head>\n<body>\n<div id="app"></div>\n<noscript><p style="padding:24px;font:16px system-ui">Euclid needs JavaScript.</p></noscript>\n<script>\n' + js + '\n</script>\n</body>\n</html>\n';
writeFileSync(new URL('./dist/index.html', import.meta.url), html);
copyFileSync(new URL('./icon.svg', import.meta.url), new URL('./dist/icon.svg', import.meta.url));
console.log('dist/index.html', (html.length / 1024).toFixed(1) + ' KB');
