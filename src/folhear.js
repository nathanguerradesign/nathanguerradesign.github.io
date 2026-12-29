// Revista que folheia de verdade: a página se enrola em um cilindro a partir do ponto exato em que foi pega.
import * as THREE from 'three';
import gsap from 'gsap';
import { textura } from './textura.js';

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 0.7525, H = 1, RAIO = 0.075;

// P: onde está o ponto pego. D: direção da dobra. Lq: distância de P até a dobra. R: raio do rolo.
const CURVA = `
  uniform vec2 P; uniform vec2 D; uniform float Lq; uniform float R; uniform float vira;`;
const VERT = `${CURVA}
  uniform float folha; uniform float dz;
  varying vec2 vUv; varying vec2 vPos; varying float vA; varying float vS;
  void main() {
    vUv = uv;
    vec3 p = position;
    vA = 0.0; vS = -1.0;
    if (folha > 0.5) {
      float s = dot(p.xy - P, D) - Lq;
      vS = s;
      if (s > 0.0) {
        float a = min(s / R, 3.14159265);
        vA = a;
        float passa = max(0.0, s - 3.14159265 * R);
        p.xy += D * (-s + R * sin(a) - passa);
        p.z += R * (1.0 - cos(a));
      }
    }
    vPos = p.xy;
    p.z += dz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const FRAG = `${CURVA}
  uniform sampler2D frente; uniform sampler2D verso; uniform float folha; uniform float temFrente; uniform float temVerso; uniform float esquerda;
  varying vec2 vUv; varying vec2 vPos; varying float vA; varying float vS;
  // distância até o contorno da página, para a sombra da parte dobrada
  float fora(vec2 q) {
    vec2 c = abs(q - vec2(${(W / 2).toFixed(5)}, 0.0)) - vec2(${(W / 2).toFixed(5)}, ${(H / 2).toFixed(5)});
    return length(max(c, 0.0)) + min(max(c.x, c.y), 0.0);
  }
  void main() {
    bool f = gl_FrontFacing;
    vec3 papel = vec3(0.86, 0.85, 0.82);
    vec3 cor = f ? mix(papel, texture2D(frente, vUv).rgb, temFrente) : mix(papel, texture2D(verso, vec2(1.0 - vUv.x, vUv.y)).rgb, temVerso);
    float luz = 1.0;
    // o rolo pega menos luz de lado e um fio de brilho na crista
    if (vA > 0.0) {
      float n = cos(vA);
      luz *= 0.62 + 0.38 * abs(n);
      cor += 0.10 * pow(max(0.0, sin(vA + 0.55)), 14.0);
    }
    // lombada
    float x = esquerda > 0.5 ? 1.0 - vUv.x : vUv.x;
    luz *= 1.0 - 0.42 * exp(-x * 26.0) - 0.10 * exp(-x * 6.0);
    // sombra da folha dobrada sobre as páginas de baixo
    if (vira > 0.0 && (folha < 0.5 || vS <= 0.0)) {
      float t = dot(vPos - P, D) - Lq;
      if (t < R) {
        float d = fora(vPos + D * (3.14159265 * R - 2.0 * t));
        if (d > 0.0) luz *= 1.0 - vira * 0.42 * exp(-d / (0.018 + R * 0.5));
      } else if (esquerda < 0.5) {
        luz *= 1.0 - vira * 0.5 * exp(-(t - R) / (0.02 + R * 0.9));
      }
    }
    gl_FragColor = vec4(cor * luz, 1.0);
    #include <colorspace_fragment>
  }`;

export function ligarRevista(secao) {
  const palco = secao.querySelector('.rev-palco'), conta = secao.querySelector('.rev-conta'), bot = [...secao.querySelectorAll('[data-anda]')];
  const pasta = secao.dataset.revista, N = Number(secao.dataset.paginas), FOLHAS = N / 2;
  const canvas = document.createElement('canvas');
  palco.append(canvas);
  let r;
  try {
    r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    palco.innerHTML = `<img src="${pasta}01.webp" alt="" />`;
    return () => {};
  }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20), livro = new THREE.Group();
  cena.add(livro);

  // ---------- texturas: só as páginas por perto ficam na memória ----------
  const guarda = new Map();
  let sujo = true;
  function pagina(n) {
    if (n < 1 || n > N) return null;
    let g = guarda.get(n);
    if (!g) {
      g = { t: null, pronta: false };
      g.t = textura(r, `${pasta}${String(n).padStart(2, '0')}.webp`, () => {
        g.pronta = true;
        vestir();
      });
      guarda.set(n, g);
    }
    return g;
  }

  // ---------- folhas ----------
  const curva = { P: { value: new THREE.Vector2(W, 0) }, D: { value: new THREE.Vector2(1, 0) }, Lq: { value: 0 }, R: { value: 0.001 }, vira: { value: 0 } };
  const nada = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  nada.needsUpdate = true;
  const material = (extra) => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
    uniforms: { ...curva, frente: { value: nada }, verso: { value: nada }, temFrente: { value: 0 }, temVerso: { value: 0 }, folha: { value: 0 }, dz: { value: 0 }, esquerda: { value: 0 }, ...extra },
  });
  const plana = new THREE.PlaneGeometry(W, H).translate(W / 2, 0, 0);
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 96, 110).translate(W / 2, 0, 0), material({ folha: { value: 1 }, dz: { value: 0.0025 } }));
  const dir = new THREE.Mesh(plana, material()), esq = new THREE.Mesh(plana.clone().translate(-W, 0, 0), material({ esquerda: { value: 1 } }));
  folha.frustumCulled = false;
  livro.add(esq, dir, folha);
  // o miolo aparece nas bordas
  const papelMat = [0xd9d5ca, 0xc6c1b4].map((c) => new THREE.MeshBasicMaterial({ color: c }));
  const bordas = [-1, 1].map((s) => [3, 2, 1].map((k) => {
    const m = new THREE.Mesh(plana, papelMat[k % 2]);
    m.scale.x = s;
    m.material.side = THREE.DoubleSide;
    m.position.set(s * 0.0034 * k, -0.0026 * k, -0.002 * k);
    livro.add(m);
    return m;
  }));
  // sombra do livro na mesa
  const cs = document.createElement('canvas');
  cs.width = cs.height = 256;
  const g2 = cs.getContext('2d');
  g2.filter = 'blur(6px)';
  g2.fillStyle = '#000';
  g2.fillRect(18, 18, 220, 220);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, opacity: 0.42, depthWrite: false }));
  sombra.position.z = -0.02;
  sombra.renderOrder = -1;
  livro.add(sombra);

  // ---------- estado ----------
  // k: quantas folhas já viraram. ativa: folha em movimento. C: ponto pego. alvo: para onde ele vai
  let k = 0, ativa = -1, modo = 'parado', fila = 0, dita = -1, vivo = true, naTela = false, estreita = false, foco = 1;
  const C = new THREE.Vector2(W, -H / 2), P = new THREE.Vector2(W, -H / 2), alvo = new THREE.Vector2();
  const centro = { x: -W / 2 };

  function vestir() {
    const meio = ativa >= 0 ? ativa : k; // à esquerda, o verso da folha anterior; à direita, a frente da próxima
    const pe = pagina(meio * 2), pd = pagina((ativa >= 0 ? ativa + 1 : k) * 2 + 1);
    const veste = (m, nomes) => nomes.forEach(([u, tem, p]) => {
      m.material.uniforms[u].value = p?.pronta ? p.t : nada;
      m.material.uniforms[tem].value = p?.pronta ? 1 : 0;
    });
    esq.visible = Boolean(pe);
    dir.visible = Boolean(pd);
    veste(esq, [['frente', 'temFrente', pe]]);
    veste(dir, [['frente', 'temFrente', pd]]);
    folha.visible = ativa >= 0;
    if (ativa >= 0) veste(folha, [['frente', 'temFrente', pagina(ativa * 2 + 1)], ['verso', 'temVerso', pagina(ativa * 2 + 2)]]);
    bordas[0].forEach((m, n) => (m.visible = meio > (2 - n) * 2));
    bordas[1].forEach((m, n) => (m.visible = FOLHAS - (ativa >= 0 ? ativa + 1 : k) > (2 - n) * 2));
    for (let n = meio * 2 - 3; n <= meio * 2 + 6; n++) pagina(n);
    for (const [n, g] of guarda) {
      if (n >= meio * 2 - 5 && n <= meio * 2 + 8) continue;
      g.t.dispose();
      guarda.delete(n);
    }
    if (dita !== k) {
      dita = k;
      const de = k * 2, ate = Math.min(N, k * 2 + 1);
      conta.textContent = `${k === 0 ? 1 : k === FOLHAS ? N : `${de}–${ate}`} / ${N}`;
    }
    bot[0].disabled = k === 0 && ativa < 0;
    bot[1].disabled = k === FOLHAS && ativa < 0;
    sujo = true;
  }

  // o papel não rasga: o ponto pego nunca se afasta da lombada mais do que já estava
  function prender(v) {
    for (let n = 0; n < 2; n++) {
      for (const y of [H / 2, -H / 2]) {
        const raio = Math.hypot(C.x, C.y - y), dx = v.x, dy = v.y - y, d = Math.hypot(dx, dy);
        if (d > raio) v.set((dx / d) * raio, y + (dy / d) * raio);
      }
    }
    return v;
  }
  function dobrar() {
    const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy);
    if (d < 0.002) {
      curva.Lq.value = 9;
      curva.vira.value = 0;
      return;
    }
    curva.P.value.copy(P);
    curva.D.value.set(dx / d, dy / d);
    let m = -9;
    for (const y of [H / 2, -H / 2]) m = Math.max(m, (-P.x * dx + (y - P.y) * dy) / d);
    const R = Math.max(0.0004, Math.min(RAIO, d * 0.24, (d - 2 * m) / Math.PI));
    curva.R.value = R;
    curva.Lq.value = (d - Math.PI * R) / 2;
    curva.vira.value = Math.min(1, d * 6) * Math.min(1, 0.25 + Math.max(0, 2 * W - d) * 4);
  }
  const centroDe = (n) => (estreita ? (n === 0 || (n < FOLHAS && foco === 1) ? -W / 2 : W / 2) : n === 0 ? -W / 2 : n === FOLHAS ? W / 2 : 0);

  function pegar(n, y, daEsquerda) {
    ativa = n;
    C.set(W, THREE.MathUtils.clamp(y, -H / 2, H / 2));
    P.set(daEsquerda ? -W : W, C.y);
    vestir();
  }
  function soltar(vai, tempo = 0.75) {
    modo = 'indo';
    const n = ativa, fim = vai ? -W : W, y0 = P.y, arco = (C.y > 0.1 ? -1 : C.y < -0.1 ? 1 : 0) * 0.2, x0 = P.x;
    const o = { k: 0 }, resto = Math.min(1, Math.abs(fim - x0) / (2 * W));
    foco = estreita ? (vai ? 0 : 1) : 1;
    if (vai !== (n < k)) {
      document.dispatchEvent(new CustomEvent('sfx', { detail: 'flip' }));
      palco.removeAttribute('data-dica'); // já entendeu: a etiqueta sai da frente do texto
    }
    gsap.to(centro, { x: centroDe(vai ? n + 1 : n), duration: calmo ? 0.01 : tempo, ease: 'power2.inOut' });
    gsap.to(o, {
      k: 1, duration: calmo ? 0.01 : Math.max(0.22, tempo * (0.35 + 0.65 * resto)), ease: resto > 0.9 ? 'power2.inOut' : 'power2.out',
      onUpdate: () => {
        P.set(x0 + (fim - x0) * o.k, y0 + (C.y - y0) * o.k + Math.sin(o.k * Math.PI) * arco * resto);
        prender(P);
        sujo = true;
      },
      onComplete: () => {
        k = vai ? n + 1 : n;
        ativa = -1;
        modo = 'parado';
        curva.vira.value = 0;
        vestir();
        if (fila) {
          const s = Math.sign(fila);
          fila -= s;
          virar(s);
        }
      },
    });
  }
  // cliques com pressa entram na fila e viram um depois do outro, mais rápido
  function virar(s, y = -H / 2) {
    if (modo !== 'parado' && modo !== 'espia') {
      fila = THREE.MathUtils.clamp(fila + s, -4, 4);
      return;
    }
    // no celular cabe uma página por vez: antes de virar, passa para a vizinha
    if (estreita && ((s > 0 && foco === 0 && k < FOLHAS) || (s < 0 && foco === 1 && k > 0))) {
      foco = s > 0 ? 1 : 0;
      gsap.to(centro, { x: centroDe(k), duration: 0.45, ease: 'power2.inOut', onUpdate: () => (sujo = true) });
      return;
    }
    const n = s > 0 ? k : k - 1;
    if (n < 0 || n >= FOLHAS) {
      fila = 0;
      return;
    }
    if (ativa !== n || modo !== 'espia') pegar(n, y, s < 0);
    soltar(s > 0, fila ? 0.42 : 0.85);
  }
  bot.forEach((b) => (b.onclick = () => virar(Number(b.dataset.anda))));

  // ---------- mão ----------
  const raio = new THREE.Raycaster(), chao = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), aqui = new THREE.Vector3();
  function ponto(e) {
    const b = canvas.getBoundingClientRect();
    raio.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
    raio.ray.intersectPlane(chao, aqui);
    return { x: aqui.x - livro.position.x, y: aqui.y - livro.position.y };
  }
  const noLivro = (p) => Math.abs(p.y) < H / 2 + 0.05 && ((p.x > 0 && p.x < W + 0.06 && k < FOLHAS) || (p.x < 0 && p.x > -W - 0.06 && k > 0));
  let mao = null;
  palco.addEventListener('pointerdown', (e) => {
    if (e.button || (modo !== 'parado' && modo !== 'espia')) {
      if (modo === 'indo') virar(ponto(e).x > 0 ? 1 : -1);
      return;
    }
    const p = ponto(e);
    if (!noLivro(p)) return;
    const s = p.x > 0 ? 1 : -1;
    pegar(s > 0 ? k : k - 1, p.y, s < 0);
    mao = { x: p.x, y: p.y, s, andou: false, t: performance.now(), vx: 0, ux: p.x };
    alvo.copy(P);
    modo = 'mao';
    palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener('pointermove', (e) => {
    const p = ponto(e);
    if (mao) {
      if (Math.hypot(p.x - mao.x, p.y - mao.y) > 0.02) mao.andou = true;
      mao.vx = mao.vx * 0.6 + (p.x - mao.ux) * 0.4;
      mao.ux = p.x;
      // quem pega no meio da página também chega ao outro lado
      const ganho = (2 * W) / (Math.abs(mao.x) + W);
      alvo.set(mao.s * W + (p.x - mao.x) * ganho, C.y + (p.y - mao.y) * ganho);
      alvo.x = THREE.MathUtils.clamp(alvo.x, -W, W);
      prender(alvo);
      return;
    }
    if (e.pointerType !== 'mouse' || calmo) return;
    // a ponta mais perto levanta um pouco
    const perto = noLivro(p) && Math.abs(p.x) > W * 0.72;
    if (perto && modo === 'parado') {
      pegar(p.x > 0 ? k : k - 1, p.y > 0 ? H / 2 : -H / 2, p.x < 0);
      modo = 'espia';
    }
    if (modo === 'espia') alvo.set(perto && p.x > 0 === P.x > 0 ? Math.sign(P.x) * (W - 0.1) : Math.sign(P.x) * W, C.y - Math.sign(C.y) * (perto ? 0.06 : 0));
  });
  const largar = (e) => {
    if (mao) {
      const { s, andou, vx } = mao, clique = !andou && e.type === 'pointerup';
      mao = null;
      if (e.type === 'pointercancel') return soltar(s < 0); // a pessoa estava só rolando a tela
      // no celular a direção do gesto manda, não a página em que o dedo está
      const b = palco.getBoundingClientRect(), rumo = clique ? (e.clientX > b.left + b.width / 2 ? 1 : -1) : Math.abs(vx) > 0.012 ? -Math.sign(vx) : 0;
      if (estreita && rumo && rumo !== s) {
        ativa = -1;
        modo = 'parado';
        curva.vira.value = 0;
        vestir();
        return virar(rumo);
      }
      soltar(clique ? s > 0 : Math.abs(vx) > 0.012 ? vx < 0 : P.x < 0);
    } else if (modo === 'espia') alvo.set(Math.sign(P.x) * W, C.y);
  };
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) palco.addEventListener(n, largar);
  const teclas = (e) => {
    if (!naTela || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') virar(1);
    if (e.key === 'ArrowLeft') virar(-1);
  };
  addEventListener('keydown', teclas);

  // ---------- desenho ----------
  const medir = () => {
    const w = palco.clientWidth, h = palco.clientHeight;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    estreita = cam.aspect < 1.05;
    const cabe = Math.max(H * 1.2, ((estreita ? W * 1.08 : W * 2.14) / cam.aspect));
    cam.position.z = cabe / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.updateProjectionMatrix();
    centro.x = centroDe(k);
    sujo = true;
  };
  const ro = new ResizeObserver(medir);
  ro.observe(palco);
  // começa a baixar um pouco antes de aparecer
  let chamou = false;
  const io = new IntersectionObserver(([e]) => {
    naTela = e.isIntersecting;
    if (naTela && !chamou) {
      chamou = true;
      vestir();
    }
  }, { rootMargin: '60% 0px' });
  io.observe(palco);
  (function quadro() {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    if (!naTela) return;
    if (modo === 'mao' || modo === 'espia') {
      const f = modo === 'mao' ? 0.38 : 0.16, dx = alvo.x - P.x, dy = alvo.y - P.y;
      P.x += dx * f;
      P.y += dy * f;
      prender(P);
      if (Math.abs(dx) + Math.abs(dy) > 0.0006) sujo = true;
      else if (modo === 'espia' && Math.abs(P.x) > W - 0.004) {
        // a ponta voltou para o lugar
        modo = 'parado';
        ativa = -1;
        curva.vira.value = 0;
        vestir();
      }
      if (modo === 'mao' && !estreita) {
        const t = (W - P.x) / (2 * W), a = centroDe(ativa), b = centroDe(ativa + 1);
        centro.x += (a + (b - a) * t - centro.x) * 0.3;
      }
    }
    if (!sujo) return;
    sujo = false;
    if (ativa >= 0) dobrar();
    livro.position.x = centro.x;
    const e = esq.visible || (ativa >= 0 && P.x < 0), d = dir.visible || (ativa >= 0 && P.x > 0);
    sombra.scale.set((e && d ? 2 * W : W) * 1.164, H * 1.164, 1);
    sombra.position.set(e && d ? 0 : d ? W / 2 : -W / 2, -0.015, -0.02);
    r.render(cena, cam);
  })();

  return () => {
    vivo = false;
    gsap.killTweensOf(centro);
    removeEventListener('keydown', teclas);
    ro.disconnect();
    io.disconnect();
    guarda.forEach((g) => g.t.dispose());
    r.dispose();
    r.forceContextLoss();
  };
}
