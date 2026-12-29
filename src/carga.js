// Tela de carregamento: mostra o avanço de verdade e escolhe a qualidade do 3D para este aparelho.
import { t, UI } from './idioma.js';

const el = document.getElementById('carga'), num = document.getElementById('carga-n'), frase = document.getElementById('carga-frase');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let alvo = 0, visto = 0, vivo = Boolean(el), avisar = null;

/** Primeiro palpite, só pelo que o navegador conta. O palco mede de verdade depois. */
export function nivelDoAparelho() {
  const forcado = new URLSearchParams(location.search).get('nivel');
  if (forcado) return forcado;
  const nucleos = navigator.hardwareConcurrency || 4, memoria = navigator.deviceMemory || 4;
  const celular = matchMedia('(pointer: coarse)').matches, economia = navigator.connection?.saveData;
  if (economia || nucleos <= 2 || memoria <= 2) return 'leve';
  if (celular || nucleos <= 4 || memoria <= 4) return 'medio';
  return 'alto';
}

export function avancar(p) {
  alvo = Math.max(alvo, Math.min(1, p));
  if (alvo >= 0.9 && frase) frase.textContent = t(UI.ajustando);
}

(function quadro() {
  if (!vivo) return;
  requestAnimationFrame(quadro);
  visto += (alvo - visto) * 0.12;
  if (alvo === 1 && visto > 0.985) visto = 1;
  el.style.setProperty('--p', visto.toFixed(4));
  num.textContent = Math.round(visto * 100);
  el.setAttribute('aria-valuenow', num.textContent);
  if (visto === 1) avisar?.();
})();

/** Completa o número, abre o furo do disco e devolve quando a página já aparece. */
export function terminar() {
  if (!vivo) return Promise.resolve();
  avancar(1);
  return new Promise((ok) => {
    const abrir = () => {
      if (!vivo) return;
      vivo = false;
      document.documentElement.classList.remove('carregando');
      el.classList.add('sai');
      setTimeout(() => el.remove(), calmo ? 20 : 900);
      setTimeout(ok, calmo ? 0 : 120);
    };
    avisar = () => {
      avisar = null;
      setTimeout(abrir, 180);
    };
    setTimeout(abrir, 2500); // aba em segundo plano não anima: não prende ninguém
  });
}
