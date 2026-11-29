# KŌRA STUDIO — Atelier Mode VueJS 3 & Bootstrap 5

Mini-Projet **Atelier Framework Côté Client (DSI2 — ISET-Bizerte)**.

## Structure du projet
- `index.html` : Structure HTML5 + Bootstrap 5 + montage de l'application Vue 3 (`#app`)
- `css/style.css` : Charte graphique éditoriale (mode clair & mode nocturne) et design responsif
- `js/catalog.js` : Catalogue de 20 vêtements classés en **5 catégories** (`Streetwear & Sport`, `Maille & Cardigans`, `Blazers & Hauts`, `Robes & Soirée`, `Jeans & Jupes`)
- `js/components/` : Composants modulaires Vue 3 (`AppHeader`, `CategoryShelf`, `GarmentCard`, `OutfitStudio`, `GarmentModal`, `AddPieceModal`, `CartDrawer`, `AppToast`)
- `js/app.js` : Application principale (`data`, `computed`, `watch`, `methods`, persistance `localStorage`)
- `vendor/` : `vue.global.prod.js` & `bootstrap.min.css` embarqués localement (Google Fonts nécessite Internet, polices de secours sinon)

## Concepts VueJS 3 couverts
- **Data Binding** : `{{ }}` et `v-model` (recherche, filtres, formulaires Look / Ajout pièce / Commande)
- **Attribute Binding** : `:src`, `:alt`, `:disabled`, `:max`, `:aria-label`
- **Conditional Rendering** : `v-if`, `v-else-if`, `v-else`, `v-show`
- **List Rendering** : `v-for` avec `:key` (rayons par catégories, cartes, tailles, couleurs, panier)
- **Event Handling** : `@click`, `@submit.prevent`, `@change`, clavier `Escape`
- **Class & Style Binding** : `:class` (thème sombre, filtres actifs, sélection taille) et `:style` (pastilles couleur, fond moodboard, barre livraison gratuite)
- **Computed Properties** : `groupedCategories`, `filteredProducts`, `categoryCounts`, `finalLookPrice`, `total`
- **Components & Props / Emits** : 8 composants découplés avec validation `props` et événements `emits`
- **Forms** : 3 formulaires validés (Enregistrer un Look, Ajouter un vêtement avec aperçu en direct, Commande Tunisie)

## Lancement
Ouvrez directement `index.html` dans votre navigateur, ou lancez un serveur statique local :
```bash
npx serve .
```
## Gestion du stock & remises
- Quantité au panier plafonnée au stock disponible ; le stock est décrémenté (et persisté) à la confirmation d'une commande.
- Un Look du Studio (≥ 2 pièces) ajouté au panier conserve sa remise de -15 % ; elle disparaît si une pièce du Look est retirée.
- Le code promo est réinitialisé après chaque commande.

Codes promo de démonstration : `KORA15` (-15 %) et `ISET20` (-20 DT).
