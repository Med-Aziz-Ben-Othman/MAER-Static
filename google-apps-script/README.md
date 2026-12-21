# Formulaire de devis → Gmail (Google Apps Script)

The quote form on the site sends each request to `devis.gs`. The script runs in the
company Google account and emails the request to `ma.energie.renouvelable@gmail.com`.
It's free (about 100 emails/day) and needs no other hosting.

## Setup (once, about 5 minutes)

1. Sign in to Google with **ma.energie.renouvelable@gmail.com**.
2. Go to https://script.google.com → **Nouveau projet**.
3. Delete the code that is there, paste the whole contents of `devis.gs`, then click 💾 (Save).
   Name the project "Devis MAER".
4. Click **Déployer** → **Nouveau déploiement** → ⚙️ → **Application Web**.
   - Description: `Devis site`
   - Exécuter en tant que: **Moi**
   - Qui a accès: **Tout le monde**
5. Click **Déployer** → **Autoriser l'accès** → choose the account.
   Google shows "Google n'a pas validé cette application": click **Paramètres avancés** →
   **Accéder à Devis MAER (non sécurisé)** → **Autoriser**. This is normal for your own script.
6. Copy the **URL de l'application Web** (it ends in `/exec`).
7. In `assets/js/main.js`, paste it here:
   `const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/…/exec'`
8. Publish the site, send a test request, and check the Gmail inbox.

Check: opening the `/exec` URL in a browser should show `{"ok":true,...}`.

## If you change devis.gs later

Déployer → **Gérer les déploiements** → ✏️ → Version: **Nouvelle version** → Déployer.
The URL stays the same.
