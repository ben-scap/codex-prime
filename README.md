# Codex Prime

Site web statique prêt à être publié avec **GitHub Pages**.

## Contenu

- `index.html` — page d'accueil autonome, sans dépendance externe.
- `.nojekyll` — permet à GitHub Pages de servir directement les fichiers statiques.

## Publication avec GitHub Pages

1. Ouvrir **Settings → Pages** dans le dépôt.
2. Dans **Build and deployment**, choisir **Deploy from a branch**.
3. Sélectionner la branche `main` et le dossier `/(root)`.
4. Enregistrer.

Le site sera ensuite disponible à l'adresse :

`https://ben-scap.github.io/codex-prime/`

## Développement local

Ouvrir simplement `index.html` dans un navigateur, ou lancer un serveur statique local :

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.


## Traceurs

### Préférences de consentement

- Le panneau utilise le stockage local du navigateur (localStorage, clé codex-prime-consentement) pour mémoriser la version 2026-12-07, la date du choix, son expiration et les réponses aux deux usages.
- Cette entrée est strictement nécessaire à la mémorisation du choix. Elle expire au plus tard six mois après son enregistrement ; une version différente ou une date expirée déclenche une nouvelle demande.
- Aucun cookie n'est créé par le panneau.

### Usages optionnels

- **Statistiques (outil : à préciser)** : aucun fournisseur de statistiques tiers n'est identifié dans les fichiers du dépôt examinés. Le chargeur CodexPrimeConsent.loadStatisticsScript(...) refuse tout chargement tant que le consentement « statistics » n'est pas à « oui ». Ne pas intégrer de balise statistique autonome.
- **Vidéos et contenus intégrés (YouTube, cartes)** : les emplacements data-consent-video et data-consent-map restent des boutons/espaces réservés. Une iframe HTTPS n'est créée qu'après accord « video » et clic du visiteur.

### Autres connexions repérées dans le code

- La page outils.html interroge l'API fonctionnelle de CODEX-PRIME sur codex-prime-api.toupe-benoit.workers.dev pour afficher les fiches et commentaires. Cette connexion est nécessaire au fonctionnement de la page et n'est pas un outil de mesure d'audience.
- Les liens externes ne contactent leur destination qu'après un clic.
- L'infographie précédemment chargée depuis formations.mehdiguiraud.com est désormais un lien manuel : son image n'est pas chargée automatiquement.

**Limite de l'inventaire :** le code du site permet d'identifier les ressources intégrées, mais pas les éventuels journaux techniques côté hébergeur/API ni les traitements internes des services tiers après ouverture volontaire d'un lien.
