import { openPopup } from '../components/popup.js'
import { projectPath, slugify } from './slug.js'

const tituloPaginaProjetos = 'STUCHI & LEITE - Projetos'

// /projetos.html e as páginas de cada projeto (/projetos/<slug>/)
const estaEmProjetos = () => location.pathname.startsWith('/projetos')
const estaEmPublicacoes = () => location.pathname.includes('publicacoes')

// Abre o popup indicado pelo hash do endereço.
// Em Projetos isso só acontece com links antigos (/projetos.html#nome-do-projeto),
// que passam a mostrar o endereço novo (/projetos/nome-do-projeto/).
export const verififyHashToOpenPopup = (data) => {
  let hash = location.hash.slice(1)
  try { hash = decodeURIComponent(hash) } catch {}

  if (!hash) return // Se não tiver hash, não continua

  const selectedProject = data.find(obj => {
    return obj.title != '' && (formatText(obj.title) === hash || slugify(obj.title) === hash)
  })

  if(selectedProject === undefined) return // Se não encontrar o projeto, não continua

  if (estaEmProjetos()) history.replaceState(null, '', projectPath(selectedProject))

  const projetoId = Number(selectedProject.id)

  openPopup(data, projetoId)
}

export const updateUrlOnOpenPopup = (selectedProject) => {
  if (estaEmPublicacoes()) {
    window.location.hash = formatText(selectedProject.title)
    return
  }

  if (!estaEmProjetos()) return

  const path = projectPath(selectedProject)
  if (location.pathname !== path) history.pushState(null, '', path)
  document.title = `${selectedProject.title} | STUCHI & LEITE`
}

export const resetUrlOnClosePopup = () => {
  if (estaEmProjetos()) {
    history.replaceState(null, '', '/projetos.html')
    document.title = tituloPaginaProjetos
    return
  }

  history.replaceState(null, null, window.location.pathname + window.location.search)
}

const formatText = (string) => string.normalize("NFD")
  .replace(/[̀-ͯ]/g, "") // remove acentos
  .toLowerCase()
  .replace(/\s+/g, "-"); // espaço -> hífen
