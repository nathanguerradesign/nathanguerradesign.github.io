// Caixa da Mixtape: a rolagem gira, abre a tampa e tira a revista de dentro.
// As artes são as do mockup original (frente, lado, cartão, tampa por dentro e aba).
import * as THREE from 'three';
import { textura } from './textura.js';

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = 2.303, P = 1.535, A = 0.591, E = 0.028; // largura, profundidade, altura, espessura do papelão
const CAPA = 0.7525; // largura da revista para cada 1 de altura

const faixa = (p, a, b) => THREE.MathUtils.clamp((p - a) / (b - a), 0, 1);
const suave = (k) => k * k * k * (k * (k * 6 - 15) + 10);
const entre = (a, b, k) => a + (b - a) * k;

export function mostrarCaixa(secao) {
  const quadro = secao.querySelector('div'), pasta = secao.dataset.caixa;
  const canvas = document.createElement('canvas');
  quadro.append(canvas);
  let r;
  try {
    r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    quadro.innerHTML = `<img src="${pasta}caixa/dentro.webp" alt="" />`;
    return () => {};
  }
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  // papelão fosco: sem reflexo, o preto fica preto e as artes mantêm a cor
  cena.add(new THREE.HemisphereLight(0xffffff, 0xd9b9a8, 1.9));
  const sol = new THREE.DirectionalLight(0xfff4e6, 1.9);
  sol.position.set(-2.6, 5, 4.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.radius = 7;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
  cena.add(sol);

  // ---------- materiais ----------
  const texturas = [];
  const arte = (nome) => {
    const t = textura(r, pasta + nome, () => (sujo = true));
    texturas.push(t);
    return new THREE.MeshLambertMaterial({ map: t });
  };
  let sujo = true;
  const preto = new THREE.MeshLambertMaterial({ color: 0x26282b });
  const papel = new THREE.MeshLambertMaterial({ color: 0xe9e6dc });
  const peca = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  // ordem das faces: +x, -x, +y, -y, +z, -z
  const painel = (w, h, d, troca = {}) => peca(new THREE.BoxGeometry(w, h, d), [0, 1, 2, 3, 4, 5].map((k) => troca[k] || preto));

  // ---------- base ----------
  const caixa = new THREE.Group();
  cena.add(caixa);
  const por = (m, x, y, z, pai = caixa) => {
    m.position.set(x, y, z);
    pai.add(m);
    return m;
  };
  const lado = arte('caixa/lado.webp');
  por(painel(L, E, P), 0, E / 2, 0);
  por(painel(L, A, E, { 4: arte('caixa/frente.webp') }), 0, A / 2, P / 2);
  por(painel(L, A, E), 0, A / 2, -P / 2);
  por(painel(E, A, P + E, { 1: lado }), -L / 2, A / 2, 0);
  por(painel(E, A, P + E, { 0: lado }), L / 2, A / 2, 0);
  por(painel(L - 0.08, 0.02, P - 0.08, { 2: arte('caixa/cartao.webp') }), 0, A * 0.62, 0);

  // ---------- tampa: dobra atrás; a aba e as orelhas entram na caixa ----------
  const tampa = new THREE.Group(), aba = new THREE.Group(), orelhas = [];
  tampa.position.set(0, A + E / 2, -P / 2);
  caixa.add(tampa);
  por(painel(L + E, E, P + E, { 2: arte('caixa/tampa.webp'), 3: arte('caixa/dentro.webp') }), 0, 0, P / 2, tampa);
  aba.position.set(0, 0, P - E * 1.4);
  tampa.add(aba);
  por(painel(L - 0.03, E * 0.7, A * 0.9, { 3: arte('caixa/aba.webp') }), 0, 0, (A * 0.9) / 2, aba);
  const redonda = (w, l, raio) => {
    const s = new THREE.Shape();
    s.moveTo(0, -l / 2);
    s.lineTo(w - raio, -l / 2);
    s.quadraticCurveTo(w, -l / 2, w, -l / 2 + raio);
    s.lineTo(w, l / 2 - raio);
    s.quadraticCurveTo(w, l / 2, w - raio, l / 2);
    s.lineTo(0, l / 2);
    return new THREE.ExtrudeGeometry(s, { depth: E * 0.7, bevelEnabled: false, curveSegments: 14 }).rotateX(Math.PI / 2);
  };
  for (const s of [-1, 1]) {
    const o = new THREE.Group();
    o.position.set(s * (L / 2 - E * 1.4), 0, P / 2);
    const m = peca(redonda(0.4, P * 0.92, 0.2), preto);
    m.rotation.y = s < 0 ? Math.PI : 0;
    o.add(m);
    tampa.add(o);
    orelhas.push([o, s]);
  }

  // ---------- revista ----------
  const revista = new THREE.Group(), altura = 1.42;
  const miolo = painel(altura * CAPA, altura, 0.045, { 0: papel, 1: papel, 2: papel, 3: papel, 4: arte('rev/01.webp'), 5: arte('rev/28.webp') });
  revista.add(miolo);
  cena.add(revista);

  // ---------- chão: só a sombra aparece ----------
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.26 }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  cena.add(chao);

  // ---------- roteiro ----------
  const guardada = { p: new THREE.Vector3(), q: new THREE.Quaternion() }, mostrada = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  const naCaixa = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2, 'XYZ'));
  const alvo = new THREE.Vector3();
  let mx = 0, my = 0, ex = 0, ey = 0;
  function posar(p) {
    const chega = suave(faixa(p, 0, 0.3)), abre = suave(faixa(p, 0.27, 0.56)), solta = suave(faixa(p, 0.34, 0.54)), sobe = suave(faixa(p, 0.58, 0.88));
    const estreita = cam.aspect < 1;
    caixa.scale.setScalar(entre(0.42, 1, chega) * entre(1, 0.86, sobe));
    caixa.rotation.set(entre(0.5, 0, chega), entre(-4.4, -0.56, chega) + entre(0, 0.56, sobe) + ex * 0.12, entre(-0.35, 0, chega));
    caixa.position.y = entre(0.9, 0, chega) - sobe * 0.55;
    chao.position.y = caixa.position.y - 0.004;
    chao.material.opacity = 0.26 * chega;
    tampa.rotation.x = -abre * 1.98;
    aba.rotation.x = entre(Math.PI / 2 + 0.04, -0.3, solta);
    orelhas.forEach(([o, s]) => (o.rotation.z = s * -entre(Math.PI / 2 - 0.03, 0.62, solta)));
    // câmera: chega de frente, sobe para olhar dentro e desce com a revista
    const alto = entre(entre(1.5, 3.7, abre), 1.7, sobe), longe = entre(entre(7.6, 7.5, abre), 6.9, sobe) * (estreita ? entre(2.2, 1.7, sobe) : 1);
    cam.position.set(0, alto * (estreita ? 1.3 : 1) + ey * 0.15, longe);
    alvo.set(0, entre(entre(0.45, 0.95, abre), 0.98, sobe), 0);
    cam.lookAt(alvo);

    caixa.updateMatrixWorld(true);
    guardada.p.set(0, A * 0.62 + 0.04, 0).applyMatrix4(caixa.matrixWorld);
    guardada.q.copy(caixa.quaternion).multiply(naCaixa);
    // no fim ela fica de frente para a câmera, um pouco inclinada
    mostrada.p.lerpVectors(alvo, cam.position, 0.3);
    mostrada.q.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(ey * 0.12, 0.24 * (1 - sobe) + ex * 0.22, -0.05)));
    revista.position.lerpVectors(guardada.p, mostrada.p, sobe);
    revista.position.y += Math.sin(sobe * Math.PI) * 0.5;
    revista.quaternion.slerpQuaternions(guardada.q, mostrada.q, suave(faixa(sobe, 0.12, 1)));
    revista.scale.setScalar(caixa.scale.x * entre(1, 0.98, sobe));
    revista.visible = abre > 0.02;
  }

  // compila tudo antes de a caixa aparecer
  posar(0.5);
  r.compile(cena, cam);

  let vivo = true, naTela = false, p = -1;
  const medir = () => {
    r.setSize(quadro.clientWidth, quadro.clientHeight, false);
    cam.aspect = quadro.clientWidth / quadro.clientHeight;
    cam.updateProjectionMatrix();
    sujo = true;
  };
  const ro = new ResizeObserver(medir);
  ro.observe(quadro);
  const io = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
  io.observe(secao);
  quadro.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
  });
  (function passo() {
    if (!vivo) return;
    requestAnimationFrame(passo);
    if (!naTela) return;
    const b = secao.getBoundingClientRect(), meta = faixa(-b.top + innerHeight * 0.35, 0, b.height - innerHeight * 0.75);
    const novo = p < 0 || calmo ? meta : p + (meta - p) * 0.14;
    const dx = (mx - ex) * 0.06, dy = (my - ey) * 0.06;
    if (!sujo && Math.abs(novo - p) < 0.0002 && Math.abs(dx) + Math.abs(dy) < 0.0004) return;
    p = novo;
    ex += dx;
    ey += dy;
    sujo = false;
    posar(p);
    r.render(cena, cam);
  })();
  return () => {
    vivo = false;
    ro.disconnect();
    io.disconnect();
    texturas.forEach((t) => t.dispose());
    r.dispose();
    r.forceContextLoss();
  };
}
