// Todo o conteúdo do site fica aqui, sempre em par: i('português', 'english').
// Para acrescentar um projeto, copie um bloco: ele aparece sozinho no disco, na lista e no "próximo projeto".
//
// totens: recortes que ficam em pé no disco (o primeiro é o principal). modelo: usa um 3D no lugar.
// blocos:
//   linha    mídias lado a lado na proporção original, sem corte
//   grade    peças iguais, em quadrados            texto    título e frase
//   treme    desenhos de 3 quadros animados        trilho   carrossel com setas
//   esteira  ícones passando                       quadros  imagem, título e explicação
//   roda     ícones em uma roda 3D                 abertura, logo3d, documentario, frentes, adesivos, marketing: só do Ínsula
//   palcoMix, caixa, revista, antes, poses, cores: feitos para a Mixtape
import { i } from './idioma.js';

const pasta = (p) => (f) => `p/${p}/${f}`;
const arena = pasta('arena'), insula = pasta('insula'), gushi = pasta('gushi'), verus = pasta('verus'), lulu = pasta('lulu'), mixtape = pasta('mixtape');
const icone = (f) => lulu(`icones/${f}.webp`);

const SABORES = [
  ['tradicional', i('tradicional', 'classic chocolate')], ['beijinho', i('beijinho', 'coconut')], ['oreo', i('oreo', 'oreo')],
  ['ferrero', i('ferrero rocher', 'ferrero rocher')], ['nesquik-bicho-de-pe', i('bicho-de-pé', 'strawberry')], ['maracuja', i('maracujá', 'passion fruit')],
  ['cafe', i('café', 'coffee')], ['casadinho', i('casadinho', 'half and half')], ['leite-ninho-com-nutella', i('leite Ninho com Nutella', 'milk powder and Nutella')], ['surpresa-de-uva', i('surpresa de uva', 'grape surprise')],
];
const COZINHA = [
  ['brigadeiro', i('brigadeiro', 'brigadeiro')], ['fouet', i('fouet', 'whisk')], ['batedeira', i('batedeira', 'mixer')], ['leite', i('leite', 'milk')],
  ['colher', i('colher', 'spoon')], ['tigela', i('tigela', 'bowl')], ['acucar', i('açúcar', 'sugar')], ['manteiga', i('manteiga', 'butter')],
  ['espatula', i('espátula', 'spatula')], ['jarra', i('jarra medidora', 'measuring jug')], ['colheres-medidoras', i('colheres medidoras', 'measuring spoons')], ['caju', i('caju', 'cashew')],
];
const PAGAMENTO = [
  ['celular-pix', i('pix', 'pix')], ['cartao', i('cartão', 'card')], ['maquininha', i('maquininha', 'card machine')], ['caixa-registradora', i('caixa', 'cash register')],
];
const VERUS_ICONES = [
  ['tesoura', i('tesoura', 'scissors')], ['sol', i('sol', 'sun')], ['pente', i('pente', 'comb')], ['olho', i('olho', 'eye')], ['navalha', i('navalha', 'razor')], ['esmalte', i('esmalte', 'nail polish')],
  ['secador', i('secador', 'hair dryer')], ['folha', i('folha', 'leaf')], ['bigode', i('bigode', 'moustache')], ['rimel', i('rímel', 'mascara')], ['maquina', i('máquina', 'clipper')], ['espelho', i('espelho', 'mirror')],
  ['pincel-de-barba', i('pincel de barba', 'shaving brush')], ['sobrancelha', i('sobrancelha', 'eyebrow')], ['tigela-de-tinta', i('tigela de tinta', 'dye bowl')], ['alicate', i('alicate', 'cuticle nipper')], ['poltrona', i('poltrona', 'chair')], ['linha', i('linha', 'thread')],
  ['oleo-de-barba', i('óleo de barba', 'beard oil')], ['pinca', i('pinça', 'tweezers')], ['borrifador', i('borrifador', 'spray bottle')], ['pincel-de-tinta', i('pincel de tinta', 'dye brush')], ['lixa-e-palito', i('lixa e palito', 'nail file and stick')], ['poste-de-barbeiro', i('poste de barbeiro', 'barber pole')],
];

