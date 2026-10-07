const body = document.body
const toggle = (open) => {
  body.classList.toggle('open', open)
  document.querySelectorAll('[data-explorer]').forEach((b) => b.setAttribute('aria-expanded', String(open)))
}
document.querySelectorAll('[data-explorer]').forEach((b) => b.addEventListener('click', () => toggle(true)))
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => toggle(false)))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false) })

const sel = document.getElementById('theme')
const apply = (t) => {
  document.documentElement.dataset.theme = t
  document.querySelectorAll('iframe').forEach((f) => {
    try { f.contentDocument.documentElement.dataset.theme = t } catch {}
  })
  sessionStorage.setItem('ws-theme', t)
}
sel.value = sessionStorage.getItem('ws-theme') || 'tokyo-night'
sel.addEventListener('change', () => apply(sel.value))
apply(sel.value)
document.querySelectorAll('iframe').forEach((f) => f.addEventListener('load', () => apply(sel.value)))
