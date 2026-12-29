// Blocos que montam as páginas de projeto. Cada função devolve HTML; ligarBlocos() dá vida depois.
import MEDIDAS from './medidas.js';
import { MARKETING } from './conteudo.js';
import { t, i, dica, esc } from './idioma.js';

export const url = (s) => encodeURI(s);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const proporcao = (src) => MEDIDAS[src] || 1;
const altDe = (b, k) => (Array.isArray(b.alt) ? b.alt[k] : b.alt) || '';

export const midia = (src, alt, poster) =>
  /\.(mp4|webm)$/.test(src)
    ? `<video src="${url(src)}" ${poster ? `poster="${url(poster)}"` : ''} muted loop playsinline preload="${poster ? 'none' : 'metadata'}" aria-label="${esc(alt)}"></video>`
    : `<img src="${url(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" />`;

const setas = () => `
  <div class="setas">
    <button type="button" data-anda="-1" aria-label="${esc(t(i('Anterior', 'Previous')))}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
    <button type="button" data-anda="1" aria-label="${esc(t(i('Próximo', 'Next')))}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
  </div>`;

/** Carrossel com setas. itens: { src, poster?, nome, legenda? } */
export const trilho = ({ titulo, itens, formato }) => `
  <section class="trilho trilho-${formato}">
    <div class="trilho-topo"><h2 class="h-secao">${t(titulo)}</h2>${setas()}</div>
    <div class="trilho-fita" tabindex="0" role="region" aria-label="${esc(t(titulo))}">
      ${itens.map((c) => `<figure>${midia(c.src, t(c.nome), c.poster)}${c.legenda ? `<figcaption><b>${esc(t(c.nome))}</b>${esc(t(c.legenda))}</figcaption>` : ''}</figure>`).join('')}
    </div>
  </section>`;