export const TRABALHOS = [
  {
    id: 'insula',
    nome: 'Ínsula',
    ano: '2026',
    tipo: i('UX/UI, marketing e marca', 'UX/UI, marketing and brand'),
    linha: i('App de acompanhamento infantil para crianças neurodivergentes.', 'A child development tracking app for neurodivergent children.'),
    cor: '#7050d8', tinta: '#ffffff', rotulo: '#ff9a6b',
    totens: [], modelo: 'insula',
    imagem: insula('simbolo_3d.webp'),
    fiz: [i('Marca e submarcas', 'Brand and sub-brands'), i('App em três frentes', 'App with three sides'), i('Pesquisa com usuários', 'User research'), i('Estratégia de marketing', 'Marketing strategy'), i('Campanha de lançamento', 'Launch campaign'), i('Mini documentário', 'Mini documentary')],
    ferramentas: ['Figma', 'Illustrator', 'Rive', 'Blender', 'Photoshop', 'Premiere'],
    desafio: i('Atraso na fala ou comportamento repetitivo costumam ser lidos como “fase”, e cada ambiente anota do seu jeito. Os sinais de neurodivergência se perdem no caminho.', 'Speech delay or repetitive behaviour is often read as “just a phase”, and each place keeps its own notes. Signs of neurodivergence get lost along the way.'),
    resposta: i('Foi o meu TCC (trabalho de conclusão de curso) no técnico em Design Gráfico. Um app que junta os registros de quem convive com a criança em um histórico único, em três frentes: Família, Escola e Vital.', 'My final project in the Graphic Design technical course. An app that brings together the notes of everyone around the child in a single history, with three sides: Family, School and Vital (health).'),
    blocos: [
      { t: 'abertura', video: insula('entrada.mp4'), fita: insula('laco_3d.webp'), alt: i('abertura do app', 'app opening') },
      { t: 'logo3d', alt: i('símbolo em 3D', '3D symbol'), frase: i('segure e gire', 'grab and spin') },
      // falas: [segundo em que entra, quem fala, texto]
      { t: 'documentario', video: insula('documentario.mp4'), capa: insula('documentario.webp'), fundo: '#d9e4ff', ver: i('Assistir, 53 segundos', 'Watch, 53 seconds'),
        nome: i('Três olhares', 'Three perspectives'), frase: i('Família, escola e saúde observam a mesma criança, mas quase nunca conversam entre si. Gravei e editei este mini documentário com quem vive isso.', 'Family, school and health all watch the same child, but they hardly ever talk to each other. I filmed and edited this mini documentary with people who live it.'),
        quem: { patricia: [i('Patrícia', 'Patrícia'), i('mãe', 'mother')], anna: [i('Anna', 'Anna'), i('pedagoga', 'educator')], andreza: [i('Andreza', 'Andreza'), i('estudante de enfermagem', 'nursing student')] },
        falas: [
          [4.6, 'patricia', i('Então, eu acredito que, se tivesse uma forma mais eficaz de unir a escola com a família,', 'I believe that if there were a more effective way to bring school and family together,')],
          [12.2, 'patricia', i('iria ajudar bastante.', 'it would help a lot.')],
          [14.2, 'anna', i('Deixa de ser um telefone sem fio.', 'It stops being a game of telephone.')],
          [15.9, 'anna', i('Então a gente consegue acompanhar mais de perto como acontece a vida da criança', 'So we can follow the child’s life more closely')],
          [19.3, 'anna', i('fora do âmbito escolar, tudo o que acontece,', 'outside school, everything that happens,')],
          [21.9, 'anna', i('o que ela faz, e a gente consegue trazer isso pra dentro da escola.', 'what they do, and we can bring that into the school.')],
          [25.7, 'andreza', i('Isso ajuda bastante, porque quando ele vem até nós, a gente não tem informação nenhuma.', 'That helps a lot, because when the child comes to us, we have no information at all.')],
          [32.1, 'andreza', i('Então eu vou ter que ter várias consultas para que eu entenda como lidar com ele.', 'So I would need several appointments to understand how to care for them.')],
          [38.1, 'andreza', i('Então, se eu tiver essas informações no aplicativo,', 'So if I have that information in the app,')],
          [41.8, 'andreza', i('eu vou já estar com 80% do caminho andado, porque eu já vou saber lidar com ele.', 'I will already be 80% of the way there, because I will know how to care for them.')],
          [47.8, '', i('Cada infância. Um universo.', 'Every childhood. A universe.')],
        ] },
      { t: 'frentes', fitas: insula('fitas-perfis.webp'), itens: [
        { nome: i('Família', 'Family'), frase: i('conta como foi o dia em casa', 'tells how the day went at home'), img: insula('familia_inicio.webp'), cor: '#ff8a3d', tinta: '#2a1204' },
        { nome: i('Escola', 'School'), frase: i('anota o que viu em sala', 'notes what happened in class'), img: insula('escola_inicio.webp'), cor: '#25a868', tinta: '#04200f' },
        { nome: i('Vital', 'Vital'), frase: i('a saúde lê tudo junto', 'health reads it all together'), img: insula('vital_inicio.webp'), cor: '#4a3fd0', tinta: '#ffffff' },
      ] },
      { t: 'adesivos', titulo: i('Adesivos', 'Stickers'), fundo: '#ffb48c', m: ['adesivo_2_simbolo.webp', 'adesivo_1_lux.webp', 'adesivo_4_selo.webp', 'adesivo_3_icone.webp'].map(insula), frase: i('arraste, ou clique no fundo para colar mais um', 'drag them, or click the background to stick another') },
      { t: 'marketing' },
      { t: 'linha', fundo: '#141024', celular: true, m: [insula('registro_familia.mp4'), insula('registro_escola.mp4'), insula('acompanha_saude.mp4')], alt: [i('registro da família', 'family log'), i('registro da escola', 'school log'), i('acompanhamento da saúde', 'health follow-up')] },
    ],
  },
  {
    id: 'lulu',
    nome: 'LuLu',
    ano: '2026',
    tipo: i('Branding, mascote, cardápio e media kit', 'Branding, mascot, menu and media kit'),
    linha: i('Brigadeiros artesanais com raízes coreanas.', 'Handmade brigadeiros with Korean roots.'),
    cor: '#ff87bf', tinta: '#24100a', rotulo: '#f4f3e8',
    totens: [lulu('cena_mexendo-massa.webp'), lulu('symbol_brigadeiro.webp'), lulu('reacao_paz.webp')],
    fiz: [i('Marca', 'Brand'), i('Mascote', 'Mascot'), i('Ícones e stickers', 'Icons and stickers'), i('Cardápio', 'Menu'), i('Stories animados', 'Animated stories')],
    ferramentas: ['Illustrator', 'Photoshop', 'Adobe Fresco'],
    desafio: i('Uma marca de brigadeiros artesanais precisava de uma cara própria, que funcionasse na caixa, no cardápio e no story.', 'A handmade brigadeiro brand needed a face of its own, one that worked on the box, on the menu and in stories.'),
    resposta: i('A LuLu foi criada para se posicionar de uma forma diferente do convencional. Ela troca de estilo a cada sabor de brigadeiro, com traços únicos e dinâmicos em cada ilustração.', 'LuLu was created to stand apart from the conventional. She changes her style with each brigadeiro flavour, with unique, lively strokes in every illustration.'),
    blocos: [
      { t: 'esteira', faixas: [
        { fundo: '#ffc4de', itens: [...SABORES.flatMap(([f, n], k) => [[icone(`coelha-${f}`), n, 1.3], ...(COZINHA[k] ? [[icone(COZINHA[k][0]), COZINHA[k][1]]] : [])]), ...PAGAMENTO.map(([f, n]) => [icone(f), n])] },
        { fundo: '#5e351f', volta: true, itens: [...COZINHA, ...PAGAMENTO].map(([f, n]) => [icone(`${f}_branco`), n]) },
        { fundo: '#f4f3e8', itens: [...PAGAMENTO, ...COZINHA].flatMap(([f, n], k) => [[icone(`${f}_${k % 2 ? 'rosa' : 'chocolate'}`), n]]) },
      ] },
      { t: 'texto', titulo: i('Dez sabores', 'Ten flavours'), texto: i('Cada roupa para cada sabor único e artesanal.', 'One outfit for each unique, handmade flavour.') },
      { t: 'grade', colunas: 5, fundo: '#ffc4de', m: SABORES.map(([f]) => lulu(`sabor_${f}.webp`)), alt: SABORES.map(([, n]) => n) },
      { t: 'linha', inteiro: true, m: [lulu('cardapio-versao-1-1-sabores.webp'), lulu('cardapio-versao-1-2-valores.webp')], alt: [i('cardápio, sabores', 'menu, flavours'), i('cardápio, valores', 'menu, prices')] },
      { t: 'linha', inteiro: true, m: [lulu('cardapio-versao-2-1-sabores.webp'), lulu('cardapio-versao-2-2-valores.webp')], alt: [i('cardápio, sabores', 'menu, flavours'), i('cardápio, valores', 'menu, prices')] },
      { t: 'texto', titulo: i('Traço que treme', 'A line that trembles'), texto: i('Em cada reação o traço treme de propósito, para demonstrar espontaneidade. É esse estilo que dá vida aos GIFs e aos stories.', 'In every reaction the line trembles on purpose, to show spontaneity. That style is what brings the GIFs and stories to life.') },
      { t: 'treme', fundo: '#5e351f', itens: [['neutra', i('neutra', 'neutral')], ['paz', i('paz e amor', 'peace and love')], ['confusa', i('confusa', 'confused')], ['chorando', i('chorando', 'crying')], ['brava', i('brava', 'angry')]].map(([f, n]) => [lulu(`treme_${f}.webp`), n]) },
      { t: 'trilho', formato: 'story', titulo: i('Cardápio em movimento', 'The menu in motion'), itens: [
        ['1-cardapio', i('capa do cardápio', 'menu cover')], ['2-sabores-1', i('sabores', 'flavours')], ['3-sabores-2', i('mais sabores', 'more flavours')], ['4-sabores-3', i('ainda mais sabores', 'even more flavours')],
        ['5-valores', i('valores', 'prices')], ['6-encomendas', i('encomendas', 'orders')], ['7-pagamento-1', i('formas de pagamento', 'payment methods')], ['8-pagamento-2', i('pagamento, parte 2', 'payment, part 2')],
      ].map(([f, n]) => ({ src: lulu(`story-${f}.mp4`), poster: lulu(`story-${f}.webp`), nome: n })) },
      { t: 'linha', m: [lulu('cozinha_creme.webp'), lulu('cozinha_rosa-1cor.webp')], alt: [i('estampa da cozinha', 'kitchen pattern'), i('a mesma, em uma cor', 'the same, in one colour')] },
    ],
  },
  {
    id: 'mixtape',
    nome: 'Mixtape',
    ano: i('2024 e 2025', '2024 and 2025'),
    tipo: i('Revista, mascote e rebranding', 'Magazine, mascot and rebranding'),
    linha: i('Uma revista de música com a energia de uma mixtape.', 'A music magazine with the energy of a mixtape.'),
    cor: '#0f2e3a', tinta: '#e6e4d2', rotulo: '#eb6434',
    totens: [mixtape('mix_logo.webp')],
    imagem: mixtape('mix_paz.webp'),
    fiz: [i('Identidade e rebranding', 'Identity and rebranding'), i('Personagem e variações', 'Character and variations'), i('Ilustração da capa', 'Cover illustration'), i('Textos e diagramação', 'Writing and layout'), i('Pôsteres e mockups', 'Posters and mockups')],
    ferramentas: ['Illustrator', 'Photoshop', 'Adobe Fresco', 'Figma'],
    desafio: i('Dar voz à cena alternativa em uma revista que juntasse rua, grafite, skate e cartoon clássico, sem ficar com cara de site de notícia.', 'To give the alternative scene a voice in a magazine that mixes street, graffiti, skate and classic cartoons, without looking like a news site.'),
    resposta: i('O Mix, um boombox que troca de roupa e de pose para entrar no clima de cada artista. Fiz tudo, do traço do personagem à última página.', 'Mix, a boombox that changes outfit and pose to match each artist. I made all of it, from the character to the last page.'),
    blocos: [
      { t: 'palcoMix', fundo: mixtape('aurora.webp'), nome: mixtape('lettering.webp'), mix: mixtape('mix_paz.webp'), alt: i('Mix, o personagem da Mixtape', 'Mix, the Mixtape character') },
      { t: 'caixa', pasta: 'p/mixtape/', alt: i('a caixa da Mixtape se abre e a revista sai de dentro', 'the Mixtape box opens and the magazine comes out') },
      { t: 'revista', pasta: 'p/mixtape/rev/', paginas: 28, titulo: i('Folheie a revista', 'Flip through the magazine'), frase: i('puxe a ponta da página, ou clique', 'pull the corner of the page, or click') },
      { t: 'texto', titulo: i('Rebranding', 'Rebranding'), texto: i('O Mix nasceu azul e tímido. Voltou mais encorpado e com muito mais expressão.', 'Mix was born blue and shy. It came back bolder and far more expressive.') },
      { t: 'antes', antes: i('antes', 'before'), depois: i('depois', 'after'), itens: [
        { nome: i('símbolo', 'symbol'), a: mixtape('antes_simbolo.webp'), fa: '#d2d2bf', d: mixtape('depois_simbolo.webp'), fd: '#a32d1e', solto: 'a' },
        { nome: i('personagem', 'character'), a: mixtape('antes_mix.webp'), fa: '#f1f0e4', d: mixtape('mix_paz.webp'), fd: '#23789f', solto: 'ad' },
        { nome: i('capa', 'cover'), a: mixtape('antes_capa.webp'), fa: '#143a3f', d: mixtape('rev/01.webp'), fd: '#000000', solto: '' },
      ] },
      { t: 'poses', itens: [
        [mixtape('mix_joia.webp'), i('Mix fazendo joia', 'Mix, thumbs up'), '#23789f'], [mixtape('mix_tedio.webp'), i('Mix entediado', 'Mix, bored'), '#f1f0e4'],
        [mixtape('mix_paz.webp'), i('Mix em paz e amor', 'Mix, peace and love'), '#eb6434'], [mixtape('mix_sentado.webp'), i('Mix sentado', 'Mix, sitting'), '#f4c64e'],
      ] },
      { t: 'cores', itens: [[i('azul flow', 'flow blue'), '#23789f', '#ffffff'], [i('vermelho beat', 'beat red'), '#a32d1e', '#ffffff'], [i('laranja groove', 'groove orange'), '#eb6434', '#1d0b04'], [i('bege vintage', 'vintage beige'), '#d2d2bf', '#0f2e3a']] },
      { t: 'linha', m: ['music', 'seek', 'mind', 'trio'].map((f) => mixtape(`poster_${f}.webp`)), alt: i('pôster', 'poster') },
      { t: 'linha', m: [mixtape('uso_elevador.webp'), mixtape('uso_lambe.webp')], alt: [i('pôsteres no elevador', 'posters in the elevator'), i('lambe', 'wheatpaste poster')] },
      { t: 'linha', m: [mixtape('uso_ecobag.webp'), mixtape('uso_mosquetao.webp')], alt: [i('ecobag', 'tote bag'), i('mosquetão', 'carabiner')] },
      { t: 'linha', m: [mixtape('uso_rua.webp'), mixtape('uso_camiseta.webp')], alt: [i('pôsteres na rua', 'posters on the street'), i('camiseta', 'T-shirt')] },
      { t: 'linha', m: [mixtape('uso_perfil.webp'), mixtape('uso_chaveiros.webp')], alt: [i('perfil no Instagram', 'Instagram profile'), i('chaveiros', 'key rings')] },
    ],
  },
  {
    id: 'arena',
    nome: 'Arena',
    nomeCompleto: 'Arena Fitness',
    ano: i('2024 e 2025', '2024 and 2025'),
    tipo: i('Identidade visual de evento', 'Event visual identity'),
    linha: i('A Virada Esportiva 2025 ocupou cerca de 500 locais pela capital paulista. A Arena Fitness foi um de seus principais destaques.', 'Virada Esportiva 2025 took over about 500 venues across the city of São Paulo. Arena Fitness was one of its main highlights.'),
    cor: '#242424', tinta: '#fff7e7', rotulo: '#b4e52b',
    totens: [arena('logo-color.webp'), arena('runner.webp')],
    fiz: [i('KV do evento', 'Event key visual'), i('Peças do evento', 'Event pieces'), i('Posts e stories', 'Posts and stories'), i('Foto e vídeo', 'Photo and video')],
    ferramentas: ['Illustrator', 'Photoshop', 'After Effects'],
    desafio: i('A Virada Esportiva leva esporte gratuito para a cidade de São Paulo. A Arena Fitness reúne corrida de rua, corrida de obstáculos e treinos abertos.', 'Virada Esportiva brings free sports to the city of São Paulo. Arena Fitness gathers a street race, an obstacle race and open workouts.'),
    resposta: i('Identidade visual urbana, única e com uma cor de grande destaque: o verde-limão, que remete à energia e à legibilidade durante o evento. Ele marca o quilômetro, a retirada de kits e a área médica, para quem está correndo achar sem procurar.', 'An urban, one-of-a-kind identity with one standout colour: lime green, for energy and legibility during the event. It marks each kilometre, the kit pick-up and the medical area, so runners find them without searching.'),
    blocos: [
      { t: 'linha', m: [arena('largada-pb.webp')], alt: i('largada', 'the start') },
      { t: 'linha', m: [arena('kv-final.webp')], alt: i('KV', 'key visual') },
      { t: 'linha', m: ['rua-portico.webp', 'negativo.webp', 'rua-acesso.webp'].map(arena), alt: [i('pórtico', 'gantry'), i('em alto contraste', 'high contrast'), i('acesso', 'entrance')] },
      { t: 'linha', m: [1, 2, 3, 4, 5, 6, 7].map((k) => arena(`km-${k}.webp`)), alt: [1, 2, 3, 4, 5, 6, 7].map((k) => `km ${k}`) },
      { t: 'linha', m: [arena('drone.mp4')], poster: arena('drone-poster.webp'), alt: i('o percurso', 'the course') },
      { t: 'linha', m: [1, 2, 3].map((k) => arena(`post-${k}.webp`)), alt: i('post', 'post') },
      { t: 'linha', m: [4, 5, 6].map((k) => arena(`post-${k}.webp`)), alt: i('post', 'post') },
      { t: 'texto', titulo: i('Foto e vídeo', 'Photo and video'), texto: i('Também fotografei e filmei o evento, da largada ao último obstáculo.', 'I also shot photos and video of the event, from the start to the last obstacle.') },
      { t: 'linha', m: ['campo-1.webp', 'campo-7.webp', 'campo-8.webp'].map(arena), alt: i('corrida de obstáculos', 'obstacle race') },
      { t: 'linha', m: ['campo-6.webp', 'campo-9.webp'].map(arena), alt: i('no evento', 'at the event') },
    ],
  },
  {
    id: 'gushi',
    nome: 'Gushi',
    ano: '2026',
    tipo: i('Rebranding, ilustração e site', 'Rebranding, illustration and website'),
    linha: i('Energia solar com cara de Brasil.', 'Solar energy with a Brazilian face.'),
    cor: '#0052cc', tinta: '#ffffff', rotulo: '#e5ac3f',
    totens: [gushi('icone.svg'), gushi('gushi-lettering-cor.svg')],
    imagem: gushi('icone-claro.svg'), // nos cartões, sobre o azul
    fiz: [i('Logo modular', 'Modular logo'), i('Ilustrações', 'Illustrations'), i('Apresentação da marca', 'Brand presentation'), i('Site', 'Website')],
    ferramentas: ['Illustrator', i('Ilustração', 'Illustration'), i('Claude como apoio', 'Claude as support')],
    desafio: i('A Gushi faz energia solar, equipamentos didáticos, robótica nas escolas e automação. O visual precisava juntar tudo isso sem parecer mais uma empresa de placa solar.', 'Gushi does solar energy, teaching equipment, school robotics and automation. The look had to hold it all together without feeling like one more solar panel company.'),
    resposta: i('Um símbolo feito de módulos, como um painel: os cortes entre eles desenham um G. Em volta, cenas brasileiras de formas chapadas e grão, com o azul só nos painéis.', 'A symbol made of modules, like a panel: the cuts between them draw a G. Around it, Brazilian scenes in flat shapes and grain, with blue only on the panels.'),
    blocos: [
      { t: 'linha', m: [gushi('hero-dia.webp')], alt: i('usina ao amanhecer', 'solar farm at dawn') },
      { t: 'grade', colunas: 2, formato: 'largo', m: [gushi('gushi-logo-cor.svg'), gushi('gushi-construcao.svg')], fundos: ['#ffffff', '#e9eef3'], alt: [i('logo principal', 'main logo'), i('construção', 'construction')] },
      { t: 'texto', titulo: i('Uma cor basta', 'One colour is enough'), texto: i('A logo funciona em preto, em branco e em uma cor só, do carimbo ao painel.', 'The logo works in black, in white and in a single colour, from stamp to panel.') },
      { t: 'grade', colunas: 3, formato: 'largo', m: [gushi('gushi-logo-preto.svg'), gushi('gushi-logo-branco.svg'), gushi('gushi-logo-branco.svg')], fundos: ['#ffffff', '#111111', '#e5ac3f'], alt: [i('monocromática preta', 'black, one colour'), i('monocromática branca', 'white, one colour'), i('branca sobre cor', 'white over colour')] },
      { t: 'grade', colunas: 3, formato: 'largo', m: [gushi('gushi-lettering-preto.svg'), gushi('gushi-lettering-branco.svg'), gushi('gushi-lettering-branco.svg')], fundos: ['#e9eef3', '#0b2a5c', '#c4532a'], alt: i('lettering monocromático', 'one-colour lettering') },
      { t: 'linha', m: [gushi('usina.webp')], alt: i('usina ao pôr do sol', 'solar farm at sunset') },
      { t: 'linha', m: [gushi('hero-noite.webp')], alt: i('a mesma cena, à noite', 'the same scene, at night') },
      { t: 'linha', m: [gushi('natureza.webp')], alt: i('rio e araras', 'river and macaws') },
    ],
  },
  {
    id: 'verus',
    nome: 'Verus',
    nomeCompleto: 'Verus Studio',
    ano: '2026',
    tipo: i('Rebranding de um estúdio de beleza', 'Rebranding for a beauty studio'),
    linha: i('Um rebranding único e natural.', 'A unique, natural rebranding.'),
    dentro: i('Um rebranding único e natural para um estúdio de beleza.', 'A unique, natural rebranding for a beauty studio.'),
    cor: '#7a3a1f', tinta: '#efdcb4', rotulo: '#df8a49',
    totens: [verus('sticker-logo-simbolo.webp'), verus('sticker-tesoura.webp'), verus('sticker-sol.webp')],
    fiz: [i('Logo e variações', 'Logo and variations'), i('24 ícones', '24 icons'), i('Stickers', 'Stickers'), i('Aplicações', 'Applications'), i('Manual da marca', 'Brand guidelines')],
    ferramentas: ['Illustrator', 'Photoshop', i('Cenas de aplicação simuladas', 'Simulated application scenes')],
    desafio: i('Um estúdio que é salão e barbearia ao mesmo tempo, e que queria plantas na marca sem virar floricultura.', 'A studio that is a salon and a barbershop at once, and wanted plants in the brand without looking like a flower shop.'),
    resposta: i('Quatro quadros recortados à mão contam o que se faz no espaço. Uma identidade única e naturalista.', 'Four hand-cut squares tell what happens in the space. A unique, naturalistic identity.'),
    blocos: [
      { t: 'linha', m: [verus('verus-avental.webp'), verus('verus-capa.webp')], alt: [i('avental', 'apron'), i('capa de corte', 'cutting cape')] },
      { t: 'texto', titulo: i('A logo, quadro a quadro', 'The logo, square by square'), texto: i('Cada quadro é uma parte do que se faz no estúdio.', 'Each square is one part of what the studio does.') },
      { t: 'quadros', itens: [
        [verus('quadro-cabelo.svg'), i('O sol', 'The sun'), i('Cabelo e tratamentos. As ondas são os fios.', 'Hair and treatments. The waves are the strands.')],
        [verus('quadro-tesoura-e-navalha.svg'), i('Tesoura e navalha', 'Scissors and razor'), i('Corte e barba, cruzados como uma planta.', 'Cut and beard, crossed like a plant.')],
        [verus('quadro-mao.svg'), i('A mão', 'The hand'), i('Cuidado, sensibilidade e tratamento de unhas.', 'Care, sensitivity and nail treatment.')],
        [verus('quadro-olho-e-sobrancelha.svg'), i('O olho', 'The eye'), i('Cílios e sobrancelha, feita de folhas.', 'Lashes, and a brow made of leaves.')],
      ] },
      { t: 'grade', colunas: 3, formato: 'largo', m: ['principal', 'horizontal', 'nome', 'principal-fundo-claro', 'horizontal-fundo-claro', 'preto'].map((f) => verus(`verus-folha-${f}.svg`)), fundos: ['#7a3a1f', '#7a3a1f', '#7a3a1f', '#efdcb4', '#efdcb4', '#ffffff'], borda: true,
        alt: [i('versão principal', 'main version'), i('horizontal', 'horizontal'), i('só o nome', 'name only'), i('principal, fundo claro', 'main, light background'), i('horizontal, fundo claro', 'horizontal, light background'), i('uma cor', 'one colour')] },
      { t: 'roda', titulo: i('Uma caixa de ferramentas', 'A toolbox'), itens: VERUS_ICONES.map(([f, n]) => [f, n]) },
      { t: 'linha', m: [verus('verus-camiseta.webp')], alt: i('camiseta', 'T-shirt') },
      { t: 'linha', m: [verus('verus-interior-barbearia.webp'), verus('verus-interior-salao.webp')], alt: [i('barbearia', 'barbershop'), i('salão', 'salon')] },
    ],
  },
];

