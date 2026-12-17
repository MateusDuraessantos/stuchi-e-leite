import { loadImages } from '../main.js'
import { attributesNames } from '../constants/constants.js'
import { updateUrlOnOpenPopup, resetUrlOnClosePopup } from '../communs/urls.js'
import { popupContentHTML } from './popup_template.js'

export const openPopup = (datas, event) => {
  const projetoId = typeof event === 'number' ? event : Number(event.currentTarget.getAttribute(attributesNames.projectId))
  const selectedProject = datas.find(obj => obj.id === projetoId)

  if (!selectedProject) return

  updateUrlOnOpenPopup(selectedProject)

  const popup = document.createElement('div')
  popup.classList.add('popup', 'slowFade--open')
  popup.id = 'popupcontent'
  popup.setAttribute('closable', 'true')
  popup.innerHTML = popupContentHTML(selectedProject)

  document.body.append(popup)

  setupPopup(popup)
}

// Liga fechar, zoom e gestos a um popup que já está na página: o criado pelo openPopup
// ou o que já vem escrito no HTML das páginas geradas de cada projeto (/projetos/<slug>/).
export const setupPopup = (popup) => {
  const closableTag = 'closable'
  const zoom_popupHtml = `
    <button class="popup__close popup__close--zoom" zoom_close aria-label="Fechar popup de inspeção da imagem">✕</button>
    <img class="popup__zoom--img" loading="lazy" alt="">
  `

  loadImages(popup.querySelectorAll('img'))

  // ===== METHODS =====
  const zoom_open = (event) => {
    const pathImg = event.currentTarget.getAttribute('src')
    const temp = document.createElement('div')
    temp.classList.add('popup__zoom', 'slowFade--open')
    temp.id = 'zoom'
    temp.innerHTML = zoom_popupHtml
    temp.querySelector('img').setAttribute('src', pathImg)
    popup.appendChild(temp)
    const closeBtn = document.querySelector('[zoom_close]')
    closeBtn.addEventListener('click', zoom_close)
    addDragAndDrop()
    addTouchGestures()
  }

  const removeZoom = () => {
    const zoom = document.getElementById('zoom')
    if (!zoom || zoom.classList.contains('slowFade--close')) return
    zoom.classList.add('slowFade--close')
    setTimeout(() => zoom.remove(), 1000)
  }

  const zoom_close = (event) => {
    if (event.target.getAttribute('zoom_close') != null) removeZoom()
  }

  const closePopup = (event) => {
    document.body.style.overflow = ''
    if (event == undefined || Boolean(event?.target.getAttribute(closableTag))) {
      document.removeEventListener('keydown', closeOnEsc)
      resetUrlOnClosePopup()
      popup.classList.remove('slowFade--open')
      popup.classList.add('slowFade--close')
      setTimeout(() => popup.remove(), 1000)
    }
  }

  const closeOnEsc = (event) => { if (event.key === 'Escape' || event.key === 'Esc') closePopup() }

  const addDragAndDrop = () => {
    const zoomContainer = document.getElementById('zoom')
    const zoomImg = zoomContainer.querySelector('img')

    let isDragging = false
    let startX = 0
    let startY = 0
    let translateX = 0
    let translateY = 0
    let scale = 1
    function applyTransform() {
      zoomImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`
    }

    zoomContainer.addEventListener('mousedown', (e) => {
      isDragging = true
      startX = e.clientX
      startY = e.clientY
      zoomImg.style.cursor = 'grabbing'
      e.preventDefault()
    })

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return

      const dx = e.clientX - startX
      const dy = e.clientY - startY

      zoomImg.style.transform = `translate(${translateX + dx}px, ${translateY + dy}px) scale(${scale})`
    })

    document.addEventListener('mouseup', (e) => {
      if (!isDragging) return
      isDragging = false
      zoomImg.style.cursor = 'grab'

      const dx = e.clientX - startX
      const dy = e.clientY - startY
      if(scale != 1) translateX += dx
      translateY += dy
      applyTransform()
    })

    zoomContainer.addEventListener('wheel', (e) => {
      const step = 0.2
      if (e.deltaY < 0) scale += step
      else if (e.deltaY > 0) scale -= step
      if (scale < 1) scale = 1
      if (scale > 5) scale = 5
      if (scale === 1) {
        translateX = 0
        translateY = 0
      }
      applyTransform()
    }, { passive: true })

  }

  // Gestos de toque (celular): pinça para ampliar, arrastar com um dedo,
  // toque duplo para ampliar/restaurar e deslizar para baixo para fechar.
  const addTouchGestures = () => {
    const zoomContainer = document.getElementById('zoom')
    const zoomImg = zoomContainer.querySelector('img')

    const MIN_SCALE = 1
    const MAX_SCALE = 5
    const DOUBLE_TAP_SCALE = 2.5
    const DOUBLE_TAP_DELAY = 300
    const TAP_MAX_MOVE = 10
    const SWIPE_CLOSE_DISTANCE = 120

    let scale = 1
    let tx = 0
    let ty = 0

    // estado do gesto atual
    let mode = null // 'pan' | 'pinch' | 'swipe'
    let startScale = 1
    let startTx = 0
    let startTy = 0
    let startDist = 0
    let startMid = { x: 0, y: 0 }
    let startPoint = { x: 0, y: 0 }
    let startTime = 0
    let moved = false
    let swipeDy = 0
    let lastTap = { time: 0, x: 0, y: 0 }

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

    // ponto relativo ao centro do container (origem do transform)
    const toLocal = (clientX, clientY) => {
      const rect = zoomContainer.getBoundingClientRect()
      return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
    }

    const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    const midpoint = (a, b) => toLocal((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)

    // limite de deslocamento para a imagem não sair da tela
    const getBounds = (s) => {
      const cw = zoomContainer.clientWidth
      const ch = zoomContainer.clientHeight
      const nw = zoomImg.naturalWidth || cw
      const nh = zoomImg.naturalHeight || ch
      const fit = Math.min(cw / nw, ch / nh)
      const w = nw * fit * s
      const h = nh * fit * s
      return { x: Math.max(0, (w - cw) / 2), y: Math.max(0, (h - ch) / 2) }
    }

    const render = (animate = false) => {
      zoomImg.style.transition = animate ? 'transform .25s ease-out' : 'none'
      zoomImg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
    }

    const setBackdrop = (opacity, animate = false) => {
      zoomContainer.style.transition = animate ? 'background-color .25s ease-out' : 'none'
      zoomContainer.style.backgroundColor = opacity >= 1 ? '' : `rgba(255, 255, 255, ${opacity})`
    }

    const settle = () => {
      scale = clamp(scale, MIN_SCALE, MAX_SCALE)
      if (scale === MIN_SCALE) {
        tx = 0
        ty = 0
      } else {
        const bounds = getBounds(scale)
        tx = clamp(tx, -bounds.x, bounds.x)
        ty = clamp(ty, -bounds.y, bounds.y)
      }
      render(true)
    }

    // amplia mantendo fixo o ponto 'focus' sob o dedo
    const zoomAt = (focus, newScale) => {
      tx = focus.x - (focus.x - tx) * (newScale / scale)
      ty = focus.y - (focus.y - ty) * (newScale / scale)
      scale = newScale
    }

    const startPinch = (touches) => {
      mode = 'pinch'
      startScale = scale
      startTx = tx
      startTy = ty
      startDist = distance(touches[0], touches[1]) || 1
      startMid = midpoint(touches[0], touches[1])
    }

    const startSingle = (touch) => {
      mode = scale > MIN_SCALE ? 'pan' : 'swipe'
      startTx = tx
      startTy = ty
      startPoint = { x: touch.clientX, y: touch.clientY }
      swipeDy = 0
    }

    zoomContainer.addEventListener('touchstart', (e) => {
      if (e.target.closest('[zoom_close]')) return
      e.preventDefault()

      if (e.touches.length >= 2) {
        // segundo dedo chegou durante o "deslizar para fechar": desfaz o deslize
        if (mode === 'swipe') {
          ty = 0
          setBackdrop(1)
        }
        moved = true
        startPinch(e.touches)
      } else {
        moved = false
        startTime = Date.now()
        startSingle(e.touches[0])
      }
    }, { passive: false })

    zoomContainer.addEventListener('touchmove', (e) => {
      if (!mode) return
      e.preventDefault()
      if (mode === 'idle') return

      if (mode === 'pinch' && e.touches.length >= 2) {
        const dist = distance(e.touches[0], e.touches[1])
        const mid = midpoint(e.touches[0], e.touches[1])
        // permite um leve "elástico" abaixo de 1x, que volta ao soltar
        const newScale = clamp(startScale * (dist / startDist), MIN_SCALE * 0.8, MAX_SCALE * 1.2)
        tx = mid.x - (startMid.x - startTx) * (newScale / startScale)
        ty = mid.y - (startMid.y - startTy) * (newScale / startScale)
        scale = newScale
        render()
        return
      }

      const touch = e.touches[0]
      const dx = touch.clientX - startPoint.x
      const dy = touch.clientY - startPoint.y
      if (Math.hypot(dx, dy) > TAP_MAX_MOVE) moved = true

      if (mode === 'pan') {
        const bounds = getBounds(scale)
        tx = clamp(startTx + dx, -bounds.x, bounds.x)
        ty = clamp(startTy + dy, -bounds.y, bounds.y)
        render()
      } else if (mode === 'swipe' && moved) {
        swipeDy = dy
        ty = dy
        render()
        setBackdrop(1 - Math.min(Math.abs(dy) / (zoomContainer.clientHeight * 0.6), 0.7))
      }
    }, { passive: false })

    const onTouchEnd = (e) => {
      if (!mode) return

      // tirou um dedo da pinça: se ainda estiver ampliada, continua arrastando
      // com o dedo que ficou; senão ignora até soltar (evita fechar sem querer)
      if (mode === 'pinch' && e.touches.length === 1) {
        settle()
        if (scale > MIN_SCALE) startSingle(e.touches[0])
        else mode = 'idle'
        return
      }
      if (e.touches.length > 0) return

      const endedMode = mode
      mode = null

      if (endedMode === 'swipe' && moved) {
        if (Math.abs(swipeDy) > SWIPE_CLOSE_DISTANCE) {
          removeZoom()
        } else {
          ty = 0
          render(true)
          setBackdrop(1, true)
        }
        return
      }

      if (!moved && Date.now() - startTime < DOUBLE_TAP_DELAY) {
        const now = Date.now()
        const isDoubleTap = now - lastTap.time < DOUBLE_TAP_DELAY &&
          Math.hypot(startPoint.x - lastTap.x, startPoint.y - lastTap.y) < 40

        if (isDoubleTap) {
          lastTap.time = 0
          if (scale > MIN_SCALE) {
            scale = MIN_SCALE
          } else {
            zoomAt(toLocal(startPoint.x, startPoint.y), DOUBLE_TAP_SCALE)
          }
          settle()
          return
        }
        lastTap = { time: now, x: startPoint.x, y: startPoint.y }
      }

      settle()
    }

    zoomContainer.addEventListener('touchend', onTouchEnd)
    zoomContainer.addEventListener('touchcancel', onTouchEnd)
    // Safari iOS: impede o zoom nativo da página durante a pinça
    zoomContainer.addEventListener('gesturestart', (e) => e.preventDefault())
  }

  // ====== ON MOUNTED ======
  document.querySelectorAll('[opentozoom]').forEach(obj => obj.addEventListener('click', zoom_open))
  document.addEventListener('keydown', closeOnEsc)
  popup.addEventListener('click', closePopup)
}
