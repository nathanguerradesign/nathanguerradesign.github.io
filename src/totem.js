// Transforma um PNG/SVG com transparência em um totem de acrílico: contorna o desenho,
// dá uma borda branca de sticker e extruda a silhueta.
import * as THREE from 'three';

const carregar = (src) =>
  new Promise((ok, erro) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => erro(new Error(`não abriu: ${src}`));
    i.src = src;
  });

// contornos externos de uma máscara binária (Moore), um por peça solta
function contornos(m, W, H) {
  const visto = new Uint8Array(W * H);
  const em = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x];
  const N = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const saida = [];
  for (let y0 = 0; y0 < H; y0++) {
    for (let x0 = 0; x0 < W; x0++) {
      if (!em(x0, y0) || visto[y0 * W + x0]) continue;
      // marca a peça inteira e mede a área
      let area = 0;
      const fila = [y0 * W + x0];
      visto[fila[0]] = 1;
      while (fila.length) {
        const k = fila.pop();
        area++;
        const x = k % W, y = (k / W) | 0;
        for (const [dx, dy] of N) {
          if (em(x + dx, y + dy) && !visto[(y + dy) * W + x + dx]) {
            visto[(y + dy) * W + x + dx] = 1;
            fila.push((y + dy) * W + x + dx);
          }
        }
      }
      if (area < 260) continue;
      const pts = [];
      let x = x0, y = y0, dir = 6;
      for (let passo = 0; passo < W * H; passo++) {
        pts.push([x, y]);
        let achou = false;
        for (let k = 0; k < 8; k++) {
          const nd = (dir + 6 + k) % 8;
          if (em(x + N[nd][0], y + N[nd][1])) {
            x += N[nd][0];
            y += N[nd][1];
            dir = nd;
            achou = true;
            break;
          }
        }
        if (!achou) break;
        // só fecha quando repete o início E o passo seguinte: uma ponta fina passa duas vezes pelo início
        const k = pts.length;
        if (k > 2 && x === pts[1][0] && y === pts[1][1] && pts[k - 1][0] === x0 && pts[k - 1][1] === y0) {
          pts.pop();
          break;
        }
      }
      if (pts.length > 12) saida.push(pts);
    }
  }
  return saida;
}

function simplificar(pts, eps) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
  const L = Math.hypot(bx - ax, by - ay) || 1e-6;
  let max = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const dist = L < 1e-3 ? Math.hypot(px - ax, py - ay) : Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L;
    if (dist > max) (max = dist), (k = i);
  }
  if (max <= eps) return [pts[0], pts[pts.length - 1]];
  return [...simplificar(pts.slice(0, k + 1), eps).slice(0, -1), ...simplificar(pts.slice(k), eps)];
}
function suavizar(pts) {
  const r = [];
  pts.forEach(([x, y], i) => {
    const [nx, ny] = pts[(i + 1) % pts.length];
    r.push([x * 0.75 + nx * 0.25, y * 0.75 + ny * 0.25], [x * 0.25 + nx * 0.75, y * 0.25 + ny * 0.75]);
  });
  return r;
}

const acrilico = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });

function texturaDe(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Totem recortado. `caixa` é o lado máximo em unidades da cena. A origem fica no pé. */
export async function criarTotem(src, caixa) {
  const img = await carregar(src);
  const iw = img.naturalWidth || 512, ih = img.naturalHeight || 512;
  const S = 260, esc = S / Math.max(iw, ih);
  const w = Math.round(iw * esc), h = Math.round(ih * esc);
  const borda = 9, pad = borda + 3;
  const W = w + pad * 2, H = h + pad * 2;

  const sil = document.createElement('canvas');
  sil.width = W;
  sil.height = H;
  sil.getContext('2d').drawImage(img, pad, pad, w, h);
  const gordo = document.createElement('canvas');
  gordo.width = W;
  gordo.height = H;
  const g = gordo.getContext('2d', { willReadFrequently: true });
  for (let r = borda; r > 0; r -= 3) for (let i = 0; i < 28; i++) g.drawImage(sil, Math.cos((i / 28) * 6.2832) * r, Math.sin((i / 28) * 6.2832) * r);
  const px = g.getImageData(0, 0, W, H).data;
  const m = new Uint8Array(W * H);
  for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] > 110 ? 1 : 0;

  const u = caixa / S; // px → unidades
  let minY = Infinity;
  const formas = contornos(m, W, H).map((c) => {
    // corta o laço em dois para o simplificador ter pontas fixas
    const meio = c.length >> 1;
    const s = suavizar([...simplificar(c.slice(0, meio + 1), 0.9).slice(0, -1), ...simplificar([...c.slice(meio), c[0]], 0.9).slice(0, -1)]);
    const v = s.map(([x, y]) => new THREE.Vector2((x - W / 2) * u, (H - y) * u));
    v.forEach((p) => (minY = Math.min(minY, p.y)));
    return new THREE.Shape(v);
  });

  if (!formas.length) throw new Error(`recorte vazio: ${src}`);
  const esp = 0.035;
  const geo = new THREE.ExtrudeGeometry(formas, { depth: esp, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, -minY, -esp / 2);
  const corpo = new THREE.Mesh(geo, acrilico);
  corpo.castShadow = true;
  corpo.receiveShadow = true;

  const tw = Math.min(900, Math.max(520, w * 2)), th = Math.round((tw * h) / w);
  const mapa = texturaDe(img, tw, th);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w * u, h * u),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.5, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.22 })
  );
  face.position.set(0, (H / 2) * u - minY, esp / 2 + 0.0085);

  const grupo = new THREE.Group();
  grupo.add(corpo, face);
  return grupo;
}
