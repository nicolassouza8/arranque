import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BODY_LABEL, FUEL_LABEL, IMAGE_DISCLAIMER, SPEC_FIELD_LABEL, TRANSMISSION_LABEL } from '../domain/labels';
import type { BodyType, CatalogVersion, Fuel, PhotoAnalysis, TechSpec, Transmission } from '../domain/types';
import { formatPercent } from '../lib/format';
import { listingService, specProvider, transmissionDetector } from '../services/container';
import { resizeImage } from '../services/images';
import { checkSpec, isCompleteSpec } from '../services/specs/specCheck';
import { buildTransmissionCheck } from '../services/transmission/transmissionCheck';

const MAX_PHOTOS = 8;
const THIS_YEAR = new Date().getFullYear();

/** Ficha começa vazia: preencher é opcional (só a ficha completa ganha conferência). */
const EMPTY_SPEC: Partial<TechSpec> = {};
const SPEC_FIELDS = Object.keys(SPEC_FIELD_LABEL) as (keyof TechSpec)[];

/** número vazio vira undefined (campo não preenchido) */
const num = (v: string) => (v.trim() === '' ? undefined : Number(v.replace(',', '.')));

export function NewListingPage() {
  const navigate = useNavigate();

  // --- identificação do carro
  const [custom, setCustom] = useState(false);
  const [brands, setBrands] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [versions, setVersions] = useState<CatalogVersion[]>([]);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [versionName, setVersionName] = useState('');
  const [modelYear, setModelYear] = useState(THIS_YEAR - 2);
  const [reference, setReference] = useState<CatalogVersion | undefined>();

  // --- ficha + dados do anúncio
  const [spec, setSpec] = useState<Partial<TechSpec>>(EMPTY_SPEC);
  /** câmbio do cadastro básico: obrigatório só para carro fora do catálogo */
  const [basicTransmission, setBasicTransmission] = useState<Transmission | ''>('');
  const [km, setKm] = useState(0);
  const [price, setPrice] = useState(0);
  const [color, setColor] = useState('');
  const [city, setCity] = useState('');
  const [uf, setUf] = useState('SP');
  const [description, setDescription] = useState('');

  // --- fotos
  const [photos, setPhotos] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<PhotoAnalysis | undefined>();
  const [analyzing, setAnalyzing] = useState(false);
  const [hasModel, setHasModel] = useState<boolean | null>(null);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    specProvider.listBrands().then(setBrands);
    transmissionDetector.hasModel().then(setHasModel);
  }, []);

  useEffect(() => {
    if (custom || !brand) return setModels([]);
    specProvider.listModels(brand).then(setModels);
  }, [brand, custom]);

  useEffect(() => {
    if (custom || !brand || !model) return setVersions([]);
    specProvider.listVersions(brand, model, modelYear).then(setVersions);
  }, [brand, model, modelYear, custom]);

  const chooseVersion = (id: string) => {
    const v = versions.find((x) => x.id === id);
    setReference(v); // a ficha NÃO é pré-preenchida: o selo só vale se o vendedor preencher
  };

  // fora do catálogo, o câmbio vem do cadastro básico
  const effectiveSpec: Partial<TechSpec> = custom && basicTransmission ? { ...spec, transmission: basicTransmission } : spec;
  const filled = SPEC_FIELDS.filter((f) => effectiveSpec[f] !== undefined && effectiveSpec[f] !== '').length;
  const complete = isCompleteSpec(effectiveSpec);
  const liveCheck = useMemo(
    () => (complete ? checkSpec(effectiveSpec as TechSpec, custom ? undefined : reference, modelYear) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(effectiveSpec), complete, reference, custom, modelYear],
  );
  const divergent = new Set(liveCheck?.divergences.map((d) => d.field));
  const warn = (f: keyof TechSpec) => (divergent.has(f) ? 'field--warn' : '');

  const setField = <K extends keyof TechSpec>(k: K, v: TechSpec[K] | undefined) => {
    setSpec((s) => ({ ...s, [k]: v === '' ? undefined : v }));
  };

  /** câmbio que o anúncio vai exibir: o da ficha completa, senão o da referência, senão o do cadastro */
  const shownTransmission: Transmission | undefined = complete
    ? effectiveSpec.transmission
    : custom
      ? basicTransmission || undefined
      : reference?.spec.transmission;

  const addPhotos = async (files: FileList | null) => {
    if (!files) return;
    setError('');
    try {
      const room = MAX_PHOTOS - photos.length;
      const resized = await Promise.all([...files].slice(0, room).map((f) => resizeImage(f)));
      setPhotos((p) => [...p, ...resized]);
      setAnalysis(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const analyze = async () => {
    setAnalyzing(true);
    try {
      setAnalysis(await listingService.analyzePhotos(photos));
    } finally {
      setAnalyzing(false);
    }
  };

  const previewCheck = analysis && shownTransmission && buildTransmissionCheck(shownTransmission, analysis, reference?.spec.transmission);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!brand || !model || (custom ? !versionName : !reference)) return setError('Escolha marca, modelo e versão.');
    if (custom && !basicTransmission) return setError('Informe o câmbio.');
    if (price <= 0) return setError('Informe o preço.');
    if (!city) return setError('Informe a cidade.');
    setSaving(true);
    try {
      const listing = await listingService.publish(
        {
          versionId: custom ? undefined : reference?.id,
          brand,
          model,
          version: custom ? versionName : reference!.version,
          manufactureYear: modelYear - 1,
          modelYear,
          mileageKm: km,
          priceBrl: price,
          color,
          city,
          state: uf,
          description,
          photos,
          declaredSpec: complete ? (effectiveSpec as TechSpec) : undefined, // incompleta = não declarada
          transmission: custom ? (basicTransmission as Transmission) : undefined,
        },
        analysis,
      );
      navigate(`/anuncio/${listing.id}`);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <div className="container page">
      <h1>Anunciar carro</h1>
      <form className="form" onSubmit={submit}>
        {/* 1. Identificação */}
        <section className="form__section">
          <h2>1. Qual é o carro?</h2>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={custom}
              onChange={(e) => {
                setCustom(e.target.checked);
                setBrand('');
                setModel('');
                setReference(undefined);
                setSpec(EMPTY_SPEC);
                setBasicTransmission('');
              }}
            />
            Meu carro não está na lista (a ficha não será conferida)
          </label>
          <div className="form__row">
            <label>
              Marca
              {custom ? (
                <input value={brand} onChange={(e) => setBrand(e.target.value)} required />
              ) : (
                <select value={brand} onChange={(e) => { setBrand(e.target.value); setModel(''); setReference(undefined); }} required>
                  <option value="">Selecione</option>
                  {brands.map((b) => <option key={b}>{b}</option>)}
                </select>
              )}
            </label>
            <label>
              Modelo
              {custom ? (
                <input value={model} onChange={(e) => setModel(e.target.value)} required />
              ) : (
                <select value={model} onChange={(e) => { setModel(e.target.value); setReference(undefined); }} disabled={!brand} required>
                  <option value="">Selecione</option>
                  {models.map((m) => <option key={m}>{m}</option>)}
                </select>
              )}
            </label>
            <label>
              Ano-modelo
              <input
                type="number"
                min={1950}
                max={THIS_YEAR + 1}
                value={modelYear}
                onChange={(e) => { setModelYear(Number(e.target.value)); setReference(undefined); }}
              />
            </label>
            <label>
              Versão
              {custom ? (
                <input value={versionName} onChange={(e) => setVersionName(e.target.value)} required />
              ) : (
                <select value={reference?.id ?? ''} onChange={(e) => chooseVersion(e.target.value)} disabled={!model} required>
                  <option value="">{model && versions.length === 0 ? 'Nenhuma versão nesse ano' : 'Selecione'}</option>
                  {versions.map((v) => <option key={v.id} value={v.id}>{v.version}</option>)}
                </select>
              )}
            </label>
            {custom && (
              <label>
                Câmbio
                <select id="basic-cambio" value={basicTransmission} onChange={(e) => setBasicTransmission(e.target.value as Transmission | '')} required>
                  <option value="">Selecione</option>
                  {Object.entries(TRANSMISSION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            )}
          </div>
        </section>

        {/* 2. Ficha técnica (opcional) */}
        <section className="form__section">
          <h2>
            2. Ficha técnica <span className="optional">opcional</span>
          </h2>
          <p className="muted">
            Preencha <strong>todos</strong> os campos para o anúncio ganhar o selo <span className="badge badge--ok">✓ Ficha técnica conferida</span>.
            {custom
              ? ' Se não preencher, o anúncio mostra só o câmbio.'
              : ' Se deixar em branco (ou incompleta), o anúncio mostra a ficha de referência da versão, sem selo.'}
          </p>
          <div className="spec-progress" aria-live="polite">
            <div className="spec-progress__bar"><span style={{ width: `${(filled / SPEC_FIELDS.length) * 100}%` }} /></div>
            <span>{filled} de {SPEC_FIELDS.length} preenchidos</span>
            {filled > (custom && basicTransmission ? 1 : 0) && (
              <button type="button" className="link-btn" onClick={() => setSpec(EMPTY_SPEC)}>Limpar ficha</button>
            )}
          </div>
          <div className="form__row">
            <label className={warn('engine')}>
              {SPEC_FIELD_LABEL.engine}
              <input id="sp-engine" value={spec.engine ?? ''} onChange={(e) => setField('engine', e.target.value)} placeholder="Ex.: 1.0 Turbo" />
            </label>
            <label className={warn('displacementCc')}>
              {SPEC_FIELD_LABEL.displacementCc} (cm³)
              <input id="sp-cc" type="number" value={spec.displacementCc ?? ''} onChange={(e) => setField('displacementCc', num(e.target.value))} placeholder="Ex.: 999" />
            </label>
            <label className={warn('powerCv')}>
              {SPEC_FIELD_LABEL.powerCv} (cv)
              <input id="sp-cv" type="number" value={spec.powerCv ?? ''} onChange={(e) => setField('powerCv', num(e.target.value))} placeholder="Ex.: 116" />
            </label>
            <label className={warn('torqueKgfm')}>
              {SPEC_FIELD_LABEL.torqueKgfm} (kgfm)
              <input id="sp-torque" type="number" step="0.1" value={spec.torqueKgfm ?? ''} onChange={(e) => setField('torqueKgfm', num(e.target.value))} placeholder="Ex.: 16,8" />
            </label>
            {!custom && (
              <label className={warn('transmission')}>
                {SPEC_FIELD_LABEL.transmission}
                <select id="sp-cambio" value={spec.transmission ?? ''} onChange={(e) => setField('transmission', (e.target.value || undefined) as Transmission | undefined)}>
                  <option value="">—</option>
                  {Object.entries(TRANSMISSION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            )}
            <label className={warn('gears')}>
              {SPEC_FIELD_LABEL.gears}
              <input id="sp-marchas" type="number" min={1} max={12} value={spec.gears ?? ''} onChange={(e) => setField('gears', num(e.target.value))} />
            </label>
            <label className={warn('fuel')}>
              {SPEC_FIELD_LABEL.fuel}
              <select id="sp-comb" value={spec.fuel ?? ''} onChange={(e) => setField('fuel', (e.target.value || undefined) as Fuel | undefined)}>
                <option value="">—</option>
                {Object.entries(FUEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className={warn('doors')}>
              {SPEC_FIELD_LABEL.doors}
              <input id="sp-portas" type="number" min={2} max={5} value={spec.doors ?? ''} onChange={(e) => setField('doors', num(e.target.value))} />
            </label>
            <label className={warn('bodyType')}>
              {SPEC_FIELD_LABEL.bodyType}
              <select id="sp-carroceria" value={spec.bodyType ?? ''} onChange={(e) => setField('bodyType', (e.target.value || undefined) as BodyType | undefined)}>
                <option value="">—</option>
                {Object.entries(BODY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
          {filled > 0 && !complete && (
            <div className="notice notice--muted">
              Faltam {SPEC_FIELDS.length - filled} {SPEC_FIELDS.length - filled === 1 ? 'campo' : 'campos'}. Incompleta, a ficha não é usada
              {custom ? '.' : ': o anúncio mostra a ficha de referência da versão, sem selo.'}
            </div>
          )}
          {liveCheck?.status === 'divergente' && (
            <div className="notice notice--warn">
              Diferente da ficha de fábrica em: {liveCheck.divergences.map((d) => `${d.label} (fábrica: ${d.reference})`).join('; ')}.
              O anúncio mostrará essas divergências.
            </div>
          )}
          {liveCheck?.status === 'conferida' && (
            <div className="notice notice--ok">✓ Ficha completa e igual à de fábrica: o anúncio ganha o selo de ficha conferida.</div>
          )}
          {liveCheck?.status === 'sem_referencia' && (
            <div className="notice notice--muted">Ficha completa. Como a versão não está no catálogo, ela aparece sem conferência.</div>
          )}
        </section>

        {/* 3. Fotos + câmbio */}
        <section className="form__section">
          <h2>3. Fotos</h2>
          <p className="muted">
            Inclua uma foto do console central (alavanca de câmbio) para tentarmos confirmar se o carro é manual ou automático.
          </p>
          <div className="photos">
            {photos.map((p, i) => (
              <div key={i} className="photos__item">
                <img src={p} alt={`Foto ${i + 1}`} />
                <button type="button" aria-label="Remover foto" onClick={() => { setPhotos((ps) => ps.filter((_, j) => j !== i)); setAnalysis(undefined); }}>
                  ×
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="photos__add">
                + Adicionar
                <input type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
              </label>
            )}
          </div>

          <div className="analyze">
            <button type="button" className="btn btn--ghost" disabled={!photos.length || analyzing} onClick={analyze}>
              {analyzing ? 'Analisando…' : 'Verificar câmbio pelas fotos'}
            </button>
            {hasModel === false && (
              <span className="muted small">
                Modelo de visão ainda não configurado: o anúncio sai com o aviso "{IMAGE_DISCLAIMER}"
              </span>
            )}
          </div>
          {previewCheck?.status === 'nao_validavel' && (
            <div className="notice notice--muted">
              {IMAGE_DISCLAIMER} O anúncio mostrará esse aviso{shownTransmission ? ` e o câmbio ${TRANSMISSION_LABEL[shownTransmission].toLowerCase()}` : ''}.
            </div>
          )}
          {previewCheck?.status === 'confirmado_por_imagem' && (
            <div className="notice notice--ok">
              ✓ Foto {(analysis!.photoIndex ?? 0) + 1} confirma câmbio {analysis!.verdict} ({formatPercent(analysis!.confidence)}).
            </div>
          )}
          {previewCheck?.status === 'divergente_imagem' && (
            <div className="notice notice--warn">
              A foto {(analysis!.photoIndex ?? 0) + 1} parece de câmbio {analysis!.verdict === 'manual' ? 'manual' : 'automático'} (
              {formatPercent(analysis!.confidence)}), mas o anúncio indica {TRANSMISSION_LABEL[shownTransmission!].toLowerCase()}. Confira.
            </div>
          )}
        </section>

        {/* 4. Dados do anúncio */}
        <section className="form__section">
          <h2>4. Preço e detalhes</h2>
          <div className="form__row">
            <label>
              Preço (R$)
              <input type="number" min={0} step={100} value={price || ''} onChange={(e) => setPrice(Number(e.target.value))} required />
            </label>
            <label>
              Quilometragem
              <input type="number" min={0} value={km || ''} onChange={(e) => setKm(Number(e.target.value))} />
            </label>
            <label>
              Cor
              <input value={color} onChange={(e) => setColor(e.target.value)} />
            </label>
            <label>
              Cidade
              <input value={city} onChange={(e) => setCity(e.target.value)} required />
            </label>
            <label>
              UF
              <input value={uf} maxLength={2} onChange={(e) => setUf(e.target.value.toUpperCase())} />
            </label>
          </div>
          <label>
            Descrição
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
        </section>

        {error && <div className="notice notice--warn" role="alert">{error}</div>}
        <button className="btn btn--primary btn--lg" disabled={saving}>
          {saving ? 'Publicando…' : 'Publicar anúncio'}
        </button>
        <p className="muted small">Neste protótipo, o anúncio fica salvo só neste navegador.</p>
      </form>
    </div>
  );
}
