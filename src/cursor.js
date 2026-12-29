// O cursor é um disquinho. Em cima de qualquer coisa com data-dica ele diz o que é.
const el = document.createElement('div');
el.className = 'cursor';
el.setAttribute('aria-hidden', 'true');
el.innerHTML = '<i></i>';
const fala = document.createElement('div');
fala.className = 'etiqueta';
fala.setAttribute('aria-hidden', 'true');

const comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
let x = 0, y = 0, dito = '', preso = 0;

function posicionar() {
  el.style.transform = `translate(${x}px, ${y}px)`;
  const w = fala.offsetWidth, h = fala.offsetHeight;
  // perto da borda a fala passa para cima do cursor, sem tampar o que ele aponta
  const aperto = x + 26 + w > innerWidth - 8, fx = Math.min(x + 26, innerWidth - w - 14);
  const fy = aperto || y + 14 + h > innerHeight - 8 ? y - h - 26 : y + 14;
  fala.style.transform = `translate(${Math.max(8, fx)}px, ${fy < 8 ? y + 26 : fy}px)`;
}
export function dizer(nome, frase = '') {
  const chave = `${nome}|${frase}`;
  if (chave !== dito) {
    dito = chave;
    fala.replaceChildren();
    const b = document.createElement('b');
    b.textContent = nome;
    fala.append(b);
    if (frase) fala.append(document.createTextNode(frase));
  }
  fala.classList.add('on');
  posicionar();
}
export function calar() {
  clearTimeout(preso);
  preso = 0;
  dito = '';
  fala.classList.remove('on');
}
/** Recado de um clique: fica um tempo na tela, mesmo que o mouse ande. Serve também no toque e no teclado. */
export function avisar(e, nome, frase) {
  const r = e.currentTarget.getBoundingClientRect();
  [x, y] = e.detail ? [e.clientX, e.clientY] : [r.left, r.bottom];
  calar();
  dizer(nome, frase);
  preso = setTimeout(calar, 2600);
}
/** 'link', 'pega' ou vazio */
export const estado = (e = '') => (el.dataset.estado = e);

/** `fora(evento)` roda quando não há data-dica embaixo do mouse; devolve true se já falou algo. */
export function ligarCursor(fora) {
  document.body.append(fala);
  if (!comMouse) return;
  document.documentElement.classList.add('com-cursor');
  document.body.append(el);
  const ler = (alvo, e) => {
    if (preso) return estado(alvo?.closest?.('a, button') ? 'link' : '');
    const d = alvo?.closest?.('[data-dica]');
    if (d) {
      dizer(...d.dataset.dica.split('|'));
      estado(alvo.closest('[data-pega]') ? 'pega' : alvo.closest('a, button') ? 'link' : '');
    } else if (!fora(e, alvo)) {
      calar();
      estado(alvo?.closest?.('a, button') ? 'link' : '');
    }
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    el.classList.add('on');
    posicionar();
    ler(e.target, e);
  }, { passive: true });
  // a página anda embaixo do mouse parado
  let r = 0;
  addEventListener('scroll', () => {
    cancelAnimationFrame(r);
    r = requestAnimationFrame(() => ler(document.elementFromPoint(x, y), { clientX: x, clientY: y }));
  }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('aperta'));
  addEventListener('pointerup', () => el.classList.remove('aperta'));
  document.documentElement.addEventListener('pointerleave', () => {
    el.classList.remove('on');
    if (!preso) calar();
  });
}
