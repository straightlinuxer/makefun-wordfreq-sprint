// Top-10 word frequency over ASCII text.
// One scan of the latin1 string (1 char = 1 byte), words sliced only when a
// token ends, counted in a Map (never a plain object: "constructor"), and the
// best ten kept as the scan goes: higher count first, ties lexicographic.
const { readFileSync, writeFileSync, readdirSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = readdirSync(inDir);
if (files.length === 0) process.exit(0);
const name = files[0];
const s: string = readFileSync(join(inDir, name)).toString('latin1');
const n = s.length;

const m = new Map<string, number>();
const topW: string[] = [];
const topC: number[] = [];

let i = 0;
while (i < n) {
  let c = s.charCodeAt(i);
  if (c < 97 || c > 122) { i++; continue; }
  const st = i;
  i++;
  while (i < n) {
    c = s.charCodeAt(i);
    if (c < 97 || c > 122) break;
    i++;
  }
  const w = s.slice(st, i);
  const have = m.get(w);
  m.set(w, have === undefined ? 1 : have + 1);
}

for (const [w, c] of m) {
  if (topC.length === 10) {
    const wc = topC[9];
    if (c < wc || (c === wc && w > topW[9])) continue;
  }
  let k = topC.length < 10 ? topC.length : 9;
  while (k > 0 && (topC[k - 1] < c || (topC[k - 1] === c && topW[k - 1] > w))) {
    topC[k] = topC[k - 1];
    topW[k] = topW[k - 1];
    k--;
  }
  topC[k] = c;
  topW[k] = w;
}

let out = '';
for (let k = 0; k < topW.length; k++) out += topW[k] + ' ' + topC[k] + '\n';
const base = name.endsWith('.in') ? name.slice(0, -3) : name;
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, base + '.out'), out);
