import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Listing } from '../domain/types';
import { formatKm, formatPrice } from '../lib/format';
import { SpecCheckBadge, TransmissionBadge } from './Badges';
import { CarPhoto } from './CarPhoto';

interface Props {
  listing: Listing;
  onHideModel?: () => void;
  onHideBrand?: () => void;
}

/** Menu "não quero ver" no canto do card. */
function HideMenu({ listing: l, onHideModel, onHideBrand }: Required<Props>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const act = (e: React.MouseEvent, fn: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    fn();
  };

  return (
    <div className="hide-menu" ref={ref}>
      <button
        type="button"
        className="hide-menu__btn"
        aria-label="Ocultar este tipo de carro"
        aria-expanded={open}
        onClick={(e) => act(e, () => setOpen(!open))}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="10" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 17 17 3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <div className="hide-menu__list" role="menu">
          <button type="button" role="menuitem" onClick={(e) => act(e, onHideModel)}>
            Não mostrar <strong>{l.model}</strong>
          </button>
          <button type="button" role="menuitem" onClick={(e) => act(e, onHideBrand)}>
            Não mostrar nada da <strong>{l.brand}</strong>
          </button>
        </div>
      )}
    </div>
  );
}

export function ListingCard({ listing: l, onHideModel, onHideBrand }: Props) {
  return (
    <Link to={`/anuncio/${l.id}`} className="card">
      <div className="card__media">
        <CarPhoto src={l.photos[0]} alt={`${l.brand} ${l.model}`} className="card__photo" />
        {l.photos.length > 1 && <span className="card__photos">{l.photos.length} fotos</span>}
        {onHideModel && onHideBrand && <HideMenu listing={l} onHideModel={onHideModel} onHideBrand={onHideBrand} />}
      </div>
      <div className="card__body">
        <h3 className="card__title">
          {l.brand} <strong>{l.model}</strong>
        </h3>
        <p className="card__version">{l.version}</p>
        <p className="card__price">{formatPrice(l.priceBrl)}</p>
        <p className="card__meta">
          {l.manufactureYear}/{l.modelYear} · {formatKm(l.mileageKm)}
        </p>
        <div className="card__badges">
          <SpecCheckBadge check={l.specCheck} />
          <TransmissionBadge check={l.transmissionCheck} />
        </div>
        <p className="card__city">
          {l.city} - {l.state}
        </p>
      </div>
    </Link>
  );
}
