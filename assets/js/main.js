/**
* Based on: Lumia - v4.10.0
* Template URL: https://bootstrapmade.com/lumia-bootstrap-business-template/
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/
(function() {
  "use strict";

  const select = (el, all = false) => {
    el = el.trim()
    return all ? [...document.querySelectorAll(el)] : document.querySelector(el)
  }

  const normalizePath = (path) => path.replace(/\/index\.html$/, '/')

  /**
   * True when a link points to a section of the page currently displayed.
   * Prevents "index.html#about" from scrolling to a service page's own #about.
   */
  const isSamePageHash = (link) =>
    link.hash &&
    link.origin === window.location.origin &&
    normalizePath(link.pathname) === normalizePath(window.location.pathname) &&
    !!document.getElementById(link.hash.slice(1))

  const header = select('#header')
  const navbar = select('#navbar')
  const navbarToggle = select('.mobile-nav-toggle')

  /**
   * Navbar links active state on scroll (same-page links only)
   */
  const navbarlinks = select('#navbar .scrollto', true).filter(isSamePageHash)
  const navbarlinksActive = () => {
    const position = window.scrollY + 200
    navbarlinks.forEach(link => {
      const section = document.getElementById(link.hash.slice(1))
      const inSection = position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)
      link.classList.toggle('active', inSection)
      if (inSection) {
        link.setAttribute('aria-current', 'location')
      } else {
        link.removeAttribute('aria-current')
      }
    })
  }

  /**
   * Header shadow + back to top button
   */
  const backtotop = select('.back-to-top')
  const onScroll = () => {
    if (header) header.classList.toggle('header-scrolled', window.scrollY > 100)
    if (backtotop) backtotop.classList.toggle('active', window.scrollY > 100)
    navbarlinksActive()
  }
  window.addEventListener('load', onScroll)
  document.addEventListener('scroll', onScroll, { passive: true })

  /**
   * Smooth scroll with header offset
   */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const scrollto = (hash) => {
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const offset = header ? header.offsetHeight : 0
    window.scrollTo({
      top: target.offsetTop - offset,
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

  if (navbarToggle) {
    navbarToggle.addEventListener('click', () => {
      setMobileNav(!navbar.classList.contains('navbar-mobile'))
    })
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navbar && navbar.classList.contains('navbar-mobile')) {
      setMobileNav(false)
      navbarToggle.focus()
    }
  })

  // Close the mobile menu when a link inside it is followed
  select('#navbar a', true).forEach(link => {
    link.addEventListener('click', () => {
      if (navbar.classList.contains('navbar-mobile')) setMobileNav(false)
    })
  })

  /**
   * Scroll with offset on links with a class name .scrollto
   */
  select('.scrollto', true).forEach(link => {
    link.addEventListener('click', (e) => {
      if (!isSamePageHash(link)) return
      e.preventDefault()
      scrollto(link.hash)
      history.replaceState(null, '', link.hash)
    })
  })

  /**
   * Scroll with offset on page load with hash links in the url
   */
  window.addEventListener('load', () => {
    if (window.location.hash) scrollto(window.location.hash)
  })

  /**
   * Services slider
   */
  if (typeof Swiper !== 'undefined' && select('.testimonials-slider')) {
    new Swiper('.testimonials-slider', {
      speed: 600,
      loop: true,
      autoplay: prefersReducedMotion ? false : {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      slidesPerView: 'auto',
      pagination: {
        el: '.swiper-pagination',
        type: 'bullets',
        clickable: true
      },
      a11y: {
        prevSlideMessage: 'Service précédent',
        nextSlideMessage: 'Service suivant',
        paginationBulletMessage: 'Aller au service {{index}}'
      },
      breakpoints: {
        320: {
          slidesPerView: 1,
          spaceBetween: 20
        },
        768: {
          slidesPerView: 2,
          spaceBetween: 20
        },
        1200: {
          slidesPerView: 3,
          spaceBetween: 20
        }
      }
    })
  }

  /**
   * Current year in footer
   */
  select('.current-year', true).forEach(el => {
    el.textContent = new Date().getFullYear()
  })

})()