const TIPOS = {
  texto: (b) => `<section class="b-texto"><h2>${t(b.titulo)}</h2><p>${t(b.texto)}</p></section>`,

  linha: (b) => `<section class="b-linha${b.celular ? ' celulares' : ''}${b.inteiro ? ' inteiro' : ''}"${b.fundo ? ` style="background:${b.fundo}"` : ''}>${b.m
    .map((src, k) => `<figure style="--r:${proporcao(src)}">${midia(src, t(altDe(b, k)), b.poster)}</figure>`)
    .join('')}</section>`,

  grade: (b) => `<section class="b-grade${b.formato ? ` ${b.formato}` : ''}${b.borda ? ' borda' : ''}" style="--n:${b.colunas || 4}">${b.m
    .map((src, k) => `<figure style="background:${b.fundos?.[k] || b.fundo}">${midia(src, t(altDe(b, k)))}</figure>`)
    .join('')}</section>`,

  treme: (b) => `<section class="b-treme" style="--n:${b.itens.length}">${b.itens
    .map(([src, nome], k) => `<figure style="background:${b.fundo}"><i role="img" aria-label="${esc(t(nome))}" style="background-image:url('${url(src)}');animation-delay:${-k * 0.17}s"></i></figure>`)
    .join('')}</section>`,

  esteira: (b) => `<section class="b-esteira">${b.faixas
    .map((f) => {
      const itens = (oculto) => f.itens
        .map(([src, nome, k = 1], n) => `<img src="${url(src)}" alt="${oculto ? '' : esc(t(nome))}" style="--k:${k};--d:${0.75 + ((n * 7) % 5) * 0.09}s;--a:${-(n * 0.23).toFixed(2)}s;--g:${3 + ((n * 5) % 4)}deg" />`)
        .join('');
      return `<div class="faixa${f.volta ? ' volta' : ''}" style="background:${f.fundo};--t:${f.itens.length * 3.4}s"><div class="corrente"><div>${itens(false)}</div><div aria-hidden="true">${itens(true)}</div></div></div>`;
    })
    .join('')}</section>`,

  trilho,

  quadros: (b) => `<section class="b-quadros">${b.itens
    .map(([src, nome, texto]) => `<figure><img src="${url(src)}" alt="" loading="lazy" /><figcaption><b>${t(nome)}</b>${t(texto)}</figcaption></figure>`)
    .join('')}</section>`,

  roda: (b) => `<section class="b-roda" data-pega ${dica(b.titulo, i('segure e gire a roda', 'grab and spin the wheel'))} aria-label="${esc(t(b.titulo))}">
    <h2 class="h-secao">${t(b.titulo)}</h2>
    <ul>${b.itens
      .map(([f, nome]) => `<li><span><img src="p/verus/icones-claro/${f}.svg" alt="${esc(t(nome))}" draggable="false" /></span><span><img src="p/verus/icones-escuro/${f}.svg" alt="" draggable="false" /><b>${t(nome)}</b></span></li>`)
      .join('')}</ul></section>`,

  // ---------- Ínsula ----------
  abertura: (b) => `<section class="b-abertura">
    <img class="fita" src="${url(b.fita)}" alt="" />
    <div class="celular"><video src="${url(b.video)}" muted loop playsinline preload="auto" aria-label="${esc(t(b.alt))}"></video></div>
  </section>`,

  logo3d: (b) => `<section class="b-logo3d" data-pega data-logo3d ${dica(b.alt, b.frase)} role="img" aria-label="${esc(t(b.alt))}"></section>`,

  documentario: (b) => `<section class="b-doc" style="background:${b.fundo}">
    <div class="doc-tela"><video src="${url(b.video)}" poster="${url(b.capa)}" playsinline preload="none" data-manual aria-label="${esc(t(b.nome))}"></video>
      <button type="button" class="doc-toca" aria-label="${esc(`${t(b.nome)}. ${t(b.ver)}`)}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>${t(b.ver)}</span></button>
    </div>
    <input type="range" min="0" max="1000" value="0" aria-label="${esc(t(i('Posição do vídeo', 'Video position')))}" />
    <p class="doc-fala" data-falas="${esc(JSON.stringify(b.falas.map(([s, q, x]) => [s, ...(b.quem[q] || ['', '']).map((y) => (y ? t(y) : '')), t(x)])))}"><b>${t(b.nome)}</b><span>${t(b.frase)}</span></p>
  </section>`,

  frentes: (b) => `<section class="b-frentes">
    ${b.itens.map((f) => `<figure style="background:${f.cor};color:${f.tinta}"><figcaption><b>${t(f.nome)}</b>${t(f.frase)}</figcaption><div class="celular"><img src="${url(f.img)}" alt="" loading="lazy" /></div></figure>`).join('')}
    <img class="fitas" src="${url(b.fitas)}" alt="" loading="lazy" />
  </section>`,

  adesivos: (b) => `<section class="b-adesivos" style="background:${b.fundo}" data-adesivos="${b.m.map(url).join('|')}" ${dica(b.titulo, b.frase)} role="img" aria-label="${esc(t(b.titulo))}"></section>`,

  // ---------- Mixtape ----------
  palcoMix: (b) => `<section class="b-palco-mix" style="background-image:url('${url(b.fundo)}')"><img class="nome" src="${url(b.nome)}" alt="Mixtape" /><img class="mix" src="${url(b.mix)}" alt="${esc(t(b.alt))}" /></section>`,

  caixa: (b) => `<section class="b-caixa" data-caixa="${b.pasta}" role="img" aria-label="${esc(t(b.alt))}"><div></div></section>`,

  revista: (b) => `<section class="b-revista" data-revista="${b.pasta}" data-paginas="${b.paginas}">
    <h2 class="h-secao">${t(b.titulo)}</h2>
    <div class="rev-palco" data-pega ${dica('Mixtape, vol. 1', b.frase)}></div>
    <div class="rev-pe"><span class="rev-conta" aria-live="polite"></span>${setas()}</div>
  </section>`,

  antes: (b) => `<section class="b-antes">
    ${b.itens.map((c) => `<figure><div class="lado" style="background:${c.fa}"><img class="${c.solto.includes('a') ? 'solto' : ''}" src="${url(c.a)}" alt="${esc(`${t(c.nome)}, ${t(b.antes)}`)}" loading="lazy" draggable="false" /><b>${t(b.antes)}</b></div><div class="lado novo" style="background:${c.fd}"><img class="${c.solto.includes('d') ? 'solto' : ''}" src="${url(c.d)}" alt="${esc(`${t(c.nome)}, ${t(b.depois)}`)}" loading="lazy" draggable="false" /><b>${t(b.depois)}</b></div><i></i></figure>`).join('')}
    <input type="range" min="0" max="100" value="50" aria-label="${esc(`${t(b.antes)}, ${t(b.depois)}`)}" />
  </section>`,

  poses: (b) => `<section class="b-poses">${b.itens.map(([src, nome, cor]) => `<figure style="background:${cor}"><img src="${url(src)}" alt="${esc(t(nome))}" loading="lazy" /></figure>`).join('')}</section>`,

  cores: (b) => `<section class="b-cores">${b.itens.map(([nome, cor, tinta]) => `<div style="background:${cor};color:${tinta}"><b>${t(nome)}</b>${cor}</div>`).join('')}</section>`,

  // mesma linguagem dos slides do TCC: fundo claro, brilhos de cor e degradê da marca
  marketing: () => {
    const { golden, swot, funil, mais } = MARKETING;
    const cabeca = (f) => `<header><h2>${t(f.nome)}</h2><p>${t(f.frase)}</p></header>`;
    return `<section class="b-marketing">
      <article class="m-golden">${cabeca(golden)}
        <div class="m-arte circulos">${[...golden.itens].reverse().map(([n]) => `<span>${t(n)}</span>`).join('')}</div>
        <dl>${golden.itens.map(([a, c]) => `<div><dt>${t(a)}</dt><dd>${t(c)}</dd></div>`).join('')}</dl>
      </article>
      <article class="m-swot">${cabeca(swot)}
        <ul>${swot.itens.map(([a, c]) => `<li><i aria-hidden="true">${t(a)[0]}</i><b>${t(a)}</b>${t(c)}</li>`).join('')}</ul>
      </article>
      <article class="m-funil">${cabeca(funil)}
        <div class="m-arte"><img src="${url(funil.img)}" alt="" loading="lazy" /></div>
        <ol>${funil.itens.map((f) => `<li>${t(f)}</li>`).join('')}</ol>
      </article>
      <p class="mais">${mais.map((m) => `<span>${t(m)}</span>`).join('')}</p>
    </section>`;
  },
};

