// ============================================================================
//  KŌRA Rewards — Niveaux & catalogue de récompenses
//  Règle : 1 point par DT dépensé (commande de démonstration) + petits bonus d'actions.
// ============================================================================
window.KORA_LEVELS = [
  { name: "Bronze",  icon: "🥉", min: 0,   perk: "Accès au programme KŌRA Rewards" },
  { name: "Argent",  icon: "🥈", min: 150, perk: "Récompenses Argent débloquées" },
  { name: "Or",      icon: "🥇", min: 400, perk: "Grosses remises débloquées" },
  { name: "Platine", icon: "💎", min: 800, perk: "Statut Platine · toutes les récompenses" }
];

window.KORA_POINT_RULES = {
  review: 10,
  look: 15,
  vip: 20
};

// type : fixed (DT) | percent (%) | shipping (livraison offerte) ; minLevel : index dans KORA_LEVELS
window.KORA_REWARDS = [
  { id: "r10",  cost: 100, minLevel: 0, type: "fixed",    value: 10, label: "-10 DT",            icon: "🎟️", desc: "Bon de 10 DT sur votre prochaine commande." },
  { id: "ship", cost: 150, minLevel: 1, type: "shipping", value: 0,  label: "Livraison offerte", icon: "🚚", desc: "Frais de livraison offerts, sans minimum." },
  { id: "p15",  cost: 250, minLevel: 1, type: "percent",  value: 15, label: "-15 %",             icon: "✨", desc: "15 % de remise sur tout le panier." },
  { id: "r50",  cost: 450, minLevel: 2, type: "fixed",    value: 50, label: "-50 DT",            icon: "💳", desc: "Bon de 50 DT, réservé aux niveaux Or et plus." },
  { id: "p25",  cost: 700, minLevel: 3, type: "percent",  value: 25, label: "-25 %",             icon: "💎", desc: "Remise Platine : 25 % sur tout le panier." }
];
