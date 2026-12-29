// Todo texto do site é um par i('português', 'english'). t() devolve o do idioma ligado.
let atual = 'pt';
try {
  atual = localStorage.getItem('idioma') === 'en' ? 'en' : 'pt';
} catch {}

export const i = (pt, en) => ({ pt, en });
export const t = (v) => (v && typeof v === 'object' && 'pt' in v ? v[atual] : v ?? '');
export const idioma = () => atual;
export function trocarIdioma(para) {
  atual = para;
  try {
    localStorage.setItem('idioma', para);
  } catch {}
}
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Atributo lido pelo cursor: nome em negrito e uma descrição embaixo. */
export const dica = (nome, frase = '') => `data-dica="${esc(t(nome))}|${esc(t(frase))}"`;

export const UI = {
  pular: i('Ir para a lista de trabalhos', 'Skip to the list of projects'),
  trabalhos: i('trabalhos', 'work'),
  sobre: i('sobre', 'about'),
  contato: i('contato', 'contact'),
  gire: i('gire o disco', 'spin the record'),
  ladoA: i('Lado A', 'Side A'),
  ladoB: i('Lado B', 'Side B'),
  ladoAx: i('trabalhos', 'work'),
  ladoBx: i('ferramentas', 'tools'),
  somOn: i('som ligado', 'sound on'),
  somOff: i('som desligado', 'sound off'),
  anterior: i('Anterior', 'Previous'),
  proximo: i('Próximo', 'Next'),
  verProjeto: i('Ver projeto', 'See project'),
  verNo: i('Ver em uso:', 'See it in use:'),
  carregando: i('colocando o disco', 'putting the record on'),
  ajustando: i('ajustando ao seu dispositivo', 'tuning to your device'),
  tituloSite: i('Nathan Guerra, designer', 'Nathan Guerra, designer'),
  oQueE: i('O que é', 'What it is'),
  ano: i('Ano', 'Year'),
  fiz: i('O que fiz', 'What I did'),
  ferramentas: i('Ferramentas', 'Tools'),
  problema: i('O problema', 'The problem'),
  resposta: i('A resposta', 'The answer'),
  proximoProjeto: i('Próximo projeto', 'Next project'),
  posteres: i('Pôsteres', 'Posters'),
  comoTrabalho: i('Como eu trabalho', 'How I work'),
  toca: i('O que toca enquanto isso', 'What plays meanwhile'),
  falar: i('Falar comigo', 'Get in touch'),
  contatoFrase: i('Tem um projeto, uma ideia ou só um disco para indicar?', 'Got a project, an idea or just a record to recommend?'),
  copiado: i('e-mail copiado', 'e-mail copied'),
  copiadoX: i('é só colar onde quiser', 'paste it wherever you like'),
  falta: i('Falta preencher e-mail e redes em src/conteudo.js.', 'E-mail and links still need to be filled in at src/conteudo.js.'),
};

// O cursor só fala no que é importante: a música, o disco e os detalhes do personagem.
export const DICAS = {
  som: [i('Life is Strange', 'Life is Strange'), i('música do menu, em looping', 'menu music, on a loop')],
  disco: [i('segure e gire', 'grab and spin'), i('ele para sempre em uma faixa', 'it always lands on a track')],
};

export const CORPO = {
  rosto: [i('esse sou eu', 'that’s me'), i('clique para chegar perto', 'click to get closer')],
  brinco: [i('brinco', 'earring'), i('argola prateada, bem fina', 'thin silver hoop')],
  piercing: [i('piercing', 'piercing'), i('dois no nariz e um no septo', 'two on the nose and a septum ring')],
  colar: [i('corrente', 'necklace'), i('com pingente de cruz', 'with a cross pendant')],
  pulseira: [i('pulseira', 'bracelet'), i('fita vermelha no pulso', 'red string on the wrist')],
  anel: [i('anel', 'ring'), i('prateado, como o resto', 'silver, like the rest')],
  cinto: [i('cinto', 'belt'), i('de ilhós, com a ponta solta', 'eyelets, loose end')],
};