export const bloco = (b) => (TIPOS[b.t] ? TIPOS[b.t](b) : '');

// ---------- vida ----------
function ligarTrilho(el) {
  const fita = el.querySelector('.trilho-fita'), bot = [...el.querySelectorAll('[data-anda]')];
  const ver = () => {
    const max = fita.scrollWidth - fita.clientWidth - 4;
    bot[0].disabled = fita.scrollLeft < 4;
    bot[1].disabled = fita.scrollLeft > max;
  };
  bot.forEach((b) => (b.onclick = () => {
    const passo = fita.children[1] ? fita.children[1].offsetLeft - fita.children[0].offsetLeft : fita.clientWidth;
    const n = Math.max(1, Math.floor(fita.clientWidth / passo) - 1);
    fita.scrollBy({ left: Number(b.dataset.anda) * passo * n, behavior: calmo ? 'auto' : 'smooth' });
  }));
  fita.addEventListener('scroll', ver, { passive: true });
  const ro = new ResizeObserver(ver);
  ro.observe(fita);
  return () => ro.disconnect();
}

// Roda de ícones: só o arco de cima aparece, e cada carta vira ao passar pelo topo.
function ligarRoda(el) {
  const cartas = [...el.querySelectorAll('li')], n = cartas.length, TAU = Math.PI * 2;
  let lado = 0, raio = 0, larg = 0, topo = 0, ang = 0, vel = 0.13, puxa = null, sobre = false, naTela = false, vivo = true, antes = performance.now(), rolagem = scrollY;
  const medir = () => {
    larg = el.clientWidth;
    lado = Math.max(132, Math.min(250, larg * 0.155));
    raio = (n * lado * 1.14) / TAU;
    topo = el.querySelector('h2').offsetHeight + lado * 0.62;
    el.style.setProperty('--lado', `${lado}px`);
  };
  const ro = new ResizeObserver(medir);
  ro.observe(el);
  medir();
  const io = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
  io.observe(el);
  el.addEventListener('pointerenter', () => (sobre = true));
  el.addEventListener('pointerleave', () => (sobre = false));
  el.addEventListener('pointerdown', (e) => {
    puxa = e.clientX;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (puxa === null) return;
    const d = (e.clientX - puxa) / raio;
    ang += d;
    vel = Math.max(-3, Math.min(3, d * 55));
    puxa = e.clientX;
  });
  for (const x of ['pointerup', 'pointercancel']) el.addEventListener(x, () => (puxa = null));
  const suave = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
  (function quadro(agora) {
    if (!vivo) return;
    requestAnimationFrame(quadro);
    const dt = Math.min(0.04, (agora - antes) / 1000 || 0);
    antes = agora;
    const rolou = scrollY - rolagem;
    rolagem = scrollY;
    if (!naTela) return;
    if (puxa === null) {
      if (!calmo) ang += rolou * 0.0007; // a rolagem empurra a roda
      vel += ((calmo ? 0 : sobre ? 0.035 : 0.13) - vel) * Math.min(1, dt * 1.8);
      ang += vel * dt;
    }
    cartas.forEach((c, k) => {
      let a = ((k / n) * TAU + ang) % TAU;
      if (a > Math.PI) a -= TAU;
      if (a < -Math.PI) a += TAU;
      const ve = Math.abs(a) < 1.25;
      c.style.visibility = ve ? 'visible' : 'hidden';
      if (!ve) return;
      const x = larg / 2 + Math.sin(a) * raio, y = topo + (1 - Math.cos(a)) * raio;
      const vira = suave((a + 0.13) / 0.26) * 180;
      const salto = Math.sin((vira / 180) * Math.PI);
      c.style.transform = `translate3d(${x - lado / 2}px, ${y - lado / 2 - salto * lado * 0.1}px, 0) rotateZ(${a}rad) rotateX(${8 - salto * 8}deg) rotateY(${vira}deg)`;
      c.style.zIndex = Math.round(100 - Math.abs(a) * 40);
    });
  })(antes);
  return () => {
    vivo = false;
    ro.disconnect();
    io.disconnect();
  };
}

