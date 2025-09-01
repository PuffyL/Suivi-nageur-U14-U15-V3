# Suivi Nageur — PWA + Google Sheets

Ce paquet contient une application web (PWA) pour saisir le suivi des nageurs et un backend Google Apps Script qui enregistre chaque envoi dans un Google Sheets, onglet **Données** (structure compatible avec votre `Template_Suivi_Nageurs_U14_U15.xlsx`).

## Contenu
- `index.html`, `styles.css`, `script.js` — l'interface (PWA)
- `sw.js`, `manifest.webmanifest` — hors-ligne et manifest
- `Code.gs` — backend Apps Script
- `icons/icon-192.png`, `icons/icon-512.png` — icônes (à ajouter si besoin)

## Mise en place (5 étapes)
1. **Créez un Google Sheets** avec un onglet `Données` dont les en-têtes sont :  
   `Timestamp | Nom | Équipe | Date | Type séance | Durée (min) | RPE | Charge | Sommeil (h) | Fatigue (0-5) | Courbatures (0-5) | Stress (0-5) | Humeur (0-5) | Score bien-être (%) | Douleurs | Commentaires`

2. **Apps Script (backend)**  
   - Ouvrez `Extensions → Apps Script` depuis le Sheets (ou script autonome).  
   - Collez le contenu de **Code.gs**. Si vous n’êtes pas dans un script lié au classeur, renseignez `SPREADSHEET_ID`.  
   - **Déployez** : `Déployer → Déployer en tant que application Web`  
     - Exécuter en tant que : *Moi*  
     - Qui a accès : *Tout le monde ayant le lien*  
   - Copiez l’URL de la Web App.

3. **Insérez l’URL dans le frontend**  
   - Dans **script.js**, remplacez `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` par l’URL copiée.

4. **Hébergez la PWA**  
   - Déposez ces fichiers (au minimum `index.html`, `styles.css`, `script.js`, `sw.js`, `manifest.webmanifest`) sur un hébergement statique (GitHub Pages, Netlify, Vercel, ou votre serveur).

5. **Testez**  
   - Ouvrez la page, remplissez le formulaire, puis vérifiez que la ligne apparaît dans l’onglet `Données` du Sheets.

## Notes
- Le **Score bien‑être** est calculé sur 100 à partir : sommeil ramené sur 8h (pondéré /5), plus (5‑fatigue), (5‑courbatures), (5‑stress) et l’humeur. Formule simple, modifiable au besoin.
- La **Charge** = `RPE × Durée (min)`.
- Vous pouvez restreindre les origines CORS dans `CONFIG.ALLOW_ORIGINS` du `Code.gs`.
- Pour l’installation sur mobile, utilisez le menu du navigateur → *Ajouter à l’écran d’accueil*.

Bon entraînement ! 🏊‍♂️
