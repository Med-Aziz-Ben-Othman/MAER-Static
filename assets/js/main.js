(() => {
  'use strict'

  // Phone menu
  const nav = document.getElementById('nav')
  const button = document.querySelector('.menu-btn')
  const setMenu = (open) => {
    nav.classList.toggle('open', open)
    button.setAttribute('aria-expanded', String(open))
    button.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu')
  }
  const isOpen = () => nav.classList.contains('open')

  button.addEventListener('click', () => setMenu(!isOpen()))
  document.addEventListener('click', (e) => {
    if (isOpen() && (!e.target.closest('.header') || e.target.closest('#nav a'))) setMenu(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setMenu(false); button.focus() }
  })

  // Highlight the section being read (links to sections of this page only)
  const links = [...nav.querySelectorAll('a[href^="#"]')]
  if (links.length > 1 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e) => {
        links.forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id))
      })
    }, { rootMargin: '-45% 0px -50% 0px' })
    links.forEach((a) => observer.observe(document.querySelector(a.hash)))
  }

  document.querySelector('.year').textContent = new Date().getFullYear()
})()
