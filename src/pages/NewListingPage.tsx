import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BODY_LABEL, FUEL_LABEL, IMAGE_DISCLAIMER, SPEC_FIELD_LABEL, TRANSMISSION_LABEL } from '../domain/labels';
import type { BodyType, CatalogVersion, Fuel, PhotoAnalysis, TechSpec, Transmission } from '../domain/types';
import { formatPercent } from '../lib/format';
import { listingService, specProvider, transmissionDetector } from '../services/container';
import { resizeImage } from '../services/images';
import { checkSpec } from '../services/specs/specCheck';
import { buildTransmissionCheck } from '../services/transmission/transmissionCheck';

const MAX_PHOTOS = 8;
const THIS_YEAR = new Date().getFullYear();

const EMPTY_SPEC: TechSpec = {
  engine: '',
  displacementCc: 1000,
  powerCv: 0,
  torqueKgfm: 0,
  transmission: 'manual',
  gears: 5,
  fuel: 'flex',
  doors: 4,
  bodyType: 'hatch',
};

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
  const [spec, setSpec] = useState<TechSpec>(EMPTY_SPEC);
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
    setReference(v);
    if (v) setSpec({ ...v.spec }); // preenche a ficha a partir do catálogo
  };

  const liveCheck = useMemo(() => checkSpec(spec, custom ? undefined : reference, modelYear), [spec, reference, custom, modelYear]);
  const divergent = new Set(liveCheck.divergences.map((d) => d.field));

  const setField = <K extends keyof TechSpec>(k: K, v: TechSpec[K]) => {
    setSpec((s) => ({ ...s, [k]: v }));
  };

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

  const previewCheck = analysis && buildTransmissionCheck(spec.transmission, analysis, reference?.spec.transmission);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!brand || !model || (custom ? !versionName : !reference)) return setError('Escolha marca, modelo e versão.');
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
          declaredSpec: spec,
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
          </div>
        </section>

        {/* 2. Ficha técnica */}
        <section className="form__section">
          <h2>2. Ficha técnica</h2>
          <p className="muted">
            {custom
              ? 'Preencha a ficha do carro. Sem versão de referência, ela aparece como "não conferida".'
              : 'Preenchida com a ficha de fábrica. Se o seu carro for diferente, ajuste: as diferenças ficam visíveis no anúncio.'}
          </p>
          <div className="form__row">
            <label className={divergent.has('engine') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.engine}
              <input value={spec.engine} onChange={(e) => setField('engine', e.target.value)} placeholder="1.0 Turbo" />
            </label>
            <label className={divergent.has('displacementCc') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.displacementCc} (cm³)
              <input type="number" value={spec.displacementCc} onChange={(e) => setField('displacementCc', Number(e.target.value))} />
            </label>
            <label className={divergent.has('powerCv') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.powerCv} (cv)
              <input type="number" value={spec.powerCv} onChange={(e) => setField('powerCv', Number(e.target.value))} />
            </label>
            <label className={divergent.has('torqueKgfm') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.torqueKgfm} (kgfm)
              <input type="number" step="0.1" value={spec.torqueKgfm} onChange={(e) => setField('torqueKgfm', Number(e.target.value))} />
            </label>
            <label className={divergent.has('transmission') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.transmission}
              <select value={spec.transmission} onChange={(e) => { setField('transmission', e.target.value as Transmission); }}>
                {Object.entries(TRANSMISSION_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className={divergent.has('gears') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.gears}
              <input type="number" min={1} max={12} value={spec.gears} onChange={(e) => setField('gears', Number(e.target.value))} />
            </label>
            <label className={divergent.has('fuel') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.fuel}
              <select value={spec.fuel} onChange={(e) => setField('fuel', e.target.value as Fuel)}>
                {Object.entries(FUEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className={divergent.has('doors') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.doors}
              <input type="number" min={2} max={5} value={spec.doors} onChange={(e) => setField('doors', Number(e.target.value))} />
            </label>
            <label className={divergent.has('bodyType') ? 'field--warn' : ''}>
              {SPEC_FIELD_LABEL.bodyType}
              <select value={spec.bodyType} onChange={(e) => setField('bodyType', e.target.value as BodyType)}>
                {Object.entries(BODY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
          {liveCheck.status === 'divergente' && (
            <div className="notice notice--warn">
              Diferente da ficha de fábrica em: {liveCheck.divergences.map((d) => `${d.label} (fábrica: ${d.reference})`).join('; ')}.
              O anúncio será marcado com divergência.
            </div>
          )}
          {liveCheck.status === 'conferida' && <div className="notice notice--ok">✓ Ficha igual à de fábrica.</div>}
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
              {IMAGE_DISCLAIMER} O anúncio mostrará esse aviso e o câmbio declarado ({TRANSMISSION_LABEL[spec.transmission]}).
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
              {formatPercent(analysis!.confidence)}), mas você declarou {TRANSMISSION_LABEL[spec.transmission].toLowerCase()}. Confira.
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
