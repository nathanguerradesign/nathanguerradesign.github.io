import { TRABALHOS, FERRAMENTAS, NIVEIS } from './conteudo.js';
import { criarPalco } from './palco.js';
import { createSound } from './som.js';
import { paginaTrabalhos, paginaProjeto, paginaSobre, paginaContato, ligarPagina } from './paginas.js';
import { t, UI, DICAS, CORPO, idioma, trocarIdioma, esc } from './idioma.js';
import { ligarCursor, dizer, calar, estado } from './cursor.js';
import { avancar, terminar, nivelDoAparelho } from './carga.js';

const $ = (s) => document.querySelector(s);
const raiz = document.documentElement;
const pagina = $('#pagina'), titulo = $('#titulo'), ficha = $('#ficha'), abrir = $('#abrir'), dicaGire = $('#dica'), canvas = $('#palco');
const som = createSound();
let somLigado = false;
let palco = null;
let semWebGL = false;
let atual = TRABALHOS[0], ladoAtual = 'a';

const tela = () => document.body.dataset.tela;
const pintar = (cor, tinta) => {
  raiz.style.setProperty('--cor', cor);
  raiz.style.setProperty('--tinta', tinta);
};
const projeto = (id) => TRABALHOS.find((p) => p.id === id);

// ---------- título gigante atrás do boneco ----------
function ajustarTitulo() {
  const el = titulo.firstElementChild;
  if (!el) return;
  el.style.fontSize = '100px';
  const cabe = innerWidth - Math.max(28, innerWidth * 0.05);
  const teto = innerHeight * (innerWidth < innerHeight * 0.8 ? 0.2 : 0.42);
  el.style.fontSize = `${Math.min((cabe / el.scrollWidth) * 100, teto)}px`;
}
function escrever(d, lado) {
  titulo.innerHTML = `<span>${[...d.nome].map((c, k) => `<i style="--i:${k}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</span>`;
  ajustarTitulo();
  let destino = d.id;
  if (lado === 'a') {
    ficha.innerHTML = `<h2>${d.nomeCompleto || d.nome}</h2><p><b>${t(d.tipo)}</b></p><p class="ficha-linha">${t(d.linha)}</p>`;
    abrir.textContent = t(UI.verProjeto);
  } else {
    ficha.innerHTML = `<h2>${t(d.completo || d.nome)}</h2><p class="nivel"><span aria-hidden="true">${[1, 2, 3].map((k) => `<i class="${k <= d.nivel ? 'cheio' : ''}"></i>`).join('')}</span><b>${t(NIVEIS[d.nivel])}</b></p><p class="ficha-linha">${t(d.para)}</p>`;
    destino = d.em[0];
    if (destino) abrir.textContent = `${t(UI.verNo)} ${projeto(destino).nome}`;
  }
  abrir.hidden = !destino;
  abrir.href = `#/trabalhos/${destino}`;
}

function aoSelecionar(d, lado, _i, primeiro) {
  atual = d;
  ladoAtual = lado;
  if (tela() === 'disco') pintar(d.cor, d.tinta);
  escrever(d, lado);
  document.querySelectorAll('[data-lado]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lado === lado)));
  if (!primeiro && somLigado) som.sfx('knob');
}
function aoAbrir(a) {
  if (a.tipo === 'corpo') location.hash = '#/sobre';
  else if (a.item.lado === 'a') location.hash = `#/trabalhos/${a.item.dado.id}`;
}
function aoGirar(v, naMao) {
  if (somLigado) som.scratch(v);
  if (naMao) dicaGire.classList.add('usada');
}

// ---------- idioma: troca todos os textos, os rótulos do disco e as falas do cursor ----------
function textosFixos() {
  raiz.lang = idioma() === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(UI[el.dataset.t])));
  document.querySelectorAll('[data-rotulo]').forEach((el) => el.setAttribute('aria-label', t(UI[el.dataset.rotulo])));
  document.querySelectorAll('[data-d]').forEach((el) => (el.dataset.dica = DICAS[el.dataset.d].map((x) => t(x)).join('|')));
  document.querySelectorAll('[data-idioma]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.idioma === idioma())));
  $('#som').textContent = t(somLigado ? UI.somOn : UI.somOff);
}
function falar(lingua) {
  if (lingua === idioma()) return;
  trocarIdioma(lingua);
  calar();
  textosFixos();
  escrever(atual, ladoAtual);
  palco?.trocarRotulos();
  const y = scrollY;
  rota({ quieto: true });
  scrollTo(0, y);
}

