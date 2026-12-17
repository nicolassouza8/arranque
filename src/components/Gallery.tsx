import { useCallback, useEffect, useRef, useState } from 'react';
import { CarPhoto } from './CarPhoto';

interface Props {
  photos: string[];
  alt: string;
}

/**
 * Galeria do anúncio: foto principal com setas e contador, miniaturas,
 * teclado (← →), arrastar no celular e tela cheia (clique na foto, Esc fecha).
 */
export function Gallery({ photos, alt }: Props) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const touchX = useRef<number | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const n = photos.length;

  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => setI(0), [photos]);

  // mantém a miniatura ativa visível
  useEffect(() => {
    thumbs.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [i]);

  useEffect(() => {
    if (n < 2 && !full) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, n, full]);

  useEffect(() => {
    document.body.style.overflow = full ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [full]);

  if (!n) return <CarPhoto alt={alt} className="gallery__main" />;

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      touchX.current = null;
    },
  };

  const arrows = n > 1 && (
    <>
      <button type="button" className="gallery__nav gallery__nav--prev" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Foto anterior">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" className="gallery__nav gallery__nav--next" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Próxima foto">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </>
  );

  return (
    <div className="gallery">
      <div className="gallery__stage" {...swipe}>
        <button type="button" className="gallery__open" onClick={() => setFull(true)} aria-label="Ver foto em tela cheia">
          <img src={photos[i]} alt={`${alt}, foto ${i + 1} de ${n}`} className="gallery__main car-photo" />
        </button>
        {arrows}
        <span className="gallery__count" aria-live="polite">
          {i + 1} / {n}
        </span>
        <span className="gallery__zoom" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </span>
      </div>

      {n > 1 && (
        <div className="gallery__thumbs" ref={thumbs}>
          {photos.map((p, k) => (
            <button key={k} type="button" className={k === i ? 'active' : ''} onClick={() => setI(k)} aria-label={`Foto ${k + 1}`} aria-current={k === i}>
              <img src={p} alt="" />
            </button>
          ))}
        </div>
      )}

      {full && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Fotos em tela cheia" onClick={() => setFull(false)} {...swipe}>
          <button type="button" className="lightbox__close" onClick={() => setFull(false)} aria-label="Fechar">
            ×
          </button>
          <img src={photos[i]} alt={`${alt}, foto ${i + 1} de ${n}`} onClick={(e) => e.stopPropagation()} />
          {arrows}
          <span className="gallery__count">
            {i + 1} / {n}
          </span>
        </div>
      )}
    </div>
  );
}
