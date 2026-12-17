// HTML interno do popup de um projeto ou publicação.
// Usado no navegador (popup.js) e no script que gera as páginas dos projetos
// (scripts/gerar-paginas-projetos.mjs), por isso este arquivo não importa nada.
// titleTag: 'p' no popup aberto pelo clique; 'h1' nas páginas geradas, onde o título é o assunto da página.
export const popupContentHTML = (selectedProject, titleTag = 'p') => {
  const closableTag = 'closable'
  const imagePrincipal = selectedProject.imagesPaths[0]

  const imagesTagHtml = selectedProject.imagesPaths.slice(1).map(path =>
    `<img class="popup__img" src="/assets/${path}" width="300" height="300" opentozoom loading="lazy" alt="${selectedProject.title}">`)
  .join('')

  return `
    <div class="popup__content">
      <button class="popup__close" ${closableTag}="true" aria-label="Fechar popup">✕</button>
      <div class="popup__container">
        <${titleTag} class="popup__title">${selectedProject.title}</${titleTag}>

        <details class="collapse collapse--mobile" open>
          <summary class="collapse__summary"></summary>

          <div class="collapse__content">
            <div class="collapse__inner">
              <div class="popup__descricao">${selectedProject.description}</div>
            </div>
          </div>
        </details>

        <div class="popup__descricao collapse--desktop">${selectedProject.description}</div>

        <p class="popup__data">${selectedProject.date}</p>
      </div>

      <div class="popup__portfolio g-gap">
        <img class="popup__img popup__img--thumb" width="600" height="400" opentozoom src="/assets/${imagePrincipal}" loading="lazy" alt="${selectedProject.title}">

        <div class="popup__grid g-gap">
          ${imagesTagHtml}
        </div>
      </div>
    </div>
  `
}
