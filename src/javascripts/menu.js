import './site-motion'
const menu = document.querySelector('#menu')
const toggle = document.querySelector('.bar button')
const narrow = matchMedia('(max-width: 1020px)')
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню')
}
toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false)
})
narrow.onchange = () => setMenu(false)


// Keep presentation mode on local site navigation only.
import {demo} from './enquiry-mode'
if (demo) {
  function preserveMode(link) {
    if (!link || !/^[\w-]+\.html(?:[?#]|$)/.test(link.getAttribute('href'))) return
    const url=new URL(link.href)
    url.searchParams.set('demo',demo)
    link.href=url.href
  }
  document.querySelectorAll('a[href]').forEach(preserveMode)
  document.addEventListener('click',e=>preserveMode(e.target.closest('a[href]')),true)
}

// Move only the tab strip, keeping the page at the same reading position.
document.addEventListener('click', event => {
  const tab = event.target.closest('.choices button')
  if (!tab) return
  const strip = tab.parentElement
  if (strip.scrollWidth > strip.clientWidth) {
    strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2
  }
})