// Adesivos: arraste qualquer um; clicar no fundo cola outro.
const COLADOS = [[0.17, 0.36, -9], [0.4, 0.66, 7], [0.6, 0.3, 10], [0.83, 0.62, -6]];
function ligarAdesivos(el) {
  const artes = el.dataset.adesivos.split('|');
  let n = 0, frente = 1;
  const colar = (x, y, giro) => {
    const a = document.createElement('img');
    a.src = artes[n++ % artes.length];
    a.alt = '';
    a.draggable = false;
    a.className = 'adesivo';
    a.style.cssText = `left:${x * 100}%;top:${y * 100}%;--g:${giro}deg;z-index:${frente++}`;
    el.append(a);
    if (n > 26) el.children[COLADOS.length].remove(); // não acumula para sempre
    return a;
  };
  COLADOS.forEach((c) => colar(...c));
  let mao = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const a = e.target.closest('.adesivo'), b = el.getBoundingClientRect();
    if (!a) {
      mao = { novo: true, x: e.clientX, y: e.clientY };
      return;
    }
    mao = { a, dx: e.clientX - b.left - (parseFloat(a.style.left) / 100) * b.width, dy: e.clientY - b.top - (parseFloat(a.style.top) / 100) * b.height };
    a.style.zIndex = frente++;
    a.classList.add('solto');
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!mao?.a) return;
    const b = el.getBoundingClientRect(), dentro = (v) => Math.max(0.04, Math.min(0.96, v));
    mao.a.style.left = `${dentro((e.clientX - b.left - mao.dx) / b.width) * 100}%`;
    mao.a.style.top = `${dentro((e.clientY - b.top - mao.dy) / b.height) * 100}%`;
  });
  el.addEventListener('pointerup', (e) => {
    if (mao?.novo && Math.hypot(e.clientX - mao.x, e.clientY - mao.y) < 8) {
      const b = el.getBoundingClientRect();
      colar((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, Math.random() * 28 - 14);
    }
    mao?.a?.classList.remove('solto');
    mao = null;
  });
  el.addEventListener('pointercancel', () => {
    mao?.a?.classList.remove('solto');
    mao = null;
  });
}

// Antes e depois: a linha dos três quadros anda junta. O nome fica preso a cada lado da imagem,
// então some com ela. A régua escondida serve para quem usa teclado.
function ligarAntes(el) {
  const regua = el.querySelector('input');
  const por = (v) => {
    el.style.setProperty('--x', `${v}%`);
    regua.value = v;
  };
  let puxa = false, mexeu = false;
  regua.addEventListener('input', () => {
    mexeu = true;
    por(regua.value);
  });
  el.querySelectorAll('figure').forEach((f) => {
    const ler = (e) => {
      if (e.pointerType !== 'mouse' && !puxa) return;
      const b = f.getBoundingClientRect();
      mexeu = true;
      por(Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100)));
    };
    f.addEventListener('pointermove', ler);
    f.addEventListener('pointerdown', (e) => {
      puxa = true;
      ler(e);
    });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) f.addEventListener(n, () => (puxa = false));
  });
  // ao aparecer, a linha passeia uma vez e mostra que dá para mexer
  let quadro = 0;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    if (calmo) return;
    const t0 = performance.now();
    (function anda(agora) {
      const k = Math.min(1, (agora - t0) / 2200);
      if (mexeu) return;
      por(50 + Math.sin(k * Math.PI * 2) * 38 * (1 - k * 0.4));
      if (k < 1) quadro = requestAnimationFrame(anda);
    })(t0);
  }, { threshold: 0.4 });
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(quadro);
  };
}