// ---------- rotas ----------
let limpar = null;
function mostrarPalco(jaFoi) {
  if (!palco) return;
  const q = tela();
  if (q === 'pagina') {
    // deixa o disco girar até o projeto durante a transição e depois para de desenhar
    setTimeout(() => {
      if (tela() !== 'pagina') return;
      palco.ativar(false);
      palco.focar(false, true);
    }, 700);
    return;
  }
  const estavaParado = jaFoi || q !== 'sobre' && raiz.dataset.veio === 'pagina';
  palco.focar(q === 'sobre', estavaParado);
  palco.ativar(true);
}
function rota({ quieto } = {}) {
  const [a, id] = location.hash.replace(/^#\/?/, '').split('/');
  limpar?.();
  limpar = null;
  calar();
  const proj = a === 'trabalhos' && id ? projeto(id) : null;
  const p = proj ? paginaProjeto(proj) : a === 'trabalhos' ? paginaTrabalhos() : a === 'sobre' ? paginaSobre() : a === 'contato' ? paginaContato() : null;
  document.querySelectorAll('[data-rota]').forEach((l) => (l.dataset.rota === a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current')));
  raiz.dataset.veio = tela();

  if (!p) {
    document.body.dataset.tela = 'disco';
    document.title = t(UI.tituloSite);
    pagina.hidden = true;
    pagina.innerHTML = '';
    canvas.style.transform = canvas.style.opacity = '';
    pintar(atual.cor, atual.tinta);
    if (semWebGL) location.replace('#/trabalhos');
    if (!quieto) mostrarPalco();
    ajustarTitulo();
    return;
  }
  document.body.dataset.tela = a === 'sobre' ? 'sobre' : 'pagina';
  document.title = `${p.titulo}, Nathan Guerra`;
  pintar(p.cor, p.tinta);
  som.scratch(0);
  pagina.hidden = false;
  pagina.innerHTML = p.html;
  if (!quieto) {
    scrollTo(0, 0);
    // reinicia a animação de entrada
    pagina.classList.remove('entra');
    void pagina.offsetWidth;
    pagina.classList.add('entra');
    pagina.focus({ preventScroll: true });
  }
  limpar = ligarPagina(pagina, pintar);
  if (proj && palco?.lado === 'a') palco.irParaId(proj.id);
  if (!quieto) mostrarPalco();
  seguirRetrato();
}
// na página sobre o retrato fica parado no canto e sobe junto quando o texto do lado dele acaba
function seguirRetrato() {
  if (tela() !== 'sobre') {
    canvas.style.opacity = '';
    return;
  }
  // no celular ele ocupa um vão entre a frase e o texto. offsetTop ignora a animação de entrada da página
  const vao = pagina.querySelector('.retrato-vao'), topo = vao?.parentElement;
  if (!vao) return;
  const y = (vao.offsetHeight ? vao.offsetTop + vao.offsetHeight : topo.offsetTop + topo.offsetHeight) + pagina.offsetTop - scrollY - innerHeight;
  canvas.style.transform = `translateY(${vao.offsetHeight ? y : Math.min(0, y)}px)`;
  // e se desfaz aos poucos antes de "Como eu trabalho"
  const k = Math.max(0, Math.min(1, (scrollY / innerHeight - 0.06) / 0.4));
  canvas.style.opacity = palco ? 1 - k * k * (3 - 2 * k) : '';
}

// ---------- controles ----------
$('#ant').onclick = () => palco?.andar(-1);
$('#prox').onclick = () => palco?.andar(1);
document.querySelectorAll('[data-lado]').forEach((b) => (b.onclick = () => {
  if (somLigado) som.sfx('flip');
  palco?.virar(b.dataset.lado);
}));
$('#idioma').onclick = () => falar(idioma() === 'pt' ? 'en' : 'pt');
$('#som').onclick = (e) => {
  somLigado = !somLigado;
  e.currentTarget.setAttribute('aria-pressed', String(somLigado));
  e.currentTarget.textContent = t(somLigado ? UI.somOn : UI.somOff);
  if (somLigado) som.play();
  else {
    som.scratch(0);
    som.pause();
  }
};
document.addEventListener('sfx', (e) => somLigado && som.sfx(e.detail));
document.addEventListener('video-com-som', (e) => somLigado && (e.detail ? som.pause() : som.play()));
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (tela() !== 'disco') {
    if (e.key === 'Escape') location.hash = '#/';
    return;
  }
  if (e.key === 'ArrowRight') palco?.andar(1);
  if (e.key === 'ArrowLeft') palco?.andar(-1);
  if (e.key === 'Enter' && document.activeElement === document.body && !abrir.hidden) abrir.click();
});
addEventListener('resize', () => {
  ajustarTitulo();
  seguirRetrato();
});
addEventListener('scroll', seguirRetrato, { passive: true });
addEventListener('hashchange', () => rota());

ligarCursor((e, alvo) => {
  if (!palco || tela() === 'pagina') return false;
  if (palco.puxando) {
    calar();
    estado('pega');
    return true;
  }
  if (tela() === 'disco' && alvo !== canvas) return false;
  const a = palco.alvoEm(e);
  if (a?.tipo === 'corpo') {
    // de longe, o que não tem fala própria convida a chegar perto; no retrato, fica quieto
    const c = tela() === 'sobre' && a.zona === 'rosto' ? null : CORPO[a.zona] || (tela() === 'disco' ? CORPO.rosto : null);
    if (c) dizer(...c.map((x) => t(x)));
    else calar();
    estado(tela() === 'disco' ? 'link' : '');
    return true;
  }
  if (a?.tipo === 'item') {
    const d = a.item.dado;
    dizer(t(d.nomeCompleto || d.nome), a.item.lado === 'a' ? t(d.tipo) : `${t(NIVEIS[d.nivel])}: ${t(d.para)}`);
    estado('link');
    return true;
  }
  if (tela() !== 'disco') return false;
  estado('pega');
  if (dicaGire.classList.contains('usada')) calar();
  else dizer(...DICAS.disco.map((x) => t(x)));
  return true;
});

// ---------- partida ----------
textosFixos();
escrever(atual, 'a');
pintar(atual.cor, atual.tinta);
rota();
const fontes = Promise.all([document.fonts.load('600 44px Onest'), document.fonts.load('700 44px Onest'), document.fonts.load('120px "Dela Gothic One"')]).catch(() => {});
fontes.then(ajustarTitulo);
// páginas de texto não esperam o 3D: basta a letra e a primeira imagem
const chegouEmPagina = tela() === 'pagina';
if (chegouEmPagina) {
  const primeira = pagina.querySelector('img');
  avancar(0.3);
  await fontes;
  avancar(0.6);
  await Promise.race([primeira?.decode?.().catch(() => {}), new Promise((ok) => setTimeout(ok, 2500))]);
  await terminar();
}
try {
  await fontes;
  palco = await criarPalco({
    canvas,
    trabalhos: TRABALHOS,
    ferramentas: FERRAMENTAS,
    textoRotulo: (l) => `NATHAN GUERRA • ${t(l === 'a' ? UI.ladoAx : UI.ladoBx).toUpperCase()} • `,
    aoSelecionar, aoAbrir, aoGirar,
    nivel: nivelDoAparelho(),
    aoCarregar: chegouEmPagina ? () => {} : avancar,
  });
  await terminar();
  palco.comecar();
  document.body.classList.add('pronto');
  if (tela() === 'pagina') palco.ativar(false);
  else mostrarPalco(true);
  seguirRetrato();
} catch (e) {
  // sem 3D, a lista de trabalhos vira a entrada do site
  console.error(e);
  semWebGL = true;
  document.body.classList.add('sem-3d');
  terminar();
  if (tela() === 'disco') location.replace('#/trabalhos');
}
