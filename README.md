# KŌRA STUDIO — Atelier Mode VueJS 3 & Bootstrap 5

Mini-Projet **Atelier Framework Côté Client (DSI2 — ISET-Bizerte)**.

## Structure du projet
- `index.html` : Structure HTML5 + Bootstrap 5 + montage de l'application Vue 3 (`#app`)
- `css/style.css` : Charte graphique éditoriale (mode clair & mode nocturne) et design responsif
- `js/catalog.js` : Catalogue de 20 vêtements classés en **5 catégories** (`Streetwear & Sport`, `Maille & Cardigans`, `Blazers & Hauts`, `Robes & Soirée`, `Jeans & Jupes`)
- `js/components/` : 11 composants modulaires Vue 3 (`KoraLogo`, `AppHeader`, `CategoryShelf`, `GarmentCard`, `OutfitStudio`, `GarmentModal`, `AddPieceModal`, `CartDrawer`, `RunwayModal`, `SpotlightSearch`, `AppToast`)
- `js/app.js` : Application principale (`data`, `computed`, `watch`, `methods`, directive `v-reveal`, persistance `localStorage`)
- `vendor/` : `vue.global.prod.js` & `bootstrap.min.css` embarqués localement (Google Fonts nécessite Internet, polices de secours sinon)

## Concepts VueJS 3 couverts
- **Data Binding** : `{{ }}` et `v-model` (`.trim`, `.number` sur recherche, filtres, avis clients, newsletter VIP, formulaires Look / Ajout pièce / Commande)
- **Attribute Binding** : `:src`, `:alt`, `:disabled`, `:max`, `:aria-label`, `:data-bs-theme`
- **Conditional Rendering** : `v-if`, `v-else-if`, `v-else`, `v-show`
- **List Rendering** : `v-for` avec `:key` (rayons par catégories, cartes, tailles, pastilles couleur interactives, avis, looks, panier)
- **Event Handling** : `@click`, `@submit.prevent`, `@change`, `@mousemove`, clavier `Escape` / `Ctrl+K` / flèches
- **Class & Style Binding** : `:class` (thème sombre, filtres actifs, sélection taille/couleur, moodboard sombre) et `:style` (pastilles couleur, tilt 3D, fond moodboard, barre livraison gratuite)
- **Computed Properties** : `groupedCategories`, `filteredProducts`, `categoryCounts`, `finalLookPrice`, `harmonyScore`, `displayRating`, `total`
- **Components & Props / Emits** : 11 composants découplés avec validation `props` (`type`, `required`, `default`, `validator`) et événements `emits`
- **Forms** : 5 formulaires validés (Enregistrer un Look, Ajouter un vêtement avec aperçu en direct, Commande Tunisie, Avis Client, Invitation VIP Atelier)

## Lancement
Ouvrez directement `index.html` dans votre navigateur, ou lancez un serveur statique local :
```bash
npx serve .
```
## Gestion du stock & remises
- Quantité au panier plafonnée au stock disponible ; le stock est décrémenté (et persisté) à la confirmation d'une commande.
- Un Look du Studio (≥ 2 pièces) ajouté au panier conserve sa remise de -15 % ; elle disparaît si une pièce du Look est retirée.
- Le code promo est réinitialisé après chaque commande.

Codes promo de démonstration : `KORA15` (-15 %), `ISET20` (-20 DT) et `ATELIER10` (-10 % VIP).

## Nouveautés
- Visuel de secours automatique si une photo est absente (`images/`).
- Import d'une photo personnelle dans « Ajouter une pièce » (redimensionnée, stockée en localStorage).
- Filtre par taille (XS → XL) avec puce de filtre actif.
- Conseiller de style : photo → palette (chaude/froide/neutre, clarté) → looks du catalogue (analyse locale, sans serveur).
- Bouton « Commander par WhatsApp » dans le panier (numéro à modifier dans CartDrawer.js).

## Concepts avancés ajoutés (bonus)
- **`<slot>` + `<Teleport>`** : `BaseModal.js` (modale générique, slot par défaut) factorise `GarmentModal`, `AddPieceModal` et `StyleAdvisor`. Le rendu est téléporté dans `#kora-modals`.
- **`provide` / `inject`** : `app.js` fournit `formatPrice`, injecté dans `GarmentCard` (plus besoin d'afficher `currency` à la main).
- **Vue Router 4 (mode hash)** : `#/` (atelier), `#/studio`, `#/favoris`, `#/produit/:id` (ouvre la fiche produit, lien partageable, bouton Retour du navigateur fonctionnel). Fichier local : `vendor/vue-router.global.prod.js`.
- **Correctif mode nocturne** : la classe `kora-dark` est maintenant appliquée à `#app` via `applyTheme()` (le `:class` sur l'élément de montage n'était pas compilé par Vue).

## 3D Clothing Viewer & KŌRA Rewards
- **Viewer360** (`js/components/Viewer360.js`) : bouton « ⟲ Vue 3D 360° » dans la fiche produit. Rotation 360° à la souris/au doigt (inertie), boutons Face/Profil/Dos, zoom (molette + curseur), déplacement une fois zoomé, loupe « Détail tissu », puces matière. Une seule photo = volume 3D simulé (CSS 3D). Pour un vrai 360°, ajouter `frames: ["img/x-0.jpg", ...]` (≥ 4 photos prises autour de la pièce) dans `catalog.js` : la visionneuse les fait défiler selon l'angle.
- **KŌRA Rewards** (`js/rewards.js`, `js/components/RewardsModal.js`) : 1 point/DT dépensé (commande de démonstration), +10 avis, +15 look, +20 VIP ; 4 niveaux (Bronze, Argent, Or, Platine) ; 8 badges calculés (`badgeList`) ; 5 récompenses échangeables contre des codes `KR-XXXXX` (valables une fois, acceptés dans le panier). Tout est persisté en localStorage.

## Images
Le dossier `images/` contient 27 photos (une par pièce du catalogue, 27 pièces au total). Les photos proviennent de captures/références de mode fournies par l'étudiante pour la maquette pédagogique (certaines portent des logos de marques ou de sites) : à remplacer par des visuels libres de droits pour une mise en ligne réelle.