// Documentário: só toca com clique, com legenda no idioma do site. Avisa a música para abaixar.
function ligarDoc(el) {
  const v = el.querySelector('video'), bot = el.querySelector('button'), regua = el.querySelector('input'), fala = el.querySelector('.doc-fala');
  const falas = JSON.parse(fala.dataset.falas), inicio = fala.innerHTML;
  let atual = -1, quadro = 0;
  const avisar = (toca) => document.dispatchEvent(new CustomEvent('video-com-som', { detail: toca }));
  const legenda = () => {
    let k = -1;
    while (k + 1 < falas.length && falas[k + 1][0] <= v.currentTime) k++;
    if (k === atual) return;
    atual = k;
    if (k < 0) {
      fala.innerHTML = inicio;
      return;
    }
    const [, nome, papel, texto] = falas[k], b = document.createElement('b'), s = document.createElement('span');
    b.textContent = nome && `${nome}, ${papel}`;
    s.textContent = texto;
    fala.replaceChildren(...(nome ? [b, s] : [s]));
  };
  const anda = () => {
    quadro = requestAnimationFrame(anda);
    legenda();
    if (v.duration) regua.value = (v.currentTime / v.duration) * 1000;
    el.style.setProperty('--p', `${regua.value / 10}%`);
  };
  bot.onclick = () => (v.paused ? v.play().catch(() => {}) : v.pause());
  regua.addEventListener('input', () => {
    if (!v.duration) return;
    v.currentTime = (regua.value / 1000) * v.duration;
    el.style.setProperty('--p', `${regua.value / 10}%`);
    legenda();
  });
  v.addEventListener('play', () => {
    el.classList.add('tocando', 'visto');
    avisar(true);
    cancelAnimationFrame(quadro);
    anda();
  });
  v.addEventListener('pause', () => {
    el.classList.remove('tocando');
    avisar(false);
    cancelAnimationFrame(quadro);
  });
  v.addEventListener('ended', () => {
    el.classList.remove('visto');
    v.load(); // volta para a capa
    regua.value = 0;
    el.style.setProperty('--p', '0%');
    atual = -1;
    fala.innerHTML = inicio;
  });
  const io = new IntersectionObserver(([e]) => !e.isIntersecting && v.pause(), { threshold: 0.15 });
  io.observe(v);
  return () => {
    io.disconnect();
    cancelAnimationFrame(quadro);
    if (!v.paused) avisar(false);
    v.pause();
  };
}

// peças 3D: o código só é baixado na página que usa
function depois(el, importar, fora) {
  let vivo = true, parar = () => {};
  importar().then((ligar) => vivo && (parar = ligar(el)));
  fora.push(() => {
    vivo = false;
    parar();
  });
}

export function ligarBlocos(el) {
  const fora = [];
  el.querySelectorAll('.trilho').forEach((x) => fora.push(ligarTrilho(x)));
  el.querySelectorAll('.b-roda').forEach((x) => fora.push(ligarRoda(x)));
  el.querySelectorAll('[data-adesivos]').forEach(ligarAdesivos);
  el.querySelectorAll('.b-doc').forEach((x) => fora.push(ligarDoc(x)));
  el.querySelectorAll('.b-antes').forEach((x) => fora.push(ligarAntes(x)));
  el.querySelectorAll('[data-logo3d]').forEach((x) => depois(x, () => import('./logo3d.js').then((m) => m.mostrarLogo3d), fora));
  el.querySelectorAll('[data-caixa]').forEach((x) => depois(x, () => import('./caixa3d.js').then((m) => m.mostrarCaixa), fora));
  el.querySelectorAll('[data-revista]').forEach((x) => depois(x, () => import('./folhear.js').then((m) => m.ligarRevista), fora));
  return () => fora.forEach((f) => f());
}
