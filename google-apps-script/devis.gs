/**
 * M.A.E.R – quote requests (devis) from maerenergy.com
 *
 * Receives the form from the website and emails it to the Gmail account
 * that deploys this script. Setup: see google-apps-script/README.md
 */

const TO = 'ma.energie.renouvelable@gmail.com'

function doPost(e) {
  const p = (e && e.parameter) || {}
  const v = (name) => String(p[name] || '').trim()

  // Spam robot filled the hidden field: pretend it worked, send nothing.
  if (v('_gotcha')) return reply({ ok: true })

  // Same rules as the website.
  const errors = []
  if (!v('nom')) errors.push('nom')
  if (!/^[0-9]{9}$/.test(v('reference_steg'))) errors.push('reference_steg')
  if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) errors.push('email')
  if (!/^[0-9]{8}$/.test(v('telephone'))) errors.push('telephone')
  if (!v('ville')) errors.push('ville')
  if (errors.length) return reply({ ok: false, errors: errors })

  const lines = [
    'Nouvelle demande de devis depuis le site maerenergy.com',
    '',
    'Nom : ' + v('nom'),
    'Référence STEG : ' + v('reference_steg'),
    'Téléphone : ' + v('telephone'),
    'Email : ' + (v('email') || 'non renseigné'),
    'Ville : ' + v('ville')
  ]
  if (v('projet')) lines.push('Page d’origine : ' + v('projet'))
  lines.push('', 'Questions / commentaires :', v('questions_additionnelles') || '—')

  const mail = {
    to: TO,
    subject: 'Nouvelle demande de devis – ' + v('nom') + ' – ' + v('ville'),
    body: lines.join('\n'),
    name: 'Site M.A.E.R'
  }
  if (v('email')) mail.replyTo = v('email') // "Répondre" writes to the client

  MailApp.sendEmail(mail)
  return reply({ ok: true })
}

// Opening the URL in a browser shows this: handy to check the deployment.
function doGet() {
  return reply({ ok: true, info: 'Formulaire de devis M.A.E.R actif.' })
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
}
