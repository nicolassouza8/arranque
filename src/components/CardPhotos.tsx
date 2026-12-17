import { useRef, useState } from 'react';
import { CarPhoto } from './CarPhoto';

const MAX = 3;

/**
 * Carrossel de fotos do card da listagem (até 3 fotos).
 * Celular: deslizar com o dedo (rolagem nativa com scroll-snap).
 * PC: setas que aparecem ao passar o mouse. Pontos mostram a foto atual.
 * Os cliques nas setas não abrem o anúncio; clicar na foto abre.
 */
export function CardPhotos({ photos, alt }: { photos: string[]; alt: string }) {
  const shown = photos.slice(0, MAX);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  if (shown.length < 2) return <CarPhoto src={shown[0]} alt={alt} className="card__photo" />;

  const onScroll = () => {
    const el = track.current;
    if (el) setI(Math.round(el.scrollLeft / el.clientWidth));
  };

  const go = (e: React.MouseEvent, d: number) => {
    e.preventDefault();
    e.stopPropagation();
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(shown.length - 1, i + d));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    setI(next);
  };

  return (
    <div className="cphotos">
      <div className="cphotos__track" ref={track} onScroll={onScroll}>
        {shown.map((p, k) => (
          <img key={k} src={p} alt={k === 0 ? alt : `${alt}, foto ${k + 1}`} className="car-photo card__photo" loading="lazy" draggable={false} />
        ))}
      </div>
      {i > 0 && (
        <button type="button" className="cphotos__nav cphotos__nav--prev" onClick={(e) => go(e, -1)} aria-label="Foto anterior">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      )}
      {i < shown.length - 1 && (
        <button type="button" className="cphotos__nav cphotos__nav--next" onClick={(e) => go(e, 1)} aria-label="Próxima foto">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      )}
      <div className="cphotos__dots" aria-hidden="true">
        {shown.map((_, k) => (
          <span key={k} className={k === i ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}
