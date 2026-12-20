# Dry Construct — site institucional

Site da Dry Construct (Drywall, Steel Frame e forros removíveis — Curitiba/PR).
React 19 + TypeScript + Vite + Tailwind CSS 4 + React Router + Lucide.

## Comandos

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:5173
npm run build      # checagem de tipos + build de produção em dist/
npm run preview    # serve o build de produção
npm run lint       # oxlint
npm run images     # reprocessa as imagens de assets-src/ para public/images/
npm run admin:senha -- "senha"   # gera o hash da senha do painel ADD
```

## Painel ADD (fotos das galerias)

As galerias de Serviços e as Inspirações podem ser editadas pelo próprio site (botão **ADD**; a imagem principal de cada serviço, pelo botão **Trocar imagem**,
com usuário e senha). Instruções de uso e de publicação na Vercel: **[PAINEL.md](PAINEL.md)**.

## Antes de publicar

| Pendência | Onde |
|---|---|
| Confirmar WhatsApp **(41) 99910-8797** e e-mail **contato@dryconstruct.com.br** (vieram de uma captura antiga do site). Depois, mude `contactConfirmed` para `true`. | `src/config/company.ts` e o JSON-LD em `index.html` |
| Informar as redes sociais (se houver) | `company.social` em `src/config/company.ts` |
| Confirmar títulos e descrições das obras (escritos a partir do que aparece nas fotos) | `src/data/projects.ts` |
| Configurar o painel ADD na Vercel (conta, senha e token do GitHub) | [PAINEL.md](PAINEL.md) |
| Enviar mais fotos reais de obras | `assets-src/obras/` + `npm run images` + `src/data/projects.ts` |

## Design system

Tokens em `src/index.css` (`@theme`):

| Token | Valor | Uso |
|---|---|---|
| `marinho-900` | `#102C40` | Hero, seções institucionais, rodapé |
| `verde-500` | `#78B33F` | Botões, indicadores, rótulos |
| `verde-700` | `#467A1F` | Links e rótulos verdes sobre fundo claro (contraste AA) |
| `gesso` | `#F3F5F4` | Fundo neutro de seções alternadas |
| `borda` | `#E3E8E5` | Bordas de cards e campos |
| `tinta` / `tinta-suave` | `#263746` / `#64727D` | Texto principal / secundário |

- **Fonte:** Manrope (auto-hospedada via `@fontsource-variable/manrope`).
- **Escala:** `text-h1` 34→56px · `text-h2` 28→42px · `text-h3` 20→24px · corpo 16px/1.65 · `text-aux` 13px · `text-btn` 14px.
- **Container:** `.container-site`, máx. 1240px, margens laterais de 20 / 32 / 40px.
- **Seções:** `.secao` com 64 / 80 / 96px verticais; espaçamentos só da escala de 4px do Tailwind.
- **Componentes de estilo:** `.rotulo` (identificador verde), `.textura-linhas` (linhas verticais do hero), `.img-zoom`, `buttonClasses()` em `components/Button/buttonStyles.ts`.
- **Animações:** elementos com `data-reveal` entram suavemente (300ms) ao rolar; tudo é desativado com `prefers-reduced-motion`.
- O botão verde usa texto marinho: branco sobre `#78B33F` tem contraste 2,5:1 e reprova no WCAG AA.

## Estrutura

```
assets-src/            imagens originais (fonte da verdade)
  brand/               logotipo original recuperado do site antigo
  obras/               fotos REAIS de obras da empresa
  ilustrativas/        imagens de referência (Pexels/Unsplash) — ver CREDITOS.md
public/images/         WebP responsivos gerados (480/960/1600 px)
public/uploads/        fotos enviadas pelo painel ADD
api/                   funções do servidor (Vercel): login e conteúdo do painel
scripts/optimize-images.mjs
src/
  admin/               painel ADD: login, envio, remoção, troca de capa, otimização das fotos
  content/             galerias.json, inspiracoes.json, capas.json (editáveis pelo painel) e schema.ts
  config/              company.ts (contatos), routes.ts (rotas e menu)
  data/                services, projects, inspirations, differentials, images
  components/          Header, Footer, WhatsAppButton, ContactForm, ServiceCard,
                       ProjectCard, InspirationCard, PageHero, Lightbox, Seo...
  pages/               Home, About, Services, Projects, Contact, NotFound
  utils/               whatsapp.ts (links e mensagens), validation.ts
```

### Fotos reais × ilustrativas

As obras reais ficam só em `assets-src/obras/` e `src/data/projects.ts`. No site, cada imagem
de serviço tem um selo "Obra Dry Construct" ou "Imagem ilustrativa", e a galeria de Inspirações
avisa que mostra referências, não obras da empresa. Mantenha essa separação ao adicionar fotos.

### Trocar ou adicionar uma imagem

1. Coloque o arquivo em `assets-src/obras/` ou `assets-src/ilustrativas/` (o nome vira o identificador).
2. Rode `npm run images`: gera os WebP e atualiza `src/data/image-manifest.json`.
3. Use o nome nos arquivos de `src/data/` ou `src/content/`.

Para as galerias de Serviços e as Inspirações, o caminho mais simples é o próprio painel ADD.

## Formulário e WhatsApp

Não há backend. O formulário valida os campos e abre o WhatsApp com uma mensagem organizada
(`formatQuoteMessage` em `src/utils/whatsapp.ts`). Também dá para enviar por e-mail na tela de
confirmação. O link `/contato?servico=Drywall` já chega com o tipo de projeto selecionado.

## SEO

- Título, descrição, canonical e Open Graph para cada página (`components/Seo`).
- `public/sitemap.xml`, `public/robots.txt`, `og-image.jpg` e JSON-LD (`HomeAndConstructionBusiness`).
- Endereços do site antigo (`/drywall`, `/construcao-em-steel-frame`, `/estrutura-steel-frame-telhado`)
  redirecionam para as seções novas. `/a-empresa` e `/projetos` continuam com o mesmo endereço.
- Por ser uma SPA, a hospedagem precisa devolver `index.html` para qualquer rota. Já estão incluídos
  `public/.htaccess` (Apache), `public/_redirects` (Netlify) e `vercel.json`.

## Calculadora de orçamento (futura — não implementada)

A estrutura já comporta a calculadora sem reconstruir o projeto:

1. Crie `src/features/calculator/` com a lógica pura (ex.: `estimateCeiling({ length, width, serviceId })`)
   e os componentes. Os preços ficam num arquivo de dados próprio.
2. Registre o caminho em `src/config/routes.ts` (ex.: `calculator: '/calculadora'`) e a rota em `src/App.tsx`.
3. Use `ServiceId` (`src/data/services.ts`) para identificar o serviço. Para levar a estimativa ao
   atendimento, reaproveite `whatsappLink()` ou abra `/contato?servico=...` com a mensagem preenchida.
