// Gera uma página para cada projeto em public/projetos/<slug>/index.html e atualiza o public/sitemap.xml.
//
// Cada página é uma cópia do projetos.html com:
//   - título, descrição, canonical e imagem de compartilhamento do projeto;
//   - o popup do projeto já escrito no HTML (o Google e as prévias de link leem sem precisar de JS).
// No navegador ela funciona igual ao projetos.html: a grade fica por trás e o popup pode ser fechado.
//
// Rodar sempre que adicionar, remover ou editar um projeto em public/datas/data_projects.js
// (ou alterar o projetos.html), antes do deploy:
//
//   node scripts/gerar-paginas-projetos.mjs

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE = 'https://www.stuchileite.com'
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pub = (...partes) => path.join(raiz, 'public', ...partes)
const MARCA = '<!-- Página gerada por scripts/gerar-paginas-projetos.mjs. Não edite este arquivo: edite public/projetos.html ou public/datas/data_projects.js e rode o script de novo. -->'

// Os arquivos do site são módulos do navegador (sem package.json); carregando como data: URL
// o Node os lê como módulo independentemente da versão.
const importarModulo = (arquivo) =>
  import('data:text/javascript;base64,' + fs.readFileSync(arquivo).toString('base64'))

const { data_projetos } = await importarModulo(pub('datas', 'data_projects.js'))
const { popupContentHTML } = await importarModulo(pub('components', 'popup_template.js'))
const { slugify } = await importarModulo(pub('communs', 'slug.js'))

// ===== Funções de apoio =====
const escaparAtributo = (texto) => texto
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')

const textoPuro = (html) => html
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

const cortar = (texto, limite = 155) => {
  if (texto.length <= limite) return texto
  const corte = texto.slice(0, limite)
  return corte.slice(0, corte.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '') + '…'
}

// Descrição: o primeiro parágrafo com conteúdo. Se o projeto só tiver dados curtos
// (local, equipe...), monta uma frase com o título e o tipo antes desses dados.
const descricaoDoProjeto = (projeto) => {
  const paragrafos = [...projeto.description.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(m => textoPuro(m[1]))
    .filter(texto => texto.length >= 60)
  if (paragrafos[0]) return cortar(paragrafos[0])

  const tipo = { arquitetura: 'arquitetura', arquitura: 'arquitetura', urbanismo: 'urbanismo' }[projeto.type]
  const frase = `${projeto.title}: projeto${tipo ? ` de ${tipo}` : ''} da Stuchi & Leite.`
  return cortar(`${frase} ${textoPuro(projeto.description)}`.trim())
}

const urlAbsoluta = (caminho) => SITE + encodeURI(caminho)

// ===== Template =====
const template = fs.readFileSync(pub('projetos.html'), 'utf8')
const blocoSEO = /<!-- SEO:INICIO[\s\S]*?<!-- SEO:FIM -->/
const marcadorPopup = /<!-- POPUP:PROJETO[^>]*-->/
const tagTitle = /<title>[\s\S]*?<\/title>/

for (const [nome, regex] of [['SEO:INICIO/SEO:FIM', blocoSEO], ['POPUP:PROJETO', marcadorPopup], ['<title>', tagTitle]]) {
  if (!regex.test(template)) throw new Error(`Marcador ${nome} não encontrado em public/projetos.html`)
}

const paginaDoProjeto = (projeto, slug) => {
  const url = `${SITE}/projetos/${slug}/`
  const titulo = `${projeto.title} | STUCHI & LEITE`
  const descricao = descricaoDoProjeto(projeto)
  const imagem = urlAbsoluta(`/assets/${projeto.imagesPaths[0]}`)

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Projetos', item: `${SITE}/projetos.html` },
      { '@type': 'ListItem', position: 3, name: projeto.title, item: url },
    ],
  }

  const seo = `<meta name="description" content="${escaparAtributo(descricao)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${escaparAtributo(titulo)}">
  <meta property="og:description" content="${escaparAtributo(descricao)}">
  <meta property="og:image" content="${escaparAtributo(imagem)}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="stuchileite">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>`

  const popup = `<div class="popup slowFade--open" id="popupcontent" closable="true">${popupContentHTML(projeto, 'h1')}</div>`

  return template
    .replace('<!DOCTYPE html>', `<!DOCTYPE html>\n${MARCA}`)
    .replace(tagTitle, () => `<title>${escaparAtributo(titulo)}</title>`)
    .replace(blocoSEO, () => seo)
    .replace(marcadorPopup, () => popup)
}

// ===== Geração =====
const pastaProjetos = pub('projetos')
fs.mkdirSync(pastaProjetos, { recursive: true })

// Apaga só páginas geradas antes (as que têm a marca), para não sobrar página de projeto removido
for (const pasta of fs.readdirSync(pastaProjetos)) {
  const arquivo = path.join(pastaProjetos, pasta, 'index.html')
  if (fs.existsSync(arquivo) && fs.readFileSync(arquivo, 'utf8').includes(MARCA)) {
    fs.rmSync(path.join(pastaProjetos, pasta), { recursive: true })
  }
}

const slugsUsados = new Map()
const urlsSitemap = [`${SITE}/`, `${SITE}/projetos.html`, `${SITE}/publicacoes.html`]

for (const projeto of data_projetos) {
  if (!projeto.title?.trim() || !projeto.imagesPaths?.length) {
    console.warn(`Pulando projeto sem título ou sem imagens (id ${projeto.id})`)
    continue
  }

  const slug = slugify(projeto.title)
  if (slugsUsados.has(slug)) {
    throw new Error(`Dois projetos geram o mesmo endereço /projetos/${slug}/: "${slugsUsados.get(slug)}" e "${projeto.title}". Mude o título de um deles.`)
  }
  slugsUsados.set(slug, projeto.title)

  fs.mkdirSync(path.join(pastaProjetos, slug), { recursive: true })
  fs.writeFileSync(path.join(pastaProjetos, slug, 'index.html'), paginaDoProjeto(projeto, slug))
  urlsSitemap.push(`${SITE}/projetos/${slug}/`)
}

// ===== Confere se todas as imagens dos projetos existem =====
// Compara maiúsculas e minúsculas: no Windows ".JPG" e ".jpg" abrem igual, mas no Firebase não.
const arquivosAssets = new Set()
const listar = (pasta) => {
  for (const item of fs.readdirSync(pasta, { withFileTypes: true })) {
    const caminho = path.join(pasta, item.name)
    if (item.isDirectory()) listar(caminho)
    else arquivosAssets.add(path.relative(pub('assets'), caminho).split(path.sep).join('/'))
  }
}
listar(pub('assets'))

const imagensFaltando = data_projetos.flatMap(projeto =>
  projeto.imagesPaths.filter(img => !arquivosAssets.has(img)).map(img => `  - ${projeto.title}: ${img}`))

if (imagensFaltando.length) {
  console.warn(`\nATENÇÃO: ${imagensFaltando.length} imagem(ns) do data_projects.js não existe(m) em public/assets (vão aparecer quebradas):`)
  console.warn(imagensFaltando.join('\n') + '\n')
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Gerado por scripts/gerar-paginas-projetos.mjs -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsSitemap.map(url => `  <url>\n    <loc>${url}</loc>\n  </url>`).join('\n')}
</urlset>
`
fs.writeFileSync(pub('sitemap.xml'), sitemap)

console.log(`${slugsUsados.size} páginas geradas em public/projetos/ e sitemap.xml atualizado (${urlsSitemap.length} endereços).`)
