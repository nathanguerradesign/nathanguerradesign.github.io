// Peças do lado B: uma ficha arredondada por programa, em cima de 1, 2 ou 3 disquinhos (o nível).
import * as THREE from 'three';

function desenhar(x, S, d) {
  const [fundo, cor] = d.peca;
  x.fillStyle = fundo;
  x.fillRect(0, 0, S, S);
  x.fillStyle = cor;
  if (d.sigla === 'figma') {
    const r = S * 0.115, cx = S / 2, y0 = S / 2 - r * 3;
    const p = (c, px, py, raios) => {
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(px, py, r * 2, r * 2, raios);
      x.fill();
    };
    p('#f24e1e', cx - r * 2, y0, [r, 0, 0, r]);
    p('#ff7262', cx, y0, [0, r, r, 0]);
    p('#a259ff', cx - r * 2, y0 + r * 2, [r, 0, 0, r]);
    p('#1abcfe', cx, y0 + r * 2, r);
    p('#0acf83', cx - r * 2, y0 + r * 4, [r, 0, r, r]);
  } else if (d.sigla === 'claude') {
    x.strokeStyle = cor;
    x.lineCap = 'round';
    x.lineWidth = S * 0.052;
    const n = 12;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.12, r = S * (k % 2 ? 0.27 : 0.32);
      x.beginPath();
      x.moveTo(S / 2 + Math.cos(a) * S * 0.05, S / 2 + Math.sin(a) * S * 0.05);
      x.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r);
      x.stroke();
    }
  } else if (d.sigla === 'blender') {
    const cx = S * 0.565, cy = S * 0.56;
    x.strokeStyle = cor;
    x.lineCap = 'round';
    x.lineWidth = S * 0.075;
    for (const [ax, ay, bx, by] of [[0.17, 0.66, 0.5, 0.42], [0.2, 0.42, 0.56, 0.42], [0.45, 0.21, 0.72, 0.43]]) {
      x.beginPath();
      x.moveTo(S * ax, S * ay);
      x.lineTo(S * bx, S * by);
      x.stroke();
    }
    for (const [c, r] of [[cor, 0.235], ['#ffffff', 0.15], ['#265787', 0.093]]) {
      x.fillStyle = c;
      x.beginPath();
      x.arc(cx, cy, S * r, 0, 7);
      x.fill();
    }
  } else {
    x.font = `700 ${S * 0.47}px Onest, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.fillText(d.sigla, S / 2, S * 0.655);
  }
}

export function criarFerramenta(d, lado) {
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  desenhar(c.getContext('2d'), S, d);
  const mapa = new THREE.CanvasTexture(c);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.anisotropy = 8;

  const q = lado / 2, r = lado * 0.22;
  const f = new THREE.Shape();
  f.moveTo(-q + r, -q).lineTo(q - r, -q).absarc(q - r, -q + r, r, -Math.PI / 2, 0);
  f.lineTo(q, q - r).absarc(q - r, q - r, r, 0, Math.PI / 2);
  f.lineTo(-q + r, q).absarc(-q + r, q - r, r, Math.PI / 2, Math.PI);
  f.lineTo(-q, -q + r).absarc(-q + r, -q + r, r, Math.PI, Math.PI * 1.5);
  const esp = 0.1, b = 0.03;
  const geo = new THREE.ExtrudeGeometry(f, { depth: esp - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 14 });
  geo.translate(0, 0, -(esp - b * 2) / 2);
  // projeta a arte de frente em toda a peça: a cor do fundo escorre pela lateral
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / lado + 0.5, p.getY(k) / lado + 0.5);
  const mat = new THREE.MeshPhysicalMaterial({ map: mapa, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.16 });
  const peca = new THREE.Mesh(geo, mat);

  const grupo = new THREE.Group();
  const alt = 0.052, preto = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.42 }), rot = new THREE.MeshStandardMaterial({ color: d.cor, roughness: 0.6 });
  for (let k = 0; k < d.nivel; k++) {
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(lado * 0.44, lado * 0.44, alt * 0.7, 56), preto);
    const faixa = new THREE.Mesh(new THREE.CylinderGeometry(lado * 0.445, lado * 0.445, alt * 0.3, 56, 1, true), rot);
    disco.position.y = faixa.position.y = alt * (k + 0.42);
    grupo.add(disco, faixa);
  }
  peca.position.y = d.nivel * alt + q;
  grupo.add(peca);
  grupo.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
  return grupo;
}
