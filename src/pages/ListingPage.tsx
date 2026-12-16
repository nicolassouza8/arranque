import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SpecCheckBadge, TransmissionBadge } from '../components/Badges';
import { CarPhoto } from '../components/CarPhoto';
import { formatSpecValue, SPEC_FIELD_LABEL, TRANSMISSION_LABEL } from '../domain/labels';
import type { Listing, TechSpec } from '../domain/types';
import { formatKm, formatPercent, formatPrice } from '../lib/format';
import { listingRepository } from '../services/container';
import { IpvaTag } from '../components/IpvaTag';

const FIELDS = Object.keys(SPEC_FIELD_LABEL) as (keyof TechSpec)[];

export function ListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);
  const [photo, setPhoto] = useState(0);
  const [interest, setInterest] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    // trocar de anúncio zera o estado da página anterior
    setPhoto(0);
    setInterest(false);
    setConfirmDelete(false);
    listingRepository.get(id!).then((l) => setListing(l ?? null));
  }, [id]);

  if (listing === undefined) return <div className="container page">Carregando…</div>;
  if (listing === null)
    return (
      <div className="container page">
        <h1>Anúncio não encontrado</h1>
        <Link to="/">Voltar para a busca</Link>
      </div>
    );

  const l = listing;
  const divergent = new Set(l.specCheck.divergences.map((d) => d.field));
  const tc = l.transmissionCheck;

  return (
    <div className="container page listing">
      <Link to="/" className="back">
        ← Voltar
      </Link>
      <div className="listing__top">
        <div className="gallery">
          <CarPhoto src={l.photos[photo]} alt={`${l.brand} ${l.model}`} className="gallery__main" />
          {l.photos.length > 1 && (
            <div className="gallery__thumbs">
              {l.photos.map((p, i) => (
                <button key={i} className={i === photo ? 'active' : ''} onClick={() => setPhoto(i)} aria-label={`Foto ${i + 1}`}>
                  <img src={p} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="listing__summary">
          <h1>
            {l.brand} <strong>{l.model}</strong>
          </h1>
          <p className="listing__version">{l.version}</p>
          <p className="listing__price">{formatPrice(l.priceBrl)}</p>
          <IpvaTag key={l.id} manufactureYear={l.manufactureYear} state={l.state} />
          <dl className="facts">
            <div><dt>Ano</dt><dd>{l.manufactureYear}/{l.modelYear}</dd></div>
            <div><dt>KM</dt><dd>{formatKm(l.mileageKm)}</dd></div>
            <div><dt>Câmbio</dt><dd>{TRANSMISSION_LABEL[l.declaredSpec.transmission]}</dd></div>
            <div><dt>Cor</dt><dd>{l.color}</dd></div>
            <div><dt>Cidade</dt><dd>{l.city} - {l.state}</dd></div>
          </dl>
          <div className="card__badges">
            <SpecCheckBadge check={l.specCheck} />
            <TransmissionBadge check={tc} />
          </div>
          <button className="btn btn--primary btn--block" onClick={() => setInterest(true)}>
            Tenho interesse
          </button>
          {interest && <p className="muted small">Contato com o vendedor: em breve neste protótipo.</p>}
          {!l.seed && (
            <button
              className="btn btn--ghost btn--block"
              onClick={async () => {
                if (!confirmDelete) return setConfirmDelete(true);
                await listingRepository.remove(l.id);
                navigate('/');
              }}
            >
              {confirmDelete ? 'Clique de novo para excluir' : 'Excluir anúncio'}
            </button>
          )}
        </aside>
      </div>

      {tc.status === 'nao_validavel' && (
        <div className="notice notice--muted" role="note">
          <strong>Aviso:</strong> {tc.disclaimer} O câmbio informado ({TRANSMISSION_LABEL[tc.declared]}) foi declarado pelo
          anunciante.
        </div>
      )}
      {tc.status === 'divergente_imagem' && (
        <div className="notice notice--warn" role="note">
          <strong>Atenção:</strong> o anunciante declarou câmbio {TRANSMISSION_LABEL[tc.declared].toLowerCase()}, mas a análise
          das fotos indicou {tc.photo.verdict === 'manual' ? 'manual' : 'automático'} ({formatPercent(tc.photo.confidence)} de
          confiança). Confirme com o vendedor.
        </div>
      )}
      {tc.status === 'confirmado_por_imagem' && (
        <div className="notice notice--ok" role="note">
          Câmbio confirmado pela foto {(tc.photo.photoIndex ?? 0) + 1} ({formatPercent(tc.photo.confidence)} de confiança).
        </div>
      )}

      <section className="spec">
        <h2>Ficha técnica</h2>
        {l.specCheck.status === 'sem_referencia' && (
          <p className="muted">Versão fora do catálogo de referência: ficha informada pelo anunciante, sem conferência.</p>
        )}
        <table className="spec-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Anúncio</th>
              {l.specCheck.status !== 'sem_referencia' && <th>Ficha de fábrica</th>}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((f) => {
              const d = l.specCheck.divergences.find((x) => x.field === f && x.label === SPEC_FIELD_LABEL[f]);
              return (
                <tr key={f} className={divergent.has(f) && d ? 'row--warn' : ''}>
                  <th scope="row">{SPEC_FIELD_LABEL[f]}</th>
                  <td>{formatSpecValue(f, l.declaredSpec)}</td>
                  {l.specCheck.status !== 'sem_referencia' && (
                    <td>{d ? <span className="warn-text">{d.reference}</span> : '✓'}</td>
                  )}
                </tr>
              );
            })}
            {l.specCheck.divergences
              .filter((d) => d.label === 'Ano-modelo')
              .map((d) => (
                <tr key="ano" className="row--warn">
                  <th scope="row">Ano-modelo</th>
                  <td>{d.declared}</td>
                  <td><span className="warn-text">{d.reference}</span></td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>

      {l.description && (
        <section className="spec">
          <h2>Sobre o carro</h2>
          <p>{l.description}</p>
        </section>
      )}
    </div>
  );
}
