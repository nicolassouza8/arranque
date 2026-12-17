import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SpecCheckBadge, TransmissionBadge } from '../components/Badges';
import { Gallery } from '../components/Gallery';
import { formatSpecValue, SPEC_FIELD_LABEL, TRANSMISSION_LABEL } from '../domain/labels';
import type { CatalogVersion, Listing, TechSpec } from '../domain/types';
import { FeatureList } from '../components/FeatureList';
import { SpecDetails } from '../components/SpecDetails';
import type { VehicleDetails } from '../data/details.sample';
import { formatKm, formatPercent, formatPrice } from '../lib/format';
import { listingRepository, specProvider } from '../services/container';
import { IpvaTag } from '../components/IpvaTag';

const FIELDS = Object.keys(SPEC_FIELD_LABEL) as (keyof TechSpec)[];

/** Explica de onde veio a ficha exibida. */
function SpecSourceNote({ listing: l }: { listing: Listing }) {
  const st = l.specCheck.status;
  if (st === 'conferida') return <p className="spec__note spec__note--ok">✓ Preenchida pelo anunciante e igual à ficha de fábrica.</p>;
  if (st === 'divergente')
    return <p className="spec__note spec__note--warn">Preenchida pelo anunciante, com diferenças em relação à ficha de fábrica (destacadas abaixo).</p>;
  if (st === 'sem_referencia') return <p className="spec__note">Preenchida pelo anunciante. Versão fora do catálogo: sem conferência.</p>;
  if (l.specSource === 'referencia')
    return <p className="spec__note">Ficha de referência da versão, da nossa base. O anunciante não preencheu a ficha técnica, então ela não foi conferida.</p>;
  return <p className="spec__note">O anunciante não preencheu a ficha técnica e a versão não está na nossa base: aparece só o câmbio informado.</p>;
}

export function ListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);
  const [interest, setInterest] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [reference, setReference] = useState<CatalogVersion | undefined>();
  const [details, setDetails] = useState<VehicleDetails | undefined>();

  useEffect(() => {
    // trocar de anúncio zera o estado da página anterior
    setInterest(false);
    setConfirmDelete(false);
    setReference(undefined);
    setDetails(undefined);
    listingRepository.get(id!).then((l) => {
      setListing(l ?? null);
      if (l?.versionId) {
        specProvider.getVersion(l.versionId).then(setReference);
        specProvider.getDetails(l.versionId).then(setDetails);
      }
    });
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
  const compared = l.specCheck.status === 'conferida' || l.specCheck.status === 'divergente';

  return (
    <div className="container page listing">
      <Link to="/" className="back">
        ← Voltar
      </Link>
      <div className="listing__top">
        <Gallery photos={l.photos} alt={`${l.brand} ${l.model}`} />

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
            <div><dt>Câmbio</dt><dd>{TRANSMISSION_LABEL[l.spec.transmission]}</dd></div>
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

      {l.description && (
        <section className="about" aria-labelledby="about-title">
          <div className="about__head">
            <span className="about__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M9.5 6C6.5 7 5 9.3 5 12.6V18h5.4v-5.4H7.6c0-2.2.9-3.6 2.7-4.3L9.5 6Zm9 0c-3 1-4.5 3.3-4.5 6.6V18h5.4v-5.4h-2.8c0-2.2.9-3.6 2.7-4.3L18.5 6Z" /></svg>
            </span>
            <div>
              <h2 id="about-title">Sobre o carro</h2>
              <p className="about__by">Nas palavras do vendedor</p>
            </div>
          </div>
          <p className="about__text">{l.description}</p>
        </section>
      )}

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

      <div className="spec-grid">
        <section className="spec spec--table">
          <h2>Ficha técnica</h2>
          <SpecSourceNote listing={l} />
          <table className="spec-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>{l.specSource === 'referencia' ? 'Referência' : 'Anúncio'}</th>
                {compared && <th>Ficha de fábrica</th>}
              </tr>
            </thead>
            <tbody>
              {FIELDS.filter((f) => l.spec[f] !== undefined).map((f) => {
                const d = l.specCheck.divergences.find((x) => x.field === f && x.label === SPEC_FIELD_LABEL[f]);
                return (
                  <tr key={f} className={divergent.has(f) && d ? 'row--warn' : ''}>
                    <th scope="row">{SPEC_FIELD_LABEL[f]}</th>
                    <td>{formatSpecValue(f, l.spec)}</td>
                    {compared && <td>{d ? <span className="warn-text">{d.reference}</span> : '✓'}</td>}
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
          {details && <SpecDetails details={details} />}
        </section>
        <section className="spec spec--features" aria-labelledby="features-title">
          <h2 id="features-title">Itens de série</h2>
          <FeatureList reference={reference} hasVersion={!!l.versionId} />
        </section>
      </div>
    </div>
  );
}
