// Baixa e decodifica a imagem fora da linha principal, para a animação não engasgar quando ela chega.
import * as THREE from 'three';

const carregador = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });

export function textura(r, url, pronta) {
  const t = new THREE.Texture();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = r.capabilities.getMaxAnisotropy();
  t.flipY = false; // o bitmap já vem virado
  let solta = false;
  t.addEventListener('dispose', () => (solta = true));
  carregador.load(url, (bitmap) => {
    if (solta) return;
    t.image = bitmap;
    t.needsUpdate = true;
    r.initTexture(t);
    pronta();
  });
  return t;
}
