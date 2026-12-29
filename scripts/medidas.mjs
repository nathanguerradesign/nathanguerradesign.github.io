// Lê a proporção de cada mídia de public/p e grava em src/medidas.js, para as páginas nunca cortarem imagem.
// Rode "npm run medidas" depois de acrescentar arquivos.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const projeto = dirname(dirname(fileURLToPath(import.meta.url)));
const raiz = join(projeto, 'public');

function medir(f) {
  const b = readFileSync(f);
  switch (extname(f).toLowerCase()) {
    case '.png':
      return [b.readUInt32BE(16), b.readUInt32BE(20)];
    case '.jpg':
      for (let i = 2; i < b.length - 9; ) {
        if (b[i] !== 0xff) {
          i++;
          continue;
        }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + b.readUInt16BE(i + 2);
      }
      return null;
    case '.webp': {
      const t = b.toString('latin1', 12, 16);
      if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
      if (t === 'VP8L') {
        const v = b.readUInt32LE(21);
        return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1];
      }
      return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    }
    case '.svg': {
      const v = b.toString('utf8', 0, 4000).match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
      return v && [v[2], v[3]];
    }
    case '.mp4':
      for (let i = b.indexOf('tkhd'); i > 0; i = b.indexOf('tkhd', i + 4)) {
        const o = i + 4 + (b[i + 4] ? 88 : 76);
        const w = b.readUInt32BE(o) / 65536, h = b.readUInt32BE(o + 4) / 65536;
        if (w && h) return [w, h];
      }
      return null;
    default:
      return null;
  }
}

const saida = {};
(function andar(d) {
  for (const n of readdirSync(d)) {
    const f = join(d, n);
    if (statSync(f).isDirectory()) andar(f);
    else {
      const m = medir(f);
      if (m) saida[f.slice(raiz.length + 1).replaceAll('\\', '/')] = +(m[0] / m[1]).toFixed(4);
    }
  }
})(join(raiz, 'p'));
writeFileSync(join(projeto, 'src', 'medidas.js'), `// gerado por scripts/medidas.mjs\nexport default ${JSON.stringify(saida, null, 2)};\n`);
console.log(Object.keys(saida).length, 'mídias medidas');
