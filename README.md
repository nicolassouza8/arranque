# Arranque

Protótipo de classificados de carros (compra e venda). Diferenciais: **ficha técnica conferida** contra a de fábrica, **câmbio validado pelas fotos** quando possível, **aviso de isenção de IPVA** e filtros com opção de **ocultar marcas/modelos**.

O nome e a paleta ficam centralizados em `src/config/brand.ts` e no topo de `src/styles/global.css`.

Site 100% estático (Vite + React + TypeScript), pronto para GitHub Pages.

## Rodar local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/
```

## Publicar no GitHub Pages

1. Crie um repositório e suba este projeto na branch `main`.
2. No repositório: **Settings → Pages → Source: GitHub Actions**.
3. Cada push na `main` roda `.github/workflows/deploy.yml` e publica em
   `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

Não precisa configurar o caminho: o build usa `base: './'` e as rotas usam hash (`/#/anuncio/123`).

## O que faz

| Recurso | Como funciona |
|---|---|
| **Conferência da ficha técnica** | A ficha é **opcional** para o vendedor. Se ele preencher **todos** os campos, ela é comparada com a de fábrica: igual → selo "Ficha técnica conferida"; diferente → "N divergências" com a tabela *Anúncio × Ficha de fábrica* (tolerância: potência 3%, torque 5%, cilindrada 1%). Em branco ou incompleta → o anúncio mostra a ficha da **base de referência** da versão, sem selo. Regra em `resolveListingSpec()` (`src/services/specs/specCheck.ts`). |
| **Câmbio por foto** | Um modelo de visão analisa as fotos procurando o console (alavanca H × seletor P-R-N-D). Se nenhuma foto passar do limiar de confiança (padrão 85%), o anúncio recebe o aviso **"Câmbio não pode ser validado por imagem."** Se a foto contradiz o declarado, aparece um alerta. |
| **Busca** | Filtros no padrão dos grandes classificados (localização, marca, modelo, ano, preço, km, selos, câmbio, combustível, motorização, potência, carroceria) com contagem por opção. Ficam na URL (dá pra compartilhar). Ordenação inclui **ano mais antigo** (projetos/clássicos). |
| **Ocultar marca/modelo** | Pelo ⊘ na lista de marcas/modelos, pela seção "Não quero ver" ou pelo menu do card. Fica salvo no navegador. |
| **Ficha completa** | Abaixo da ficha técnica, blocos expansíveis como na ShopCar: dimensões e capacidades, desempenho e consumo (com autonomia calculada), motorização, suspensão/freios/rodas. Vem da base de referência (`src/data/details.sample.ts`, dados de exemplo). |
| **IPVA** | Tag "Não paga mais IPVA" dentro do anúncio quando o carro já tem idade de fabricação para isenção no estado. Regras em `src/data/ipvaRules.ts`: 20 anos em todo o país (EC 137/2025) e prazos menores por estado. **Revisar todo ano.** |

## Estrutura

```
src/
  domain/          tipos e regras puras (sem React) → reaproveitável num backend
    types.ts         Listing, TechSpec, SpecCheckResult, TransmissionCheck…
    labels.ts        rótulos PT-BR, texto do disclaimer
  data/
    catalog.sample.json   catálogo de fichas (DADOS DE EXEMPLO)
    listings.seed.ts      anúncios de demonstração
  services/
    container.ts          ← único lugar que escolhe as implementações
    listingService.ts     regra de publicação (ficha + câmbio)
    ipva.ts               cálculo de isenção de IPVA por idade/UF
    specs/                SpecProvider (interface) + LocalSpecProvider + checkSpec()
    transmission/         TransmissionDetector (interface) + TfjsDetector + NoopDetector
    listings/             ListingRepository (interface) + LocalListingRepository (localStorage)
  pages/           Home (busca), Anúncio, Anunciar
  components/      Card, badges, layout
public/models/transmission/   ← onde entra o modelo de câmbio (ver README lá)
```

Cada serviço é uma **interface + implementação**. Pra evoluir pra sistema de verdade, cria uma implementação nova e troca em `container.ts`. As telas não mudam:

- `ApiListingRepository` → backend com banco (anúncios compartilhados entre usuários, login)
- `ApiSpecProvider` → base de fichas real
- `ApiDetector` → modelo de visão no servidor (mais preciso, sem pesar no navegador)

## Limitações do protótipo (importante)

- **Catálogo de fichas é de exemplo**, com valores e itens de série aproximados (19 versões). Precisa de uma fonte de dados real.
- **Sem modelo de câmbio incluído.** Sem ele, todo anúncio sai com o disclaimer. Veja `public/models/transmission/README.md` para treinar um no Teachable Machine (sem código).
- **Anúncios ficam no `localStorage`** do navegador: cada pessoa só vê os próprios + os de exemplo.
- Fotos são reduzidas para ~960px, e cabem umas poucas dezenas no navegador.
