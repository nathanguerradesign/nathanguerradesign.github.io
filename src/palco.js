// O disco: gira com o arraste, para sempre em um item e vira para mostrar o lado B.
// Na página sobre, a mesma cena vira um retrato do personagem (ver "retrato").
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { criarTotem } from './totem.js';
import { criarFerramenta } from './ferramenta3d.js';
import { criarLogo3d } from './logo3d.js';

const R = 1.95; // raio do vinil
const RB = 1.42; // raio onde ficam os itens
const TOPO = 0.026;
const TAU = Math.PI * 2;
const ESC = 7.6; // escala do personagem
// o que cada aparelho aguenta: nitidez da tela e tamanho da sombra
const NIVEIS = { leve: [1, 1024], medio: [1.4, 1024], alto: [1.75, 2048] };
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

function telaDeSulcos() {
  const S = 1024, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#121212';
  x.fillRect(0, 0, S, S);
  for (let r = S * 0.17; r < S * 0.492; r += 2.1) {
    const k = Math.random();
    x.strokeStyle = `rgba(255,255,255,${0.025 + k * k * 0.075})`;
    x.lineWidth = 1;
    x.beginPath();
    x.arc(S / 2, S / 2, r, 0, 7);
    x.stroke();
  }
  // intervalos entre as faixas
  for (const f of [0.235, 0.305, 0.37, 0.435]) {
    x.strokeStyle = '#090909';
    x.lineWidth = 5;
    x.beginPath();
    x.arc(S / 2, S / 2, S * f, 0, 7);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// brilho em cunhas: fica parado enquanto o disco gira, como em um vinil de verdade
function telaDeBrilho() {
  const S = 512, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  const g = x.createConicGradient(0.35, S / 2, S / 2);
  const luz = [[0, 0], [0.06, 0.34], [0.12, 0], [0.42, 0], [0.5, 0.2], [0.56, 0.42], [0.63, 0], [0.86, 0], [0.92, 0.16], [1, 0]];
  for (const [p, a] of luz) g.addColorStop(p, `rgba(255,255,255,${a})`);
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function telaDeRotulo(lado, texto) {
  const S = 768, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, S, S);
  x.fillStyle = '#141414';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '600 44px Onest, sans-serif';
  const n = texto.length;
  x.save();
  x.translate(S / 2, S / 2);
  for (const ch of texto) {
    x.fillText(ch, 0, -S * 0.41);
    x.rotate(TAU / n);
  }
  x.restore();
  x.font = '120px "Dela Gothic One", sans-serif';
  x.fillText(lado, S * 0.24, S * 0.5);
  x.fillText(lado, S * 0.76, S * 0.5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function criarPalco({ canvas, trabalhos, ferramentas, textoRotulo, aoSelecionar, aoAbrir, aoGirar, nivel = 'alto', aoCarregar = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const [maximo, ladoSombra] = NIVEIS[nivel] || NIVEIS.medio;
  let nitidez = Math.min(nivel === 'alto' ? Math.max(devicePixelRatio, 1.25) : devicePixelRatio, maximo);
  renderer.setPixelRatio(nitidez);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  const sol = new THREE.DirectionalLight(0xfff1de, 2.5);
  sol.position.set(-3.2, 5.6, 4.4);
  sol.castShadow = true;
  sol.shadow.mapSize.set(ladoSombra, ladoSombra);
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = 5;
  cena.add(sol);
  const contra = new THREE.DirectionalLight(0xffffff, 1.3);
  contra.position.set(3.5, 3, -4);
  cena.add(contra, sol.target);

  // ---------- vinil ----------
  const viraDisco = new THREE.Group(); // vira de lado
  const gira = new THREE.Group(); // gira na mão
  viraDisco.add(gira);
  cena.add(viraDisco);
  const sulcos = telaDeSulcos();
  const lateral = new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.4 });
  const faceMat = new THREE.MeshStandardMaterial({ map: sulcos, color: 0x8a8a8a, roughness: 0.6, envMapIntensity: 0.35 });
  const vinil = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.05, 160), [lateral, faceMat, faceMat]);
  vinil.receiveShadow = true;
  gira.add(vinil);
  const rotMat = {
    a: new THREE.MeshStandardMaterial({ map: telaDeRotulo('A', textoRotulo('a')), roughness: 0.75 }),
    b: new THREE.MeshStandardMaterial({ map: telaDeRotulo('B', textoRotulo('b')), roughness: 0.75 }),
  };
  const lados = {};
  for (const l of ['a', 'b']) {
    const g = new THREE.Group();
    if (l === 'b') g.rotation.x = Math.PI;
    const rot = new THREE.Mesh(new THREE.CircleGeometry(0.62, 72), rotMat[l]);
    rot.rotation.x = -Math.PI / 2;
    rot.position.y = TOPO + 0.002;
    rot.receiveShadow = true;
    g.add(rot);
    gira.add(g);
    lados[l] = { grupo: g, itens: [] };
  }
  const brilho = new THREE.Mesh(
    new THREE.RingGeometry(0.64, R * 0.985, 128),
    new THREE.MeshBasicMaterial({ map: telaDeBrilho(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  brilho.rotation.x = -Math.PI / 2;
  brilho.position.y = TOPO + 0.004;
  cena.add(brilho);

  // sombra do disco no chão
  const cs = document.createElement('canvas');
  cs.width = cs.height = 256;
  const xs = cs.getContext('2d'), gs = xs.createRadialGradient(128, 128, 40, 128, 128, 128);
  gs.addColorStop(0, 'rgba(0,0,0,.5)');
  gs.addColorStop(0.62, 'rgba(0,0,0,.36)');
  gs.addColorStop(1, 'rgba(0,0,0,0)');
  xs.fillStyle = gs;
  xs.fillRect(0, 0, 256, 256);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.7, R * 2.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -0.3;
  chao.renderOrder = -1;
  cena.add(chao);

  // ---------- itens ----------
  const novoItem = (l, i, n, dado) => {
    const pivo = new THREE.Group();
    const a = (i / n) * TAU;
    pivo.position.set(Math.sin(a) * RB, TOPO, Math.cos(a) * RB);
    pivo.scale.setScalar(0.0001);
    const it = { pivo, a, i, dado, lado: l, pop: 0, inc: 0, vinc: 0 };
    pivo.userData.item = it;
    lados[l].grupo.add(pivo);
    lados[l].itens.push(it);
    return it;
  };
  // o carregamento de verdade: o personagem pesa 6 em 10, as peças 3 e o aquecimento 1
  const cargas = [];
  let baixado = 0, prontas = 0;
  const contar = () => aoCarregar(baixado * 0.6 + (cargas.length ? prontas / cargas.length : 0) * 0.3);
  trabalhos.forEach((t, i) => {
    const it = novoItem('a', i, trabalhos.length, t);
    if (t.modelo) {
      cargas.push(criarLogo3d().then((m) => {
        m.scale.setScalar(1.02);
        m.position.y = 0.56;
        it.modelo = m;
        it.pivo.add(m);
      }).catch((e) => console.warn(e.message)));
    }
    t.totens.forEach((src, k) => {
      const cargaTotem = criarTotem(src, k ? 0.42 : 0.98).then((g) => {
        if (k) g.position.set(k === 1 ? 0.56 : -0.55, 0, k === 1 ? 0.1 : -0.02);
        it.pivo.add(g);
      });
      cargas.push(cargaTotem.catch((e) => console.warn(e.message)));
    });
  });
  ferramentas.forEach((f, i) => novoItem('b', i, ferramentas.length, f).pivo.add(criarFerramenta(f, 0.62)));

  // ---------- personagem ----------
  const boneco = new THREE.Group();
  const corpo = new THREE.Group();
  boneco.add(corpo);
  boneco.position.y = TOPO;
  cena.add(boneco);
  let cabeca = null;
  const zonas = new THREE.Group(); // volumes invisíveis: dizem em que detalhe o mouse está
  zonas.scale.setScalar(ESC);
  corpo.add(zonas);
  const gltf = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('draco/'));
  cargas.push(
    gltf.loadAsync('models/character-hd.glb', (e) => {
      baixado = Math.min(1, e.loaded / (e.total || 2.2e6));
      contar();
    }).then(({ scene }) => {
      scene.scale.setScalar(ESC);
      const aniso = renderer.capabilities.getMaxAnisotropy();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;
        for (const m of ['map', 'normalMap', 'roughnessMap']) if (o.material[m]) o.material[m].anisotropy = aniso;
        if (/Piercing|Pendant/.test(o.name) || o.material.name === 'Metal') o.material.envMapIntensity = 1.6;
      });
      cabeca = scene.getObjectByName('Head');
      corpo.add(scene);
      criarZonas(scene);
    })
  );
  function criarZonas(modelo) {
    cena.updateMatrixWorld(true);
    const esfera = new THREE.SphereGeometry(1, 14, 10), nada = new THREE.MeshBasicMaterial();
    const zona = (nome, x, y, z, rx, ry, rz, naCabeca) => {
      const m = new THREE.Mesh(esfera, nada);
      m.position.set(x, y, z);
      m.scale.set(rx, ry, rz);
      m.visible = false;
      m.userData.zona = nome;
      zonas.add(m);
      zonas.updateMatrixWorld(true);
      if (naCabeca && cabeca) cabeca.attach(m);
    };
    zona('cabelo', 0, 0.206, -0.002, 0.0245, 0.0165, 0.0225, true);
    for (const l of [-1, 1]) zona('cabelo', l * 0.0185, 0.194, -0.005, 0.0065, 0.012, 0.014, true);
    zona('rosto', 0, 0.184, 0.006, 0.0135, 0.0165, 0.0125, true);
    for (const l of [-1, 1]) zona('brinco', l * 0.0125, 0.183, 0.002, 0.0038, 0.0045, 0.016, true);
    zona('colar', 0, 0.156, 0.013, 0.0095, 0.0125, 0.013);
    zona('jaqueta', 0, 0.137, 0, 0.043, 0.04, 0.021);
    zona('pulseira', 0.0325, 0.0985, 0.002, 0.0062, 0.0045, 0.016);
    zona('anel', -0.0305, 0.0845, 0.002, 0.0055, 0.006, 0.016);
    zona('cinto', -0.0195, 0.078, 0.014, 0.0055, 0.028, 0.012);
    zona('calca', 0, 0.06, 0, 0.038, 0.046, 0.022);
    for (const l of [-1, 1]) zona('tenis', l * 0.019, 0.01, 0.006, 0.0185, 0.0125, 0.03);
    // os piercings têm malha própria: usa a posição real deles
    for (const n of ['Piercing_Nose_L', 'Piercing_Nose_R', 'Piercing_Septum']) {
      const o = modelo.getObjectByName(n);
      if (!o) continue;
      const c = zonas.worldToLocal(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()));
      zona('piercing', c.x, c.y, c.z, 0.0032, 0.003, 0.01, true);
    }
  }
  cargas.forEach((c) => c.then(() => {
    prontas++;
    contar();
  }));
  await Promise.all(cargas);

  // ---------- estado ----------
  const st = { lado: 'a', ang: 0, vel: 0, alvo: 0, solto: true, sel: -1, virando: false, ativo: true, mostrado: false, f: 0, retrato: false };
  const passo = () => TAU / lados[st.lado].itens.length;
  const total = () => lados[st.lado].itens.length;
  const mod = (v, n) => ((v % n) + n) % n;
  const indice = (ang) => mod(Math.round(-ang / passo()), total());
  const cores = { a: new THREE.Color(), b: new THREE.Color() };

  function selecionar(i) {
    if (i === st.sel) return;
    const primeiro = st.sel < 0;
    st.sel = i;
    const it = lados[st.lado].itens[i];
    cores[st.lado].set(it.dado.rotulo);
    aoSelecionar(it.dado, st.lado, i, primeiro);
  }
  function irPara(i) {
    const p = passo();
    const atual = Math.round(-st.alvo / p);
    let dif = mod(i - mod(atual, total()), total());
    if (dif > total() / 2) dif -= total();
    st.alvo = -(atual + dif) * p;
    st.solto = true;
  }
  const andar = (d) => {
    st.alvo = (Math.round(st.alvo / passo()) - d) * passo();
    st.solto = true;
  };

  function estourar(l, abrir) {
    lados[l].itens.forEach((it) => {
      gsap.killTweensOf(it, 'pop');
      const ordem = Math.abs(((it.i - Math.max(0, st.sel) + total() * 1.5) % total()) - total() / 2);
      gsap.to(it, { pop: abrir ? 1 : 0, duration: calmo ? 0.01 : abrir ? 0.75 : 0.22, delay: calmo ? 0 : abrir ? (total() / 2 - ordem) * 0.05 : 0, ease: abrir ? 'elastic.out(1, 0.62)' : 'power2.in' });
    });
  }

  function virar(l) {
    if (l === st.lado || st.virando) return;
    st.virando = true;
    const antes = st.lado;
    estourar(antes, false);
    const meio = () => {
      st.lado = l;
      st.ang = st.alvo = st.vel = 0;
      st.sel = -1;
      selecionar(0);
    };
    const fim = () => {
      st.virando = false;
      estourar(l, true);
    };
    if (calmo) {
      viraDisco.rotation.x = l === 'b' ? Math.PI : 0;
      meio();
      fim();
      return;
    }
    // o boneco pula, o disco vira por baixo e ele cai de pé no outro lado
    gsap.timeline()
      .to(corpo.scale, { y: 0.86, x: 1.07, z: 1.07, duration: 0.16, ease: 'power2.out' }, 0.05)
      .to(corpo.scale, { y: 1.07, x: 0.97, z: 0.97, duration: 0.14 }, 0.21)
      .to(boneco.position, { y: 1.75, duration: 0.44, ease: 'power2.out' }, 0.21)
      .to(boneco.rotation, { y: `+=${TAU}`, duration: 0.86, ease: 'power1.inOut' }, 0.21)
      .to(brilho.material, { opacity: 0, duration: 0.15 }, 0.2)
      .to(viraDisco.rotation, { x: l === 'b' ? Math.PI : 0, duration: 0.74, ease: 'power2.inOut' }, 0.26)
      .call(meio, null, 0.62)
      .to(boneco.position, { y: TOPO, duration: 0.42, ease: 'power2.in' }, 0.65)
      .to(brilho.material, { opacity: 0.55, duration: 0.3 }, 1.0)
      .to(corpo.scale, { y: 0.88, x: 1.06, z: 1.06, duration: 0.09 }, 1.07)
      .to(corpo.scale, { y: 1, x: 1, z: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)' }, 1.16)
      .call(fim, null, 1.02);
  }

  // ---------- mão no disco ----------
  const raio = new THREE.Raycaster(), ndc = new THREE.Vector2(), mira = new THREE.Vector2();
  let toque = null, larguraMundo = 4;
  function alvoEm(e) {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    raio.setFromCamera(ndc, camera);
    const h = raio.intersectObjects(st.retrato ? zonas_() : [...zonas_(), lados[st.lado].grupo], true)[0];
    for (let o = h?.object; o; o = o.parent) {
      if (o.userData.zona) return { tipo: 'corpo', zona: o.userData.zona };
      if (o.userData.item) return { tipo: 'item', item: o.userData.item };
    }
    return null;
  }
  // as da cabeça moram no osso, para acompanhar o olhar
  const zonas_ = () => [zonas, ...(cabeca ? cabeca.children.filter((o) => o.userData.zona) : [])];
  // o boneco acompanha o mouse em qualquer lugar da janela
  addEventListener('pointermove', (e) => {
    const b = canvas.getBoundingClientRect();
    const cx = st.retrato ? b.left + centroX() : b.left + b.width / 2, cy = st.retrato ? b.top + b.height * 0.7 : b.top + b.height / 2;
    mira.set(THREE.MathUtils.clamp(((e.clientX - cx) / b.width) * 2, -1, 1), THREE.MathUtils.clamp(-((e.clientY - cy) / b.height) * 2, -1, 1));
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || st.virando) return;
    toque = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mexeu: false, vel: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!toque) return;
    const b = canvas.getBoundingClientRect();
    if (!toque.mexeu && Math.hypot(e.clientX - toque.x0, e.clientY - toque.y0) < 6) return;
    if (!toque.mexeu) {
      toque.mexeu = true;
      st.solto = false;
    }
    const agora = performance.now(), dt = Math.max(4, agora - toque.t) / 1000;
    const da = (((e.clientX - toque.x) / b.width) * larguraMundo) / RB;
    st.ang += da;
    toque.vel += (da / dt - toque.vel) * 0.35;
    toque.x = e.clientX;
    toque.y = e.clientY;
    toque.t = agora;
  });
  const largar = (e) => {
    if (!toque) return;
    const t = toque;
    toque = null;
    if (t.mexeu) {
      if (performance.now() - t.t > 90) t.vel = 0; // parou antes de soltar
      st.vel = THREE.MathUtils.clamp(t.vel, -16, 16);
      st.alvo = Math.round((st.ang + st.vel * 0.26) / passo()) * passo(); // para onde a inércia levaria
      st.solto = true;
      return;
    }
    if (e.type === 'pointercancel') return;
    const a = alvoEm(e);
    if (!a) return;
    if (a.tipo === 'item' && a.item.i !== st.sel) irPara(a.item.i);
    aoAbrir(a);
  };
  canvas.addEventListener('pointerup', largar);
  canvas.addEventListener('pointercancel', largar);
  let rodaT = 0;
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (st.virando) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    st.solto = false;
    st.ang -= THREE.MathUtils.clamp(d, -90, 90) * 0.0042;
    clearTimeout(rodaT);
    rodaT = setTimeout(() => {
      if (toque) return;
      st.alvo = Math.round(st.ang / passo()) * passo();
      st.solto = true;
    }, 110);
  }, { passive: false });

  // ---------- enquadramento ----------
  const disco = { pos: new THREE.Vector3(), olha: new THREE.Vector3() };
  const retrato = { pos: new THREE.Vector3(), olha: new THREE.Vector3() };
  const olhar = new THREE.Vector3();
  let W = 1, H = 1;
  const emPe = () => W < H * 0.8;
  // no retrato ele fica à esquerda (no meio, quando a tela é de celular)
  const centroX = () => (emPe() || W <= 760 ? W / 2 : Math.max(W * 0.25, H * 0.3));
  function medir() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const alto = emPe();
    // cabe o boneco na altura e o disco na largura (no celular a borda sangra um pouco)
    const dist = Math.max(alto ? 9.5 : 8.6, (R * (alto ? 0.86 : 1.12)) / (tan * camera.aspect));
    const alt = THREE.MathUtils.degToRad(17);
    const alvoY = alto ? 0.55 : 0.72;
    disco.pos.set(0, alvoY + Math.sin(alt) * dist, Math.cos(alt) * dist);
    disco.olha.set(0, alvoY, 0);
    larguraMundo = 2 * tan * camera.aspect * (dist - RB);
    // retrato: dos ombros para cima, encostado na borda de baixo
    const visivel = 0.69 / (alto || W <= 760 ? 0.44 : 0.74), base = 0.1345 * ESC + TOPO;
    retrato.olha.set(0, base + visivel / 2, 0);
    retrato.pos.set(0, base + visivel / 2 + 0.1, visivel / 2 / tan + 0.12);
    enquadrar();
  }
  function enquadrar() {
    camera.position.lerpVectors(disco.pos, retrato.pos, st.f);
    olhar.lerpVectors(disco.olha, retrato.olha, st.f);
    camera.setViewOffset(W, H, (W / 2 - centroX()) * st.f, 0, W, H);
    camera.lookAt(olhar);
    camera.updateProjectionMatrix();
  }
  // no retrato a sombra se concentra no rosto
  function luzes(perto) {
    const y = perto ? 1.45 : 0, c = sol.shadow.camera, l = perto ? 0.75 : 2.6;
    sol.target.position.set(0, y, 0);
    sol.position.set(-3.2, 5.6 + (perto ? 0.6 : 0), 4.4);
    Object.assign(c, { left: -l, right: l, top: l, bottom: -l });
    c.updateProjectionMatrix();
    sol.shadow.normalBias = perto ? 0.006 : 0.02;
  }
  function focar(v, jaFoi) {
    if (st.retrato === v) return;
    st.retrato = v;
    gsap.killTweensOf(st, 'f');
    gsap.killTweensOf(boneco.position);
    boneco.position.y = TOPO;
    corpo.scale.setScalar(1);
    if (v) mira.set(0.35, 0.1);
    estourar(st.lado, !v);
    if (jaFoi || calmo) {
      st.f = v ? 1 : 0;
      luzes(v);
      return enquadrar();
    }
    if (v) luzes(true);
    gsap.to(st, { f: v ? 1 : 0, duration: 0.95, ease: 'power3.inOut', onUpdate: enquadrar, onComplete: () => luzes(v) });
  }
  new ResizeObserver(medir).observe(canvas);
  medir();

  // ---------- quadro a quadro ----------
  let antes = performance.now(), velAnt = 0, angAnt = 0, tempo = 0, giroCorpo = 0, vGiro = 0, viraRetrato = 0;
  // ---------- nitidez que acompanha o aparelho ----------
  let soma = 0, quadros = 0;
  function menosNitido() {
    if (nitidez <= 0.75) {
      sol.castShadow = false; // último recurso
      return;
    }
    nitidez = Math.max(0.75, nitidez * 0.82);
    renderer.setPixelRatio(nitidez);
    medir();
  }
  function vigiar(ms) {
    if (ms > 250) return void (soma = quadros = 0); // voltou de outra aba
    soma += ms;
    if (++quadros < 90) return;
    if (soma / quadros > 25) menosNitido(); // abaixo de 40 quadros por segundo
    soma = quadros = 0;
  }
  /** Roda tudo uma vez atrás da tela de carregamento: o primeiro giro não engasga. */
  async function aquecer() {
    aoCarregar(0.92);
    const todos = [...lados.a.itens, ...lados.b.itens];
    todos.forEach((it) => {
      it.pivo.visible = true;
      it.pivo.scale.setScalar(0.5);
    });
    await renderer.compileAsync(cena, camera);
    const gl = renderer.getContext(), px = new Uint8Array(4), tempos = [];
    for (let k = 0; k < 9; k++) {
      await new Promise((ok) => setTimeout(ok));
      const a = performance.now();
      renderer.render(cena, camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // espera a placa terminar
      if (k > 2) tempos.push(performance.now() - a);
      aoCarregar(0.92 + k * 0.008);
    }
    todos.forEach((it) => it.pivo.scale.setScalar(0.0001));
    const medio = tempos.sort((a, b) => a - b)[tempos.length >> 1];
    for (let sobra = medio; sobra > 18 && nitidez > 0.75; sobra *= 0.67) menosNitido();
    return medio;
  }
  const custo = await aquecer();

  function quadro(agora) {
    requestAnimationFrame(quadro);
    if (st.ativo) vigiar(agora - antes);
    const dt = Math.min(0.033, (agora - antes) / 1000);
    antes = agora;
    if (!st.ativo || !dt) return;
    tempo += dt;

    if (st.solto) {
      // mola quase crítica, contínua com a velocidade da mão
      const ac = -62 * (st.ang - st.alvo) - 13.5 * st.vel;
      st.vel += ac * dt;
      st.ang += st.vel * dt;
    } else st.vel = (st.ang - angAnt) / dt;
    const vel = (st.ang - angAnt) / dt;
    const acel = THREE.MathUtils.clamp((vel - velAnt) / dt, -140, 140);
    angAnt = st.ang;
    velAnt = vel;
    if (!st.virando) selecionar(indice(st.ang));
    aoGirar(vel, !st.solto);

    gira.rotation.y = st.lado === 'b' ? -st.ang : st.ang;
    rotMat[st.lado].color.lerp(cores[st.lado], 1 - Math.exp(-dt * 8));

    for (const l of ['a', 'b']) {
      for (const it of lados[l].itens) {
        it.pivo.visible = it.pop > 0.004;
        if (!it.pivo.visible) continue;
        const w = it.a + st.ang; // ângulo no mundo: 0 é a frente
        const frente = (Math.cos(w) + 1) / 2;
        // cada totem é uma vareta com mola: a arrancada do disco o inclina
        it.vinc += (-170 * it.inc - 9 * it.vinc - (calmo ? 0 : acel * 0.55)) * dt;
        it.inc = THREE.MathUtils.clamp(it.inc + it.vinc * dt, -0.42, 0.42);
        const base = l === 'b' ? 0.62 : 0.7;
        it.pivo.scale.setScalar(Math.max(0.0001, it.pop * (base + (1 - base) * Math.pow(frente, 3))));
        // vira para quem olha, com um pouco de ângulo nas laterais
        it.pivo.rotation.set(0, -st.ang + Math.sin(w) * 0.55, 0);
        it.pivo.rotateZ(it.inc);
      }
    }

    // o boneco fica no lugar e o corpo sente o giro
    const r = st.f;
    vGiro += (-90 * giroCorpo - 10 * vGiro + (calmo ? 0 : vel * 2.4)) * dt;
    giroCorpo = THREE.MathUtils.clamp(giroCorpo + vGiro * dt, -0.7, 0.7);
    viraRetrato += (mira.x * 0.3 * r - viraRetrato) * (1 - Math.exp(-dt * 3));
    corpo.rotation.y = giroCorpo + viraRetrato;
    corpo.rotation.z = THREE.MathUtils.clamp(-giroCorpo * 0.12, -0.08, 0.08);
    if (!calmo && !st.virando) corpo.scale.y = 1 + Math.sin(tempo * 2.1) * (0.006 - r * 0.003);
    if (cabeca) {
      const k = 1 - Math.exp(-dt * 6);
      cabeca.rotation.y += (THREE.MathUtils.clamp(mira.x * (0.7 + r * 0.1), -0.62, 0.62) - giroCorpo * 0.7 - cabeca.rotation.y) * k;
      cabeca.rotation.x += (THREE.MathUtils.clamp(-mira.y * 0.28, -0.24, 0.24) - cabeca.rotation.x) * k;
    }
    for (const it of lados.a.itens) if (it.modelo && !calmo) it.modelo.rotation.y = Math.sin(tempo * 0.9) * 0.55;

    renderer.render(cena, camera);
  }

  return {
    andar, virar,
    irParaId(id) {
      const i = lados[st.lado].itens.findIndex((it) => it.dado.id === id);
      if (i >= 0) irPara(i);
    },
    get lado() { return st.lado; },
    get qualidade() { return { nivel, nitidez, custo, sombra: sol.castShadow }; },
    alvoEm,
    focar,
    get puxando() { return Boolean(toque?.mexeu); },
    trocarRotulos() {
      for (const [l, nome] of [['a', 'A'], ['b', 'B']]) {
        rotMat[l].map.dispose();
        rotMat[l].map = telaDeRotulo(nome, textoRotulo(l));
      }
    },
    ativar(v) {
      st.ativo = v;
      antes = performance.now();
      if (v) requestAnimationFrame(medir);
      if (v && !st.mostrado && st.retrato) st.mostrado = true; // entrou direto pela página sobre
      if (v && !st.mostrado) {
        st.mostrado = true;
        estourar('a', true);
        if (!calmo) {
          gsap.from(boneco.position, { y: 2.6, duration: 0.6, ease: 'power2.in' });
          gsap.fromTo(corpo.scale, { y: 0.86, x: 1.07, z: 1.07 }, { y: 1, x: 1, z: 1, duration: 0.6, delay: 0.6, ease: 'elastic.out(1, 0.5)' });
          st.ang = angAnt = 2.4; // chega girando
        }
      }
    },
    comecar() {
      selecionar(0);
      requestAnimationFrame(quadro);
    },
  };
}
