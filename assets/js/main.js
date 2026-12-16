/**
* M.A.E.R – main script
* Originally based on: Lumia v4.10.0 by BootstrapMade.com (https://bootstrapmade.com/license/)
*/
(function() {
  "use strict";

  const select = (el, all = false) =>
    all ? [...document.querySelectorAll(el)] : document.querySelector(el)

  const normalizePath = (path) => path.replace(/\/index\.html$/, '/')
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /**
   * True when a link points to a section of the page currently displayed.
   * Prevents "index.html#about" from scrolling to a service page's own #about.
   */
  const isSamePageHash = (link) =>
    !!link.hash &&
    link.origin === window.location.origin &&
    normalizePath(link.pathname) === normalizePath(window.location.pathname) &&
    !!document.getElementById(link.hash.slice(1))

  const header = select('#header')
  const navbar = select('#navbar')
  const navbarToggle = select('.mobile-nav-toggle')
  const backtotop = select('.back-to-top')

  /**
   * Navbar active state (same-page links only), header shadow, back-to-top.
   * Batched with requestAnimationFrame so scrolling stays smooth on phones.
   */
  const navbarlinks = select('#navbar .scrollto', true).filter(isSamePageHash)
  const sections = navbarlinks.map(link => document.getElementById(link.hash.slice(1)))

  const update = () => {
    const y = window.scrollY
    if (header) header.classList.toggle('header-scrolled', y > 100)
    if (backtotop) backtotop.classList.toggle('active', y > 300)

    const position = y + (header ? header.offsetHeight : 0) + 80
    navbarlinks.forEach((link, i) => {
      const s = sections[i]
      const inSection = position >= s.offsetTop && position < s.offsetTop + s.offsetHeight
      link.classList.toggle('active', inSection)
      if (inSection) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }

  let ticking = false
  const onScroll = () => {
    if (ticking) return
    ticking = true
    window.requestAnimationFrame(() => { update(); ticking = false })
  }
  window.addEventListener('load', update)
  document.addEventListener('scroll', onScroll, { passive: true })
  update()

  /**
   * Smooth scroll with header offset
   */
  const scrollto = (hash) => {
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const offset = header ? header.offsetHeight : 0
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - offset,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    })
  }

  /**
   * Mobile nav
   */
  const setMobileNav = (open) => {
    if (!navbar || !navbarToggle) return
    navbar.classList.toggle('navbar-mobile', open)
    navbarToggle.classList.toggle('bi-list', !open)
    navbarToggle.classList.toggle('bi-x', open)
    navbarToggle.setAttribute('aria-expanded', open ? 'true' : 'false')
    navbarToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu')
    document.body.classList.toggle('mobile-nav-open', open)
  }

  if (navbar && navbarToggle) {
    navbarToggle.addEventListener('click', (e) => {
      e.stopPropagation()
      setMobileNav(!navbar.classList.contains('navbar-mobile'))
    })

    // Tap on the dark backdrop closes the menu
    navbar.addEventListener('click', (e) => {
      if (e.target === navbar && navbar.classList.contains('navbar-mobile')) setMobileNav(false)
    })

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navbar.classList.contains('navbar-mobile')) {
        setMobileNav(false)
        navbarToggle.focus()
      }
    })

    // Close the menu when one of its links is followed
    select('#navbar a', true).forEach(link => {
      link.addEventListener('click', () => {
        if (navbar.classList.contains('navbar-mobile')) setMobileNav(false)
      })
    })

    // Close it if the screen becomes wide (rotation, resize)
    window.matchMedia('(min-width: 992px)').addEventListener('change', (e) => {
      if (e.matches) setMobileNav(false)
    })
  }

  /**
   * Same-page links: scroll with offset
   */
  select('.scrollto', true).forEach(link => {
    link.addEventListener('click', (e) => {
      if (!isSamePageHash(link)) return
      e.preventDefault()
      scrollto(link.hash)
      history.replaceState(null, '', link.hash)
    })
  })

  window.addEventListener('load', () => {
    if (window.location.hash) scrollto(window.location.hash)
  })

  /**
   * Services: swipe carousel dots on phones
   */
  const track = select('.services-track')
  const dotsWrap = select('.services-dots')
  if (track && dotsWrap) {
    const cards = [...track.children]
    const dots = cards.map((card, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.setAttribute('aria-label', `Afficher le service ${i + 1} sur ${cards.length}`)
      b.addEventListener('click', () => {
        track.scrollTo({
          left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        })
      })
      dotsWrap.appendChild(b)
      return b
    })

    const setCurrent = (index) =>
      dots.forEach((d, i) => d.setAttribute('aria-current', i === index ? 'true' : 'false'))
    setCurrent(0)

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setCurrent(cards.indexOf(entry.target))
        })
      }, { root: track, threshold: 0.6 })
      cards.forEach(c => io.observe(c))
    }
  }

  /**
   * Gentle reveal of content blocks while scrolling
   */
  const revealTargets = select('.section-title, .feature-row > *, .about-row > *, .services-track, .partner, .cta-band, .contact .info', true)
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          obs.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    revealTargets.forEach(el => { el.classList.add('reveal'); io.observe(el) })
  }

  /**
   * Current year in footer
   */
  select('.current-year', true).forEach(el => {
    el.textContent = new Date().getFullYear()
  })

})()
