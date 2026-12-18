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

  // ---------- Quote form ----------
  // Sent with Web3Forms (https://web3forms.com): the email goes to the address
  // that created the access key. Put the key in the hidden "access_key" field
  // in index.html. Until a real key is there, the form opens the visitor's
  // email app with the request already written, so nothing is lost.
  const COMPANY_EMAIL = 'ma.energie.renouvelable@gmail.com'
  const form = document.getElementById('devis-form')
  if (!form) return

  const status = document.getElementById('devis-status')
  const submit = form.querySelector('button[type="submit"]')
  const projet = form.elements.projet

  // Preselect the project type from service pages: index.html?projet=agricole#devis
  const wanted = new URLSearchParams(location.search).get('projet')
  if (wanted && [...projet.options].some((o) => o.value === wanted)) projet.value = wanted

  const show = (kind, html) => {
    status.className = 'form-status ' + kind
    status.innerHTML = html
    status.focus()
  }

  const projectLabel = () => projet.options[projet.selectedIndex].text

  const summary = () => {
    const f = form.elements
    return [
      'Nom : ' + f.nom.value.trim(),
      'Téléphone : ' + f.telephone.value.trim(),
      'Email : ' + (f.email.value.trim() || '—'),
      'Ville : ' + (f.ville.value.trim() || '—'),
      'Projet : ' + projectLabel(),
      'Facture STEG / consommation : ' + (f.facture.value.trim() || '—'),
      '',
      'Message :',
      f.message.value.trim() || '—'
    ].join('\n')
  }

  const mailtoLink = () =>
    'mailto:' + COMPANY_EMAIL +
    '?subject=' + encodeURIComponent('Demande de devis – ' + projectLabel()) +
    '&body=' + encodeURIComponent(summary())

  const validate = () => {
    let first = null
    for (const name of ['nom', 'telephone', 'projet']) {
      const el = form.elements[name]
      let ok = el.value.trim() !== ''
      if (name === 'telephone') ok = el.value.replace(/[^\d]/g, '').length >= 8
      el.setAttribute('aria-invalid', String(!ok))
      if (!ok && !first) first = el
    }
    const email = form.elements.email
    const emailOk = email.value.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
    email.setAttribute('aria-invalid', String(!emailOk))
    if (!emailOk && !first) first = email
    return first
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (form.elements.botcheck.checked) return // spam robot

    const invalid = validate()
    if (invalid) {
      show('err', 'Merci de renseigner votre nom et un numéro de téléphone valide.')
      invalid.focus()
      return
    }

    const key = form.elements.access_key.value
    if (!key || key.startsWith('VOTRE')) {
      // No key yet: hand the request to the visitor's email app.
      location.href = mailtoLink()
      show('ok', 'Votre application email s’est ouverte avec votre demande : il ne reste qu’à l’envoyer. ' +
        'Vous pouvez aussi nous appeler au <a href="tel:+21650705941">50 705 941</a>.')
      return
    }

    const f = form.elements
    const data = {
      access_key: key,
      subject: 'Nouvelle demande de devis – ' + projectLabel() + ' – ' + f.nom.value.trim(),
      from_name: 'Site maerenergy.com',
      nom: f.nom.value.trim(),
      telephone: f.telephone.value.trim(),
      email: f.email.value.trim() || 'non renseigné',
      ville: f.ville.value.trim() || 'non renseignée',
      projet: projectLabel(),
      facture_steg: f.facture.value.trim() || 'non renseignée',
      message: f.message.value.trim() || '—',
      botcheck: ''
    }
    if (f.email.value.trim()) data.replyto = f.email.value.trim()

    submit.disabled = true
    const label = submit.textContent
    submit.textContent = 'Envoi en cours…'
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) throw new Error(json.message || res.status)
      form.reset()
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'))
      show('ok', 'Merci&nbsp;! Votre demande a bien été envoyée. Nous vous rappelons rapidement.')
    } catch (err) {
      show('err', 'L’envoi n’a pas fonctionné. <a href="' + mailtoLink().replace(/"/g, '&quot;') +
        '">Envoyer la demande par email</a> ou appelez-nous au <a href="tel:+21650705941">50 705 941</a>.')
    } finally {
      submit.disabled = false
      submit.textContent = label
    }
  })
})()
