// Endereço da página de cada projeto: /projetos/<slug>/
// Usado no navegador (urls.js) e no script que gera as páginas (scripts/gerar-paginas-projetos.mjs),
// por isso este arquivo não importa nada.

// "Casa Mirante / Residência Atibaia" -> "casa-mirante-residencia-atibaia"
export const slugify = (texto) => texto
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '') // remove acentos
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-') // tudo que não for letra ou número vira hífen
  .replace(/^-+|-+$/g, '') // tira hífens do começo e do fim

export const projectPath = (projeto) => `/projetos/${slugify(projeto.title)}/`
