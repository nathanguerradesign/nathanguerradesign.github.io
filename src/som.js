// Música em looping (arquivo) e efeitos curtos do disco (sintetizados, sem arquivo).
const MUSICA = 'som/musica.mp3';
const VOLUME = 0.5;
const EMENDA = 2.5; // segundos: abaixa no fim e volta no começo, para o looping não dar tranco

export function createSound() {
  let ctx = null, saida, efeitos, volume, ruido, musica = null, tocando = false, espera = 0;

  function ligar() {
    if (ctx) return ctx.resume();
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    saida = ctx.createDynamicsCompressor();
    saida.threshold.value = -14;
    saida.ratio.value = 3;
    saida.connect(ctx.destination);
    efeitos = ctx.createGain();
    efeitos.gain.value = 0.55;
    efeitos.connect(saida);
    volume = ctx.createGain();
    volume.gain.value = 0;
    volume.connect(saida);
    const n = ctx.sampleRate * 2;
    ruido = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
    return ctx.resume();
  }

  // ---------- efeitos ----------
  function envelope(g, t, a, pico, cai) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pico, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + cai);
  }
  function nota(freq, t, dur, { pico = 0.2, a = 0.005, ate = null } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    envelope(g, t, a, pico, dur);
    o.connect(g).connect(efeitos);
    o.start(t);
    o.stop(t + a + dur + 0.05);
  }
  function chiado(t, dur, { f = 2000, q = 1, pico = 0.2, a = 0.004, ate = null } = {}) {
    const s = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido;
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(f, t);
    if (ate) filtro.frequency.exponentialRampToValueAtTime(ate, t + dur);
    filtro.Q.value = q;
    envelope(g, t, a, pico, dur);
    s.connect(filtro).connect(g).connect(efeitos);
    s.start(t, Math.random() * 1.5);
    s.stop(t + a + dur + 0.05);
  }
  const SFX = {
    knob(t) { for (let k = 0; k < 4; k++) chiado(t + k * 0.045, 0.012, { f: 4200, q: 6, pico: 0.25 }); },
    flip(t) { chiado(t, 0.18, { f: 1800, ate: 4200, q: 0.8, pico: 0.12, a: 0.03 }); },
    pop(t) { nota(660, t, 0.08, { pico: 0.08, ate: 990 }); chiado(t, 0.02, { f: 3000, pico: 0.06 }); },
  };

  // chiado que acompanha a velocidade do disco
  let agulha = null;
  function scratch(v) {
    if (!ctx) return;
    if (!agulha) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruido;
      s.loop = true;
      f.type = 'bandpass';
      f.Q.value = 2.2;
      g.gain.value = 0;
      s.connect(f).connect(g).connect(efeitos);
      s.start();
      agulha = { f, g };
    }
    const a = Math.min(1, Math.abs(v) / 9);
    agulha.f.frequency.setTargetAtTime(380 + a * 2600, ctx.currentTime, 0.02);
    agulha.g.gain.setTargetAtTime(a < 0.03 ? 0 : a * 0.22, ctx.currentTime, 0.03);
  }

  // ---------- música ----------
  const ir = (v, tempo) => {
    volume.gain.cancelScheduledValues(ctx.currentTime);
    volume.gain.setTargetAtTime(v, ctx.currentTime, tempo);
  };
  function play() {
    ligar();
    tocando = true;
    clearTimeout(espera);
    if (!musica) {
      musica = new Audio(MUSICA); // só baixa quando alguém liga o som
      musica.loop = true;
      ctx.createMediaElementSource(musica).connect(volume);
      let baixo = false;
      musica.addEventListener('timeupdate', () => {
        const fim = musica.duration - musica.currentTime < EMENDA;
        if (!tocando || fim === baixo) return;
        baixo = fim;
        ir(fim ? 0.0001 : VOLUME, 0.7);
      });
    }
    musica.play().catch((e) => console.warn('música:', e.message));
    ir(VOLUME, 0.6);
  }
  function pause() {
    if (!ctx) return;
    tocando = false;
    ir(0, 0.18);
    espera = setTimeout(() => !tocando && musica?.pause(), 900);
  }

  // outra aba na frente: a música espera
  document.addEventListener('visibilitychange', () => {
    if (!tocando || !musica) return;
    if (document.hidden) musica.pause();
    else musica.play().catch(() => {});
  });

  return {
    play, pause, scratch,
    sfx(nome) {
      if (!SFX[nome]) return;
      ligar();
      SFX[nome](ctx.currentTime + 0.01);
    },
    get info() { return { tocando, tempo: musica?.currentTime ?? 0, volume: volume?.gain.value ?? 0 }; },
  };
}