// ferramentas de marketing do TCC do Ínsula, resumidas
export const MARKETING = {
  golden: {
    nome: 'Golden Circle',
    frase: i('Começamos <em>pelo porquê.</em>', 'We start <em>with why.</em>'),
    itens: [
      [i('por quê', 'why'), i('acolhimento e inclusão real', 'real care and inclusion')],
      [i('como', 'how'), i('escola, família e saúde em rede', 'school, family and health as a network')],
      [i('o quê', 'what'), i('app de mapeamento comportamental', 'a behaviour mapping app')],
    ],
  },
  swot: {
    nome: i('Análise SWOT', 'SWOT analysis'),
    frase: i('Onde somos fortes, <em>onde cuidar.</em>', 'Where we are strong, <em>where to care.</em>'),
    itens: [
      [i('forças', 'strengths'), i('junta escola, família e saúde', 'joins school, family and health')],
      [i('fraquezas', 'weaknesses'), i('depende da qualidade dos registros', 'depends on the quality of the logs')],
      [i('oportunidades', 'opportunities'), i('EdTech em expansão', 'EdTech is growing')],
      [i('ameaças', 'threats'), i('LGPD e vazamento de dados', 'privacy law and data leaks')],
    ],
  },
  funil: {
    nome: i('Funil de recorte', 'Scope funnel'),
    frase: i('Do amplo <em>ao preciso.</em>', 'From broad <em>to precise.</em>'),
    img: insula('funil_de_recorte_3d.webp'),
    itens: [i('educação', 'education'), i('educação infantil', 'early education'), i('comportamento', 'behaviour'), i('neurodivergências', 'neurodivergence'), i('mapeamento comportamental', 'behaviour mapping')],
  },
  mais: [i('75 respostas de questionário', '75 survey responses'), i('3 mapas de empatia', '3 empathy maps'), i('4 personas', '4 personas'), 'Business Model Canvas', i('4Ps', '4Ps')],
};

