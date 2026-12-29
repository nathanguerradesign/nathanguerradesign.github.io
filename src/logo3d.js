// Símbolo do Ínsula em 3D, feito a partir do vetor da marca. Usado no disco e na página do projeto.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pronto = null;

// do azul ao laranja, como no render original
const CORES = [[0, '#2fb4f0'], [0.3, '#5570f5'], [0.5, '#9a62ee'], [0.7, '#ff7fae'], [1, '#ff9a52']].map(([p, c]) => [p, new THREE.Color(c)]);
function corEm(k, saida) {
  for (let n = 1; n < CORES.length; n++) {
    if (k <= CORES[n][0] || n === CORES.length - 1) {
      const [p0, c0] = CORES[n - 1], [p1, c1] = CORES[n];
      return saida.copy(c0).lerp(c1, THREE.MathUtils.clamp((k - p0) / (p1 - p0), 0, 1));
    }
  }
}

async function geometria() {
  const { paths } = new SVGLoader().parse(await (await fetch('p/insula/simbolo_path.svg')).text());
  const sub = paths.flatMap((p) => p.subPaths).sort((a, b) => b.getLength() - a.getLength())[0];
  // o vetor é uma vetorização com serrilha: reamostra e alisa o contorno
  const N = 420;
  let pts = sub.getSpacedPoints(N).slice(0, N);
  const peso = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((d) => [d, Math.exp(-(d * d) / 14)]);
  const soma = peso.reduce((s, [, w]) => s + w, 0);
  for (let v = 0; v < 2; v++) {
    pts = pts.map((_, k) => peso.reduce((acc, [d, w]) => acc.addScaledVector(pts[(k + d + N) % N], w / soma), new THREE.Vector2()));
  }
  const cx = new THREE.Box2().setFromPoints(pts), c = cx.getCenter(new THREE.Vector2()), s = cx.getSize(new THREE.Vector2());
  const u = 1 / Math.max(s.x, s.y);
  const forma = new THREE.Shape(pts.map((p) => new THREE.Vector2((p.x - c.x) * u, -(p.y - c.y) * u)));
  let geo = new THREE.ExtrudeGeometry(forma, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.075, bevelSize: 0.055, bevelOffset: -0.055, bevelSegments: 12, curveSegments: 1 });
  geo.translate(0, 0, -0.04);
  geo.deleteAttribute('uv');
  geo.deleteAttribute('normal');
  geo = mergeVertices(geo, 1e-4);
  geo.computeVertexNormals();
  const p = geo.attributes.position, cores = new Float32Array(p.count * 3), cor = new THREE.Color();
  for (let k = 0; k < p.count; k++) corEm(p.getX(k) + 0.5 - p.getY(k) * 0.12, cor).toArray(cores, k * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return geo;
}

/** Malha com 1 unidade de altura, centrada na origem. */
export async function criarLogo3d() {
  pronto ||= geometria();
  const m = new THREE.Mesh(await pronto, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.14, emissive: 0x2a1250, emissiveIntensity: 0.35 }));
  m.castShadow = true;
  return m;
}

/** Uma cena só com a logo: gira devagar, olha para o mouse e pode ser girada na mão. */
export function mostrarLogo3d(caixa) {
  const canvas = document.createElement('canvas');
  caixa.append(canvas);
  let r;
  try {
    r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    caixa.innerHTML = '<img src="p/insula/simbolo_3d.webp" alt="" />';
    return () => {};
  }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
  cam.position.z = 3.3;
  const pm = new THREE.PMREMGenerator(r);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  cena.environmentIntensity = 0.7;
  const l = new THREE.DirectionalLight(0xffffff, 2.2);
  l.position.set(-2, 3, 4);
  cena.add(l);
  const g = new THREE.Group();
  cena.add(g);
  criarLogo3d().then((m) => g.add(m));

  let vivo = true, naTela = false, giro = -0.5, vel = 0.5, mx = 0, my = 0, puxa = null, antes = performance.now();
  const medir = () => {
    r.setSize(caixa.clientWidth, caixa.clientHeight, false);
    cam.aspect = caixa.clientWidth / caixa.clientHeight;
    cam.position.z = cam.aspect < 1 ? 3.3 / cam.aspect : 3.3;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(caixa);
  const io = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
  io.observe(caixa);
  const mover = (e) => {
    const b = caixa.getBoundingClientRect();
    mx = ((e.clientX - b.left) / b.width) * 2 - 1;
    my = ((e.clientY - b.top) / b.height) * 2 - 1;
    if (puxa) {
      const d = ((e.clientX - puxa.x) / b.width) * 7;
      giro += d;
      vel = THREE.MathUtils.clamp(d * 45, -9, 9);
      puxa.x = e.clientX;
    }
  };
  caixa.addEventListener('pointermove', mover);
  caixa.addEventListener('pointerdown', (e) => {
    puxa = { x: e.clientX };
    caixa.setPointerCapture(e.pointerId);
  });
  for (const n of ['pointerup', 'pointercancel']) caixa.addEventListener(n, () => (puxa = null));
  (function quadro(agora) {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    const dt = Math.min(0.04, (agora - antes) / 1000 || 0);
    antes = agora;
    if (!naTela) return;
    if (!puxa) {
      vel += ((calmo ? 0 : 0.5) - vel) * Math.min(1, dt * 1.6); // volta para o giro lento
      giro += vel * dt;
    }
    g.rotation.y = giro;
    const k = Math.min(1, dt * 5);
    g.rotation.x += (my * 0.3 - g.rotation.x) * k;
    g.rotation.z += (-mx * 0.12 - g.rotation.z) * k;
    r.render(cena, cam);
  })(antes);
  return () => {
    vivo = false;
    ro.disconnect();
    io.disconnect();
    r.dispose();
    r.forceContextLoss();
  };
}
