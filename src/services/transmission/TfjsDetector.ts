import type { LayersModel } from '@tensorflow/tfjs';
import type { PhotoAnalysis, TransmissionKind } from '../../domain/types';
import type { TransmissionDetector } from './TransmissionDetector';

const INPUT_SIZE = 224;

interface ModelBundle {
  tf: typeof import('@tensorflow/tfjs');
  model: LayersModel;
  /** classe do modelo -> o que ela significa pra gente */
  classes: (TransmissionKind | 'outro')[];
}

function classify(label: string): TransmissionKind | 'outro' {
  const l = label.toLowerCase();
  if (l.includes('manual')) return 'manual';
  if (l.includes('auto')) return 'automatico';
  return 'outro'; // ex.: "sem_cambio" = foto que não mostra o console
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem'));
    img.src = src;
  });
}

/** Recorte quadrado central em 224x224, igual ao pré-processamento do Teachable Machine. */
function toSquareCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = INPUT_SIZE;
  canvas.getContext('2d')!.drawImage(img, sx, sy, side, side, 0, 0, INPUT_SIZE, INPUT_SIZE);
  return canvas;
}

/**
 * Detector que roda um modelo de classificação de imagem no navegador.
 * Espera em `baseUrl` os arquivos exportados do Teachable Machine (Image Project → TensorFlow.js):
 *   model.json, weights.bin, metadata.json  (com classes tipo "manual", "automatico", "sem_cambio")
 * O TensorFlow.js só é baixado se o modelo existir.
 */
export class TfjsDetector implements TransmissionDetector {
  readonly name = 'tfjs';
  private bundle?: Promise<ModelBundle | null>;

  constructor(
    private readonly baseUrl: string,
    private readonly threshold = 0.85,
  ) {}

  private load(): Promise<ModelBundle | null> {
    this.bundle ??= (async () => {
      try {
        const metaRes = await fetch(`${this.baseUrl}metadata.json`);
        const meta = (await metaRes.json()) as { labels?: string[] };
        if (!metaRes.ok || !Array.isArray(meta.labels)) return null;
        const tf = await import('@tensorflow/tfjs');
        const model = await tf.loadLayersModel(`${this.baseUrl}model.json`);
        return { tf, model, classes: meta.labels.map(classify) };
      } catch {
        return null; // sem modelo publicado (ou JSON inválido): detector indisponível
      }
    })();
    return this.bundle;
  }

  async isReady() {
    return (await this.load()) !== null;
  }

  async analyze(photos: string[]): Promise<PhotoAnalysis> {
    const bundle = await this.load();
    if (!bundle) {
      return { verdict: 'inconclusivo', confidence: 0, detector: this.name, note: 'Modelo não encontrado.' };
    }
    const { tf, model, classes } = bundle;

    let best: { kind: TransmissionKind; p: number; i: number } | null = null;
    for (let i = 0; i < photos.length; i++) {
      const canvas = toSquareCanvas(await loadImage(photos[i]));
      const probs = tf.tidy(() => {
        const x = tf.browser.fromPixels(canvas).toFloat().div(127.5).sub(1).expandDims(0);
        return (model.predict(x) as import('@tensorflow/tfjs').Tensor).dataSync();
      });
      probs.forEach((p, c) => {
        const kind = classes[c];
        if (kind !== 'outro' && (!best || p > best.p)) best = { kind, p, i };
      });
    }

    const b = best as { kind: TransmissionKind; p: number; i: number } | null;
    if (!b || b.p < this.threshold) {
      return {
        verdict: 'inconclusivo',
        confidence: b?.p ?? 0,
        photoIndex: b?.i,
        detector: this.name,
        note: 'Nenhuma foto mostra o câmbio com confiança suficiente.',
      };
    }
    return { verdict: b.kind, confidence: b.p, photoIndex: b.i, detector: this.name };
  }
}
