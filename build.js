#!/usr/bin/env node
/*
  G-Code Generator — build script (Node.js 16+, no dependencies)

  Assembles the single-file offline app from src/:
    src/index.html is the page template. Three kinds of markers are replaced:
      <!--@include PATH-->   inserts the text file at PATH (one trailing newline removed)
      <!--@module PATH-->    inserts an ES module from src/ as plain script: `import` lines are
                             removed and `export ` keywords dropped, so all modules share one scope
                             (top-level names across modules must not collide)
      <!--@base64 PATH-->    inserts the file at PATH encoded as base64

  Usage
    node build.js           write "G-Code Generator.html" in the project folder
    node build.js --check   rebuild in memory and exit with code 1 if the HTML file is out of date
*/
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const TEMPLATE = 'src/index.html';
const OUTPUTS = ['G-Code Generator.html'];

const readBuf = (p) => fs.readFileSync(path.join(ROOT, p));
const readText = (p) => readBuf(p).toString('utf8').replace(/\r\n/g, '\n'); // tolerate Windows line endings
const stripModule = (s) => s
  .replace(/^import\s[^\n]*\n/gm, '')
  .replace(/^export\s+(?=(const|let|var|function|class|async)\b)/gm, '');

function build() {
  const used = [];
  const html = readText(TEMPLATE).replace(/<!--@(include|module|base64) ([^\s>]+)-->/g, (_, kind, p) => {
    used.push(p);
    if (kind === 'base64') return readBuf(p).toString('base64');
    const text = readText(p).replace(/\n$/, '');
    return kind === 'module' ? '// ---- ' + p + ' ----\n' + stripModule(text) : text;
  });
  return { html, used };
}

const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const { html, used } = build();
const check = process.argv.includes('--check');
let stale = 0;

for (const out of OUTPUTS) {
  const file = path.join(ROOT, out);
  if (check) {
    const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    const ok = cur === html;
    if (!ok) stale++;
    console.log(`${ok ? 'up to date' : 'OUT OF DATE'}  ${out}`);
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html, 'utf8');
    console.log(`wrote ${out}  (${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB)`);
  }
}
console.log(`${used.length} source files, sha256 ${sha256(html)}`);
if (stale) { console.error('Run "node build.js" to update the HTML file.'); process.exit(1); }