// Lado B. nivel: 1 iniciante, 2 intermediário, 3 avançado. em: projetos onde aparece.
export const NIVEIS = [null, i('Iniciante', 'Beginner'), i('Intermediário', 'Intermediate'), i('Avançado', 'Advanced')];
export const FERRAMENTAS = [
  { id: 'illustrator', nome: 'Illustrator', sigla: 'Ai', nivel: 3, para: i('marca, ícones e lettering', 'branding, icons and lettering'), em: ['verus', 'mixtape', 'gushi', 'lulu'], cor: '#ff9a00', tinta: '#330000', peca: ['#330000', '#ff9a00'] },
  { id: 'photoshop', nome: 'Photoshop', sigla: 'Ps', nivel: 3, para: i('imagem, textura e montagem', 'image, texture and compositing'), em: ['mixtape', 'arena', 'lulu'], cor: '#31a8ff', tinta: '#001e36', peca: ['#001e36', '#31a8ff'] },
  { id: 'figma', nome: 'Figma', sigla: 'figma', nivel: 3, para: i('interface, protótipo e handoff', 'interface, prototype and handoff'), em: ['insula', 'mixtape'], cor: '#a259ff', tinta: '#12041f', peca: ['#1e1e1e', '#ffffff'] },
  { id: 'fresco', nome: 'Adobe Fresco', sigla: 'Fr', nivel: 3, para: i('ilustração à mão livre', 'freehand illustration'), em: ['lulu', 'mixtape'], cor: '#7fd1c1', tinta: '#06231f', peca: ['#06231f', '#7fd1c1'] },
  { id: 'claude', nome: 'Claude Code', completo: i('Claude Code, Codex e similares', 'Claude Code, Codex and similar'), sigla: 'claude', nivel: 3, para: i('site, protótipo e automação', 'websites, prototypes and automation'), em: ['gushi'], cor: '#d97757', tinta: '#1f0d06', peca: ['#f0eee6', '#d97757'] },
  { id: 'premiere', nome: 'Premiere', sigla: 'Pr', nivel: 2, para: i('corte e montagem', 'cutting and editing'), em: ['insula'], cor: '#e18bff', tinta: '#2a0634', peca: ['#2a0634', '#ea77ff'] },
  { id: 'lightroom', nome: 'Lightroom', sigla: 'Lr', nivel: 2, para: i('cor e revelação de foto', 'colour and photo developing'), em: [], cor: '#b7ddf2', tinta: '#001e36', peca: ['#001e36', '#add5ec'] },
  { id: 'aftereffects', nome: 'After Effects', sigla: 'Ae', nivel: 1, para: i('motion simples', 'simple motion'), em: ['arena'], cor: '#9999ff', tinta: '#00005b', peca: ['#00005b', '#9999ff'] },
  { id: 'blender', nome: 'Blender', sigla: 'blender', nivel: 1, para: i('logo e fita em 3D', '3D logo and ribbon'), em: ['insula'], cor: '#f5792a', tinta: '#1d0b02', peca: ['#ffffff', '#e87d0d'] },
].map((f) => ({ ...f, rotulo: f.cor }));

