# Mes mots de passe

Gestionnaire de mots de passe personnel, **privé et chiffré sur l'appareil**.

- Aucun mot de passe n'est envoyé sur internet : ce dépôt ne contient que le code de l'application.
- Coffre chiffré dans le navigateur (AES-256-GCM, clé dérivée du mot de passe maître par PBKDF2-SHA-256, 600 000 itérations).
- Ouverture protégée par identifiant + mot de passe maître + code à 6 chiffres (TOTP) : Microsoft Authenticator / Google Authenticator (30 s) ou Aegis (toutes les heures).
- Code de secours en cas d'oubli du mot de passe maître ou de perte du téléphone.
- Identifiants, cartes bancaires, notes sécurisées, Wi-Fi, dossiers, favoris, recherche.
- Générateur de mots de passe et de phrases de passe, copie avec effacement automatique du presse-papiers.
- Santé des mots de passe : faibles, réutilisés, anciens, et vérification des fuites (service « Have I Been Pwned », méthode k-anonymat : seuls 5 caractères d'une empreinte SHA-1 sont envoyés).
- Import CSV depuis Chrome, Edge, Firefox, Bitwarden…
- Fonctionne hors ligne et s'installe comme une application (PWA) sur PC et téléphone.

## Transférer entre le PC et le téléphone

Réglages → « Télécharger le fichier chiffré », puis sur l'autre appareil : Réglages (ou écran d'accueil) → « Importer un fichier chiffré ». L'option « Fusionner » garde la version la plus récente de chaque élément.

## Contenu

- `index.html` : écrans et mise en page propres à l’appli
- `base.css` : style commun « Doux et nature » (couleurs, boutons, mode sombre, barre du bas sur téléphone)
- `ui.js` : réglages d’apparence (mode clair/sombre, taille du texte), appliqués dès l’ouverture
- `app.js` : logique, chiffrement, code de connexion
- `sw.js` : fonctionnement hors ligne
- `manifest.webmanifest`, `icons/` : installation comme application
- `vendor/qrcode.js` : génération du QR code (bibliothèque MIT de Kazuhiko Arase)
- `fonts/` : police DM Sans (licence SIL Open Font License)

## Nouveautés 1.1.0

- Nouveau look « Doux et nature » : beige, vert sauge, bleu ciel, terracotta et moutarde, police DM Sans, cartes arrondies, nouvelles icônes.
- Mode sombre et taille du texte réglables (Réglages → Apparence), ou bouton lune/soleil en haut.
- Sur téléphone : barre de navigation en bas avec un gros bouton « + » au centre ; les fenêtres s’ouvrent depuis le bas de l’écran.
- Accessibilité : boutons plus grands (44 px minimum), contrastes vérifiés, contour bien visible au clavier, lien « Aller au contenu ».
- Les données et le chiffrement ne changent pas : le coffre existant s’ouvre avec le même identifiant, le même mot de passe et le même code.

## Nouveautés 1.2.0 : synchronisation automatique entre appareils

- Réglages → **Synchronisation entre appareils** : une copie **chiffrée** du coffre est rangée dans un dépôt GitHub **privé** (par exemple `mes-donnees`). Le PC et le téléphone se mettent à jour tout seuls : à l’ouverture, après chaque modification et toutes les minutes.
- Seule la version chiffrée part sur GitHub : sans le mot de passe, personne ne peut la lire (ni GitHub, ni le créateur de l’appli).
- **Ajouter un appareil** : un QR code à viser avec l’appareil photo du nouvel appareil, puis mot de passe + code. La clé GitHub voyage chiffrée dans le lien.
- Fusion intelligente : chaque élément garde sa date de modification ; les suppressions sont reprises sur les autres appareils ; un changement de mot de passe ou d’appli de code s’applique partout.
- Hors ligne, l’appli marche normalement et rattrape la synchro dès que la connexion revient.
- Préparer GitHub (une seule fois) : un dépôt privé + une clé « fine-grained » limitée à ce dépôt, avec la seule permission **Contents : Read and write**. Mes comptes et Mes mots de passe peuvent partager le même dépôt et la même clé (deux fichiers différents).

## Nouveautés 1.3.0 : plus rapide et plus vivant
- **Copier le mot de passe en un geste** depuis la liste (icône à droite de chaque ligne), sans ouvrir la fiche. L’icône réagit quand c’est copié.
- **Touche « / »** (ordinateur) : va directement à la recherche.
- **Mouvements** : la liste et les fiches apparaissent en douceur, les fenêtres montent du bas (désactivés si l’appareil demande moins d’animations).
- Textes raccourcis.
