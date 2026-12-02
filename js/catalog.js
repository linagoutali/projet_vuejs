// ============================================================================
//  KŌRA STUDIO — Catalogue éditorial classé par catégories
// ============================================================================

window.KORA_CATEGORIES = [
  {
    id: "streetwear",
    name: "Streetwear & Sport",
    subtitle: "Volumes oversize, varsity hoodies & silhouettes track assumées.",
    badge: "Drop Urbain",
    accent: "#b91c1c",
    tint: "#fdf0ef",
    slotType: "top"
  },
  {
    id: "maille",
    name: "Maille & Cardigans",
    subtitle: "Points ajourés, cardigans courts et mohair doux à superposer.",
    badge: "Douceur Knit",
    accent: "#1e3a5f",
    tint: "#eef3fa",
    slotType: "top"
  },
  {
    id: "blazers",
    name: "Blazers & Hauts",
    subtitle: "Coupes structurées façon Musinsa et essentiels graphiques.",
    badge: "Tailoring & Tops",
    accent: "#8c5a2b",
    tint: "#f7f1e8",
    slotType: "layer"
  },
  {
    id: "robes",
    name: "Robes & Soirée",
    subtitle: "Combinaisons dos-nu, robes fluides et lignes sculpturales.",
    badge: "Allure & Gala",
    accent: "#18181b",
    tint: "#efeeec",
    slotType: "layer"
  },
  {
    id: "jeans",
    name: "Jeans & Jupes",
    subtitle: "Wide-leg denim, pièces distressed et pantalons tailleur fluides.",
    badge: "Denim & Coupe",
    accent: "#2b4c7e",
    tint: "#ebf0f7",
    slotType: "bottom"
  }
];

