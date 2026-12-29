// Páginas em HTML comum: rolagem normal, texto selecionável, nada depende do 3D.
import { TRABALHOS, POSTERES, DISCOS, PROCESSO, SOBRE, CONTATO } from './conteudo.js';
import { t, i, UI, esc } from './idioma.js';
import { bloco, trilho, url, ligarBlocos } from './blocos.js';
import { avisar } from './cursor.js';

const nomeDe = (p) => p.nomeCompleto || p.nome;

export function paginaProjeto(p) {
  const prox = TRABALHOS[(TRABALHOS.indexOf(p) + 1) % TRABALHOS.length];
  return {
    titulo: nomeDe(p),
    cor: p.cor,
    tinta: p.tinta,
    html: `
      <article class="projeto">
        <header class="p-cabeca">
          <h1>${nomeDe(p)}</h1>
          <p class="p-linha">${t(p.dentro || p.linha)}</p>
        </header>
        ${bloco(p.blocos[0])}
        <section class="p-ficha">
          <dl>
            <div><dt>${t(UI.oQueE)}</dt><dd>${t(p.tipo)}</dd></div>
            <div><dt>${t(UI.ano)}</dt><dd>${t(p.ano)}</dd></div>
            <div><dt>${t(UI.fiz)}</dt><dd>${p.fiz.map(t).join('<br>')}</dd></div>
            <div><dt>${t(UI.ferramentas)}</dt><dd>${p.ferramentas.map(t).join('<br>')}</dd></div>
          </dl>
          <div class="p-texto"><h2>${t(UI.problema)}</h2><p>${t(p.desafio)}</p></div>
          <div class="p-texto"><h2>${t(UI.resposta)}</h2><p>${t(p.resposta)}</p></div>
        </section>
        ${p.blocos.slice(1).map(bloco).join('')}
      </article>
      <a class="proximo" href="#/trabalhos/${prox.id}" data-cor="${prox.cor}" data-tinta="${prox.tinta}">
        <span>${t(UI.proximoProjeto)}</span>
        <strong>${prox.nome}</strong>
        <img src="${url(prox.imagem || prox.totens[0])}" alt="" />
      </a>`,
  };
}

export function paginaTrabalhos() {
  return {
    titulo: t(i('Trabalhos', 'Work')),
    cor: '#f2f2f0',
    tinta: '#141414',
    html: `
      <div class="folha">
        <h1 class="h-pagina">${t(i('Trabalhos', 'Work'))}</h1>
        <div class="cartoes">
          ${TRABALHOS.map(
            (p) => `<a class="cartao" href="#/trabalhos/${p.id}" style="--c:${p.cor};--t:${p.tinta}">
              <span class="cartao-img"><img src="${url(p.imagem || p.totens[0])}" alt="" /></span>
              <b>${nomeDe(p)}</b><span>${t(p.linha)}</span></a>`
          ).join('')}
        </div>
        <h2 class="h-secao">${t(UI.posteres)}</h2>
        <div class="posteres">
          ${POSTERES.map((p) => `<figure><img src="${p.img}" alt="${esc(p.nome)}" loading="lazy" /><figcaption>${p.nome}</figcaption></figure>`).join('')}
        </div>
      </div>`,
  };
}

export function paginaSobre() {
  return {
    titulo: t(i('Sobre', 'About')),
    cor: '#ff8a3d',
    tinta: '#1c0f06',
    html: `
      <div class="folha sobre">
        <div class="sobre-topo">
          <h1 class="h-frase">${t(SOBRE.frase)}</h1>
          <div class="retrato-vao"></div>
          <div class="sobre-texto">
            ${SOBRE.texto.map((p) => `<p>${t(p)}</p>`).join('')}
            <ul class="soft">${SOBRE.soft.map((s) => `<li>${t(s)}</li>`).join('')}</ul>
          </div>
        </div>
        <h2 class="h-secao">${t(UI.comoTrabalho)}</h2>
        <ol class="processo">${PROCESSO.map(([n, x]) => `<li><b>${t(n)}</b><span>${t(x)}</span></li>`).join('')}</ol>
        ${trilho({ formato: 'capas', titulo: UI.toca, itens: DISCOS.map((c) => ({ src: c.capa, nome: c.nome, legenda: c.artista })) })}
        <a class="botao" href="#/contato">${t(UI.falar)}</a>
      </div>`,
  };
}

export function paginaContato() {
  const links = CONTATO.links.filter((l) => l.url);
  const vazio = !CONTATO.email && !links.length;
  return {
    titulo: t(i('Contato', 'Contact')),
    cor: '#ffd23f',
    tinta: '#1b1500',
    html: `
      <div class="folha contato">
        <h1 class="h-frase">${t(UI.contatoFrase)}</h1>
        ${CONTATO.email ? `<a class="contato-email" href="mailto:${CONTATO.email}">${CONTATO.email}</a>` : ''}
        ${links.length ? `<ul class="contato-links">${links.map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">${l.nome}</a></li>`).join('')}</ul>` : ''}
        ${vazio && import.meta.env.DEV ? `<p class="falta">${t(UI.falta)}</p>` : ''}
      </div>`,
  };
}

// o link abre o programa de e-mail; quem não tem um configurado já fica com o endereço copiado
async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const c = document.createElement('textarea');
    c.value = texto;
    c.style.cssText = 'position:fixed;opacity:0';
    document.body.append(c);
    c.select();
    const foi = document.execCommand('copy');
    c.remove();
    return foi;
  }
}

// vídeos só tocam na tela; o próximo projeto puxa a cor dele quando chega
export function ligarPagina(el, pintar) {
  const desligar = ligarBlocos(el);
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.2 });
  el.querySelectorAll('video:not([data-manual])').forEach((v) => io.observe(v));
  el.querySelector('.contato-email')?.addEventListener('click', async (e) => {
    const { currentTarget, detail, clientX, clientY } = e;
    if (await copiar(CONTATO.email)) avisar({ currentTarget, detail, clientX, clientY }, t(UI.copiado), t(UI.copiadoX));
  });
  const px = el.querySelector('.proximo');
  let io2 = null;
  if (px) {
    const raiz = document.documentElement.style;
    const inicial = [raiz.getPropertyValue('--cor'), raiz.getPropertyValue('--tinta')];
    io2 = new IntersectionObserver(([e]) => (e.isIntersecting ? pintar(px.dataset.cor, px.dataset.tinta) : pintar(...inicial)), { rootMargin: '0px 0px -45% 0px' });
    io2.observe(px);
  }
  return () => {
    desligar();
    io.disconnect();
    io2?.disconnect();
  };
}
