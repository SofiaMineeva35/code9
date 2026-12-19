import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/services.css'

import './menu'

const mobile = matchMedia('(max-width: 740px)')
const gallery = document.querySelector('.directions')
const slides = [...gallery.children]
const [prev, next] = document.querySelectorAll('.controls button')
let current = 0

function show(index) {
  current = (index + slides.length) % slides.length
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', mobile.matches && i === current)
    slide.inert = mobile.matches && i !== current
  })
  document.querySelector('output').textContent = '0' + (current + 1) + ' / 0' + slides.length
}
show(0)
mobile.onchange = () => show(current)
prev.onclick = () => show(current - 1)
next.onclick = () => show(current + 1)
slides.forEach(slide => {
  slide.onpointerenter = event => {
    if (!mobile.matches && event.pointerType === 'mouse') slide.classList.add('active')
  }
  slide.onpointerleave = () => {
    if (!mobile.matches) slide.classList.remove('active')
  }
})
gallery.onkeydown = event => {
  if (!mobile.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
  show(current + (event.key === 'ArrowLeft' ? -1 : 1))
  slides[current].focus({preventScroll:true})
}
let startX
gallery.onpointerdown = event => {
  if (mobile.matches && event.isPrimary) startX = event.clientX
}
gallery.onpointercancel = () => { startX = undefined }
gallery.onpointerup = event => {
  const distance = event.clientX - startX
  startX = undefined
  if (mobile.matches && Math.abs(distance) > 45) {
    show(current + (distance < 0 ? 1 : -1))
  }
}

// Hold the outgoing project while the next section wipes over it.
const panels = [...document.querySelectorAll('.service')]
const motion = matchMedia('(min-width: 741px) and (prefers-reduced-motion: no-preference)')
const header = document.querySelector('header')
let frame = 0

function renderPanels() {
  frame = 0
  const top = header.offsetHeight
  const bounds = panels.map(panel => panel.getBoundingClientRect())
  panels.forEach((panel, i) => {
    const rect = bounds[i]
    const pin = Math.min(top, window.innerHeight - rect.height)
    const offset = Math.max(0, Math.min(pin - rect.top, rect.height))
    const content = panel.querySelector('.panel')
    const value = offset + 'px'
    if (content.style.getPropertyValue('--hold') !== value) {
      content.style.setProperty('--hold', value)
    }
  })
}

function schedulePanels() {
  if (motion.matches && !frame) frame = requestAnimationFrame(renderPanels)
}

const resizePanels = new ResizeObserver(schedulePanels)
function syncMotion() {
  resizePanels.disconnect()
  window.removeEventListener('scroll', schedulePanels)
  if (motion.matches) {
    window.addEventListener('scroll', schedulePanels, {passive:true})
    panels.forEach(panel => resizePanels.observe(panel))
    resizePanels.observe(document.querySelector('.intro'))
    schedulePanels()
  }
}
motion.addEventListener('change', syncMotion)
window.addEventListener('resize', schedulePanels)
syncMotion()
