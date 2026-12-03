# Step EPS – Carnet élève (PWA)
Dépôt indépendant : publier à la racine (Settings → Pages → `main` / racine).
Échange : l'élève exporte `Step_NOM_Prenom_Classe.csv` et le transmet à l'enseignant. Données locales uniquement.

## Séances imposées (v1.2)
L'enseignant crée la séance dans Step_EPS_Prof et affiche un QR code (lien `…/Step_EPS_Eleve/#s=…`). L'élève le lit avec le lecteur intégré ou l'appareil photo, suit le chronomètre séquencé, puis montre son « QR pour le prof » (lien `…/Step_EPS_Prof/#r=…`) ou envoie son fichier .xlsx / .json / .csv.
Bibliothèques incluses (js/vendor) : qrcode-generator (MIT), jsQR (Apache 2.0).

## Enchaînements (v1.3)
Onglet « Enchaînement » : répertoire des pas dans `js/pas.js` (d'après le document « Les différents pas en STEP », schémas dans `img/pas/`), composition de blocs de 32 temps (5 blocs max) dans `js/enchainement.js`. Fichiers échangés : `Bloc_….json` et `Enchainement_….json` (type `bloc` / `enchainement`).
