import { addHeader } from './components/header.js'
import { addFooter } from './components/footer.js'

document.addEventListener('DOMContentLoaded', () => {
  addHeader()
  addFooter()
})

export const loadImages = (images) => {
  images.forEach(img => {
    // Imagens que já estão no HTML podem ter carregado antes deste código rodar
    if (img.complete && img.naturalWidth > 0) return
    img.classList.add('loading__img')
    img.addEventListener('load', (event) => {
      event.target.classList.remove('loading__img')
    })
  }) 
}