window.KORA_PRODUCTS = [
  // ---- 1. Streetwear & Sport ----
  {
    id: 101,
    name: "Hoodie Varsity « San Diego 83 »",
    brand: "Seoul Club",
    category: "Streetwear & Sport",
    vibe: "Streetwear",
    slotType: "top",
    price: 129,
    oldPrice: 159,
    rating: 5,
    reviews: 164,
    stock: 14,
    isNew: true,
    featured: true,
    image: "images/hoodie-sandiego-83.jpg",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Marine Nuit", hex: "#19233c" },
      { name: "Gris Chiné", hex: "#9ca3af" }
    ],
    fabric: "Molleton épais 420g · 100% Coton bio",
    description: "Hoodie coupe boxy oversize à broderie varsity « 83 ». Épaules tombantes, capuche doublée et poche kangourou structurée."
  },
  {
    id: 102,
    name: "Ensemble Tracksuit Puff-Sleeve Rouge",
    brand: "Adidas Studio",
    category: "Streetwear & Sport",
    vibe: "Sporty",
    slotType: "layer",
    price: 189,
    oldPrice: 229,
    rating: 5,
    reviews: 142,
    stock: 9,
    isNew: true,
    featured: true,
    image: "images/ensemble-track-rouge.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Rouge Carmin", hex: "#b91c1c" },
      { name: "Noir Encre", hex: "#18181b" }
    ],
    fabric: "Maille tricot technique recyclée",
    description: "Veste zippée à manches légèrement bouffantes et 3 bandes signature, associée au short à pressions latérales contrastées."
  },
  {
    id: 103,
    name: "Sweat Demi-Zip Bleu Ciel",
    brand: "Hammamet Club",
    category: "Streetwear & Sport",
    vibe: "Streetwear",
    slotType: "top",
    price: 99,
    oldPrice: 125,
    rating: 5,
    reviews: 112,
    stock: 12,
    isNew: false,
    featured: false,
    image: "images/demi-zip-bleu.jpg",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Bleu Glacier", hex: "#8ab4d8" },
      { name: "Écru", hex: "#ebe6dc" }
    ],
    fabric: "Molleton brossé doux · Coton & Modal",
    description: "Col montant demi-zip métallique, broderie minimaliste sur la poitrine et finitions bord-côtes souples."
  },
  {
    id: 104,
    name: "Short Plissé Jupe-Culotte Noir",
    brand: "Studio Carthage",
    category: "Streetwear & Sport",
    vibe: "Editorial",
    slotType: "bottom",
    price: 69,
    oldPrice: 85,
    rating: 4,
    reviews: 57,
    stock: 15,
    isNew: false,
    featured: false,
    image: "images/short-plisse.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Noir Mat", hex: "#1f2024" }
    ],
    fabric: "Sergé de coton dense 280g",
    description: "Short taille haute à plis creux profonds offrant le mouvement fluide d'une mini-jupe avec le confort d'un short."
  },

  // ---- 2. Maille & Cardigans ----
  {
    id: 201,
    name: "Cardigan Ajouré Ivoire à Nouer",
    brand: "Maison Hannam",
    category: "Maille & Cardigans",
    vibe: "Coquette",
    slotType: "top",
    price: 115,
    oldPrice: null,
    rating: 5,
    reviews: 188,
    stock: 11,
    isNew: true,
    featured: true,
    image: "images/cardigan-ivoire-noue.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Ivoire Crème", hex: "#f5f1e8" },
      { name: "Bleu Poudre", hex: "#c7d8ea" }
    ],
    fabric: "Maille pointelle 80% Coton peigné, 20% Soie",
    description: "Gilet court en tricot ajouré délicat fermé par un fin ruban à nouer devant. Parfait sur un caraco fleuri ou un débardeur côtelé."
  },
  {
    id: 202,
    name: "Cardigan Court Étoiles Marine",
    brand: "Maison Hannam",
    category: "Maille & Cardigans",
    vibe: "Coquette",
    slotType: "top",
    price: 125,
    oldPrice: 149,
    rating: 5,
    reviews: 153,
    stock: 8,
    isNew: true,
    featured: true,
    image: "images/cardigan-etoiles-marine.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Bleu Marine", hex: "#1b2845" },
      { name: "Bordeaux", hex: "#7c1a2b" }
    ],
    fabric: "Laine mérinos fine & coton doux",
    description: "Cardigan croppé bleu nuit rehaussé d'étoiles brodées contrastantes sur les manches et boutons ton sur ton."
  },
  {
    id: 203,
    name: "Pull Mohair Rayé Ciel & Écru",
    brand: "Maison Lune",
    category: "Maille & Cardigans",
    vibe: "Coquette",
    slotType: "top",
    price: 119,
    oldPrice: null,
    rating: 5,
    reviews: 109,
    stock: 10,
    isNew: true,
    featured: false,
    image: "images/pull-mohair.jpg",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Ciel & Écru", hex: "#9bc1e2" }
    ],
    fabric: "Mélange mohair aérien & laine",
    description: "Pull court texturé à larges rayures horizon, toucher nuage et col rond légèrement dégagé."
  },
  {
    id: 204,
    name: "Pull Col Polo Rayé Gris",
    brand: "Atelier Nour",
    category: "Maille & Cardigans",
    vibe: "Editorial",
    slotType: "top",
    price: 89,
    oldPrice: null,
    rating: 4,
    reviews: 92,
    stock: 13,
    isNew: false,
    featured: false,
    image: "images/pull-polo.jpg",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Gris Chiné", hex: "#7a7f87" }
    ],
    fabric: "Maille fine coton-cachemire",
    description: "Esprit preppy moderne : col polo boutonné, rayures graphiques marine et coupe droite facile à superposer."
  },

  // ---- 3. Blazers & Hauts ----
  {
    id: 301,
    name: "Blazer Oversize Camel « Musinsa »",
    brand: "Musinsa Standard",
    category: "Blazers & Hauts",
    vibe: "Editorial",
    slotType: "layer",
    price: 219,
    oldPrice: 259,
    rating: 5,
    reviews: 205,
    stock: 7,
    isNew: true,
    featured: true,
    image: "images/blazer-musinsa-camel.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Camel Tabac", hex: "#9b764d" },
      { name: "Anthracite", hex: "#2f3136" }
    ],
    fabric: "Gabardine de laine vierge doublée satin",
    description: "Coupe architecturale à épaules structurées, revers crantés nets et tombé fluide. La pièce maîtresse d'un vestiaire éditorial."
  },
  {
    id: 302,
    name: "Marinière Oversize Coton Écru",
    brand: "Hammamet Club",
    category: "Blazers & Hauts",
    vibe: "Streetwear",
    slotType: "top",
    price: 79,
    oldPrice: null,
    rating: 5,
    reviews: 88,
    stock: 17,
    isNew: true,
    featured: false,
    image: "images/mariniere.jpg",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Écru & Noir", hex: "#e8e3d8" }
    ],
    fabric: "Jersey lourd 300g 100% Coton",
    description: "Manches extra-larges et volume généreux pour ce classique revisité à rayures noires contrastées."
  },
  {
    id: 303,
    name: "Top Maille Torsadée Bordeaux",
    brand: "Atelier Nour",
    category: "Blazers & Hauts",
    vibe: "Coquette",
    slotType: "top",
    price: 49,
    oldPrice: null,
    rating: 4,
    reviews: 45,
    stock: 20,
    isNew: false,
    featured: false,
    image: "images/debardeur-rouge.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Bordeaux Profond", hex: "#7c1a2b" }
    ],
    fabric: "Maille torsadée extensible",
    description: "Débardeur ajusté en relief torsadé, parfait en sous-couche sous un blazer camel ou seul avec un denim large."
  },

  // ---- 4. Robes & Soirée ----
  {
    id: 401,
    name: "Combinaison Halter Tailored Noire",
    brand: "Maison Lune",
    category: "Robes & Soirée",
    vibe: "Soirée",
    slotType: "layer",
    price: 199,
    oldPrice: 239,
    rating: 5,
    reviews: 176,
    stock: 6,
    isNew: true,
    featured: true,
    image: "images/combinaison-soiree-noire.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Noir Absolu", hex: "#111111" }
    ],
    fabric: "Crêpe lourd tailleur · Doublure soyeuse",
    description: "Encolure dos-nu croisée à découpe géométrique, taille marquée et jambe légèrement évasée qui allonge la silhouette."
  },
  {
    id: 402,
    name: "Robe Corset Voile Noire",
    brand: "Maison Lune",
    category: "Robes & Soirée",
    vibe: "Soirée",
    slotType: "layer",
    price: 159,
    oldPrice: 199,
    rating: 5,
    reviews: 118,
    stock: 8,
    isNew: true,
    featured: false,
    image: "images/robe-noire.jpg",
    sizes: ["XS", "S", "M"],
    colors: [
      { name: "Noir Encre", hex: "#141416" }
    ],
    fabric: "Crêpe & organza de soie",
    description: "Robe midi structurée, manches bouffantes translucides et fente arrière élégante."
  },
  {
    id: 403,
    name: "Robe Longue Marine à Nouer",
    brand: "Maison Lune",
    category: "Robes & Soirée",
    vibe: "Soirée",
    slotType: "layer",
    price: 139,
    oldPrice: 169,
    rating: 5,
    reviews: 142,
    stock: 14,
    isNew: false,
    featured: false,
    image: "images/robe-marine.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Bleu Marine", hex: "#1b2845" }
    ],
    fabric: "Crêpe fluide infroissable",
    description: "Fines bretelles et lien à nouer à la taille pour moduler le drapé du matin jusqu'au soir."
  },
  {
    id: 404,
    name: "Robe Midi Fleurie Lavande",
    brand: "Atelier Nour",
    category: "Robes & Soirée",
    vibe: "Coquette",
    slotType: "layer",
    price: 129,
    oldPrice: null,
    rating: 4,
    reviews: 96,
    stock: 0,
    isNew: false,
    featured: false,
    image: "images/robe-fleurie.jpg",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Lavande", hex: "#b8add2" }
    ],
    fabric: "Viscose satinée légère",
    description: "Imprimé botanique doux sur fond lavande, encolure froncée à lacet. Idéale sous un blazer oversize."
  },

  // ---- 5. Jeans & Jupes ----
  {
    id: 501,
    name: "Ensemble Crop Top & Jean Ripped Résille",
    brand: "Seoul Club",
    category: "Jeans & Jupes",
    vibe: "Streetwear",
    slotType: "bottom",
    price: 145,
    oldPrice: 175,
    rating: 5,
    reviews: 159,
    stock: 11,
    isNew: true,
    featured: true,
    image: "images/jean-cargo-ripped.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Denim Vintage", hex: "#5a7699" },
      { name: "Charbon", hex: "#2f353b" }
    ],
    fabric: "Denim pur coton 13oz & jersey stretch",
    description: "Jean taille basse délavé à ouvertures genoux superposées sur résille motif léopard, livré avec le baby-tee noir ajusté."
  },
  {
    id: 502,
    name: "Jean Baggy Délavé Ceinturé",
    brand: "Studio Carthage",
    category: "Jeans & Jupes",
    vibe: "Streetwear",
    slotType: "bottom",
    price: 119,
    oldPrice: null,
    rating: 5,
    reviews: 151,
    stock: 16,
    isNew: false,
    featured: false,
    image: "images/jean-delave.jpg",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Bleu Délavé", hex: "#7e9ec2" }
    ],
    fabric: "Denim 100% Coton lavé aux enzymes",
    description: "Jambe très ample, délavage clair lumineux et ceinture en tissu tabac incluse."
  },
  {
    id: 503,
    name: "Jean Wide-Leg Brut Nuit",
    brand: "Maison Lune",
    category: "Jeans & Jupes",
    vibe: "Editorial",
    slotType: "bottom",
    price: 129,
    oldPrice: null,
    rating: 4,
    reviews: 77,
    stock: 7,
    isNew: true,
    featured: false,
    image: "images/jean-noir.jpg",
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Indigo Nuit", hex: "#1b2436" }
    ],
    fabric: "Denim japonais selvedge 12.5oz",
    description: "Denim brut teinte nuit à surpiqûres contrastées, coupe droite longue qui tombe sur les sneakers."
  },
  {
    id: 504,
    name: "Pantalon Tailleur Droit Gris",
    brand: "Studio Carthage",
    category: "Jeans & Jupes",
    vibe: "Editorial",
    slotType: "bottom",
    price: 99,
    oldPrice: 119,
    rating: 5,
    reviews: 103,
    stock: 18,
    isNew: false,
    featured: false,
    image: "images/pantalon-gris.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Gris Anthracite", hex: "#5a5e66" }
    ],
    fabric: "Lainage froid fluide",
    description: "Taille haute marquée, plis nets devant et tombé impeccable pour le bureau ou le week-end."
  },
  {
    id: 505,
    name: "Jupe Longue Denim Fendue",
    brand: "Studio Carthage",
    category: "Jeans & Jupes",
    vibe: "Streetwear",
    slotType: "bottom",
    price: 99,
    oldPrice: null,
    rating: 4,
    reviews: 81,
    stock: 11,
    isNew: false,
    featured: false,
    image: "images/jupe-jean.jpg",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Gris Délavé", hex: "#6f7782" }
    ],
    fabric: "Denim souple 11oz",
    description: "Jupe colonne en denim gris fumé avec fente centrale devant et poches plaquées."
  },
  // ---- Nouvelles pièces (photos ajoutées) ----
  {
    id: 105, name: "Sweat Polo Court Marine", brand: "Seoul Club", category: "Streetwear & Sport", vibe: "Sporty", slotType: "top",
    price: 94, oldPrice: null, rating: 5, reviews: 58, stock: 12, isNew: true, featured: false, image: "images/sweat-polo-marine.jpg",
    sizes: ["XS", "S", "M", "L"], colors: [{ name: "Marine", hex: "#1c2541" }],
    fabric: "Molleton léger 320g · 80% Coton, 20% Polyester",
    description: "Sweat court à col polo boutonné sur chemise bleu ciel, manches larges et bord côtelé. Style campus coréen."
  },
  {
    id: 205, name: "Cardigan Maille Bleu Roi", brand: "Studio Carthage", category: "Maille & Cardigans", vibe: "Coquette", slotType: "top",
    price: 72, oldPrice: 89, rating: 5, reviews: 47, stock: 9, isNew: true, featured: false, image: "images/cardigan-bleu-roi.jpg",
    sizes: ["XS", "S", "M", "L"], colors: [{ name: "Bleu Roi", hex: "#2f5d9e" }],
    fabric: "Jersey côtelé fin · 70% Viscose, 30% Nylon",
    description: "Cardigan court col V à boutons nacrés, à porter sur une chemise blanche ou en haut seul."
  },
  {
    id: 304, name: "Blazer Beige Boutonné", brand: "Musinsa Standard", category: "Blazers & Hauts", vibe: "Editorial", slotType: "layer",
    price: 209, oldPrice: 249, rating: 5, reviews: 93, stock: 6, isNew: true, featured: true, image: "images/blazer-beige-boutonne.jpg",
    sizes: ["S", "M", "L"], colors: [{ name: "Beige Sable", hex: "#c9b79c" }],
    fabric: "Drap de laine mélangé · 60% Laine, 40% Polyester",
    description: "Blazer oversize à deux boutons et grandes poches plaquées, épaules structurées. Se porte avec un foulard fin."
  },
  {
    id: 305, name: "Blazer Noir Structuré", brand: "Atelier Seoul", category: "Blazers & Hauts", vibe: "Editorial", slotType: "layer",
    price: 189, oldPrice: null, rating: 4, reviews: 61, stock: 8, isNew: false, featured: false, image: "images/blazer-noir-structure.jpg",
    sizes: ["XS", "S", "M", "L"], colors: [{ name: "Noir", hex: "#16171a" }],
    fabric: "Crêpe fluide · 95% Polyester, 5% Élasthanne",
    description: "Blazer noir coupe droite, revers crantés et poches à rabat. Une base élégante pour le bureau comme pour le soir."
  },
  {
    id: 506, name: "Jean Flare Délavé", brand: "Studio Carthage", category: "Jeans & Jupes", vibe: "Editorial", slotType: "bottom",
    price: 109, oldPrice: 129, rating: 5, reviews: 72, stock: 10, isNew: true, featured: false, image: "images/jean-flare-delave.jpg",
    sizes: ["XS", "S", "M", "L"], colors: [{ name: "Bleu Moyen", hex: "#5b7fa6" }],
    fabric: "Denim stretch 10oz · 98% Coton, 2% Élasthanne",
    description: "Jean taille haute évasé en bas, lavage moyen et coutures apparentes. Allonge la silhouette."
  },
  {
    id: 507, name: "Jean Cargo Bleu Clair", brand: "Seoul Club", category: "Jeans & Jupes", vibe: "Streetwear", slotType: "bottom",
    price: 119, oldPrice: null, rating: 4, reviews: 54, stock: 13, isNew: false, featured: false, image: "images/jean-cargo-bleu-clair.jpg",
    sizes: ["XS", "S", "M", "L", "XL"], colors: [{ name: "Bleu Clair", hex: "#9db7d6" }],
    fabric: "Denim léger 9oz · 100% Coton",
    description: "Jean droit taille haute avec grande poche cargo sur la cuisse. Look 90's décontracté."
  },
  {
    id: 508, name: "Jupe Dentelle Écrue", brand: "La Lune", category: "Jeans & Jupes", vibe: "Coquette", slotType: "bottom",
    price: 84, oldPrice: 99, rating: 5, reviews: 39, stock: 7, isNew: true, featured: false, image: "images/jupe-dentelle-ecru.jpg",
    sizes: ["XS", "S", "M"], colors: [{ name: "Écru", hex: "#f1ebdd" }],
    fabric: "Dentelle doublée · 100% Polyester",
    description: "Jupe mi-longue crayon en dentelle écrue avec bordure festonnée. À associer avec un t-shirt ajusté."
  }
];