export const POSTERES = [
  { nome: 'Orixá', img: 'discos/orixa.jpg' },
  { nome: 'Mixtape', img: 'discos/mixtape.jpg' },
  { nome: 'Tasha e Tracie', img: 'discos/tasha-tracie.jpg' },
];

// a coleção da página sobre
const d = (id, nome, artista) => ({ id, nome, artista, capa: `discos/${id}.jpg` });
export const DISCOS = [
  d('caju', 'Caju', 'Liniker'),
  d('motomami', 'Motomami', 'Rosalía'),
  d('clube', 'Clube da Esquina', i('Milton Nascimento e Lô Borges', 'Milton Nascimento and Lô Borges')),
  d('brat', 'brat', 'Charli xcx'),
  d('blonde', 'Blonde', 'Frank Ocean'),
  d('castelos', 'Castelos & Ruínas', 'BK'),
  d('taurus', 'Taurus', 'Duquesa'),
  d('plasticbeach', 'Plastic Beach', 'Gorillaz'),
  d('elistom', 'Elis & Tom', i('Elis Regina e Tom Jobim', 'Elis Regina and Tom Jobim')),
  d('currents', 'Currents', 'Tame Impala'),
];

export const SOBRE = {
  frase: i('Sou o Nathan. Crio marcas que saem do óbvio.', 'I’m Nathan. I make brands that leave the obvious behind.'),
  texto: [
    i('Olá! Meu nome é Nathan Guerra, sou <b>UX/UI designer e designer gráfico</b>. Vou da ideia aos bastidores e à entrega: marca, branding, análise de marca, ilustração, foto, vídeo e motion são comigo.', 'Hi! My name is Nathan Guerra, I’m a <b>UX/UI and graphic designer</b>. I take a project from idea to backstage to delivery: brand, branding, brand analysis, illustration, photo, video and motion.'),
    i('Criei a identidade das mídias físicas e digitais de 2025 da <a href="#/trabalhos/arena">Arena Fitness</a> na Virada Esportiva de São Paulo e, no meu TCC (trabalho de conclusão de curso) do técnico em Design Gráfico, a marca, o app e o lançamento do <a href="#/trabalhos/insula">Ínsula</a>.', 'I created the 2025 identity for print and digital media of <a href="#/trabalhos/arena">Arena Fitness</a> at Virada Esportiva in São Paulo and, as my final project in the Graphic Design technical course, the brand, the app and the launch of <a href="#/trabalhos/insula">Ínsula</a>.'),
    i('Quase tudo que faço começa com uma boa música tocando!', 'Almost everything I make starts with good music playing!'),
  ],
  // só palavras-chave
  soft: [
    i('Comunicação e storytelling', 'Communication and storytelling'),
    i('Resolução de problemas', 'Problem solving'),
    i('Empatia e escuta ativa', 'Empathy and active listening'),
    i('Colaboração multidisciplinar', 'Cross-functional collaboration'),
    i('Análise e síntese', 'Analysis and synthesis'),
    i('Flexibilidade para feedbacks', 'Openness to feedback'),
  ],
};

export const PROCESSO = [
  [i('Pesquisa', 'Research'), i('No Ínsula, 75 respostas de questionário viraram 4 personas e um problema claro.', 'On Ínsula, 75 survey responses became 4 personas and one clear problem.')],
  [i('Ideia', 'Idea'), i('Dezenas de miniaturas no papel. A boa quase nunca é a primeira.', 'Dozens of thumbnails on paper. The good one is almost never the first.')],
  [i('Protótipo', 'Prototype'), i('Mostro cedo, ouço a crítica sem ego e ajusto rápido.', 'I show it early, take critique without ego and adjust fast.')],
  [i('Entrega', 'Delivery'), i('Arquivo organizado, para a marca e os devs continuarem sem mim.', 'Organised files, so the brand and the devs can carry on without me.')],
];

// Preencha aqui. O que ficar vazio não aparece no site.
export const CONTATO = {
  email: 'nathanmartins.guerra@gmail.com',
  links: [
    { nome: 'Instagram', url: '' },
    { nome: 'Behance', url: '' },
    { nome: 'LinkedIn', url: 'https://www.linkedin.com/in/nathan-guerra-622b3836b' },
  ],
};
