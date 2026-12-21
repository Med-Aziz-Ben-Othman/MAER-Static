(() => {
  'use strict'

  // ---------- Phone menu ----------
  const nav = document.getElementById('nav')
  const button = document.querySelector('.menu-btn')
  if (nav && button) {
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
  }

  const year = document.querySelector('.year')
  if (year) year.textContent = new Date().getFullYear()

  // ---------- Quote form (devis) ----------
  // Same form as the "devis" branch: Nom, Référence STEG (9 digits),
  // Email (optional), Téléphone (8 digits), Ville, Questions.
  // Sent by a Google Apps Script running in the company Gmail account
  // (google-apps-script/devis.gs): it emails the request to that inbox.
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby3E0SKcWUI9UjqMo80YTwc5DzJiDh4Z1HYHStsfqr-SwLJwqDVCQIwoxGKxegSEgrJ/exec'
  const COMPANY_EMAIL = 'ma.energie.renouvelable@gmail.com'
  const form = document.getElementById('devis-form')
  if (!form) return

  const status = document.getElementById('devis-status')
  const submit = form.querySelector('button[type="submit"]')
  const f = form.elements

  // Service pages link here as index.html?projet=agricole#devis: keep that
  // in a hidden field so the email says which page the visitor came from.
  const PROJECTS = { residentiel: 'Résidentiel', agricole: 'Agricole / pompage', commercial: 'Commercial' }
  const wanted = new URLSearchParams(location.search).get('projet')
  if (PROJECTS[wanted]) f.projet.value = PROJECTS[wanted]
  else f.projet.disabled = true // not sent when empty

  // Each rule returns true when the field is valid.
  const rules = {
    nom: (v) => v !== '',
    reference_steg: (v) => /^[0-9]{9}$/.test(v),
    email: (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), // optional
    telephone: (v) => /^[0-9]{8}$/.test(v),
    ville: (v) => v !== ''
  }
  const check = (name) => {
    const el = f[name]
    const v = el.value.trim()
    const ok = rules[name](v)
    if (v === '' && ok) el.removeAttribute('aria-invalid') // empty optional field: neutral
    else el.setAttribute('aria-invalid', String(!ok))
    return ok
  }

  // Digits only, cut to the max length, checked while typing.
  for (const name of ['reference_steg', 'telephone']) {
    const el = f[name]
    el.addEventListener('input', () => {
      el.value = el.value.replace(/[^0-9]/g, '').slice(0, el.maxLength)
      if (el.value === '') el.removeAttribute('aria-invalid')
      else check(name)
    })
  }
  for (const name of ['nom', 'email', 'ville']) {
    f[name].addEventListener('blur', () => check(name))
  }

  const show = (kind, html) => {
    status.className = 'form-status ' + kind
    status.innerHTML = html
    status.focus()
  }

  const mailtoLink = () =>
    'mailto:' + COMPANY_EMAIL +
    '?subject=' + encodeURIComponent('Demande de devis') +
    '&body=' + encodeURIComponent([
      'Nom : ' + f.nom.value.trim(),
      'Référence STEG : ' + f.reference_steg.value.trim(),
      'Email : ' + (f.email.value.trim() || '—'),
      'Téléphone : ' + f.telephone.value.trim(),
      'Ville : ' + f.ville.value.trim(),
      '',
      f.questions_additionnelles.value.trim()
    ].join('\n'))

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (f._gotcha.value) return // spam robot

    const bad = Object.keys(rules).filter((name) => !check(name))
    if (bad.length) {
      show('err', 'Merci de corriger les champs en rouge.')
      f[bad[0]].focus()
      return
    }

    submit.disabled = true
    const label = submit.textContent
    submit.textContent = 'Envoi en cours…'
    try {
      // Sent as a plain form post (no CORS preflight); the script answers {"ok":true}.
      const res = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form))
      })
      const json = await res.json()
      if (!json.ok) throw new Error('refused: ' + (json.errors || []).join(','))
      form.reset()
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'))
      if (PROJECTS[wanted]) f.projet.value = PROJECTS[wanted]
      show('ok', 'Merci&nbsp;! Votre demande a été envoyée avec succès. Nous vous contacterons bientôt.')
    } catch (err) {
      show('err', 'Une erreur s’est produite. Veuillez réessayer, <a href="' + mailtoLink().replace(/"/g, '&quot;') +
        '">envoyer la demande par email</a> ou nous appeler au <a href="tel:+21650705941">50 705 941</a>.')
    } finally {
      submit.disabled = false
      submit.textContent = label
    }
  })
})()
