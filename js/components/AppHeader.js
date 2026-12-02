// ============================================================================
//  Composant : AppHeader — Barre de navigation éditoriale + actions rapides
// ============================================================================
window.AppHeader = {
  components: { KoraLogo: window.KoraLogo },
  props: {
    activeView: {
      type: String,
      required: true,
      validator: (v) => ["atelier", "studio", "wishlist"].includes(v)
    },
    activeCategory: { type: String, required: true },
    categories: { type: Array, required: true },
    cartCount: { type: Number, default: 0 },
    wishCount: { type: Number, default: 0 },
    outfitCount: { type: Number, default: 0 },
    darkMode: { type: Boolean, default: false },
    rewardPoints: { type: Number, default: 0 }
  },
  emits: ["navigate", "select-category", "open-cart", "open-add-modal", "toggle-theme", "open-spotlight", "open-runway", "open-advisor", "open-ai", "open-rewards"],
  data() {
    return { mobileOpen: false };
  },
  methods: {
    go(view) {
      this.mobileOpen = false;
      this.$emit("navigate", view);
    },
    pickCat(catName) {
      this.mobileOpen = false;
      this.$emit("select-category", catName);
    }
  },
  template: `
    <header class="kora-header sticky-top">
      <div class="container">
        <div class="kora-nav-bar">
          <!-- Brand Logo -->
          <button type="button" class="kora-brand" @click="go('atelier')" aria-label="Accueil KŌRA Studio">
            <kora-logo size="md" :show-subtitle="true"></kora-logo>
          </button>

          <!-- Desktop Nav -->
          <nav class="kora-nav-links d-none d-lg-flex" aria-label="Navigation principale">
            <button type="button" class="kora-nav-link" :class="{ active: activeView === 'atelier' && activeCategory === 'Toutes' }" @click="pickCat('Toutes')">
              Toutes les catégories
            </button>
            <button type="button" class="kora-nav-link" :class="{ active: activeView === 'studio' }" @click="go('studio')">
              Studio Looks
              <span v-if="outfitCount > 0" :key="'o-' + outfitCount" class="kora-pill-badge badge-pop">{{ outfitCount }}</span>
            </button>
            <button type="button" class="kora-nav-link" :class="{ active: activeView === 'wishlist' }" @click="go('wishlist')">
              Favoris
              <span v-if="wishCount > 0" :key="'w-' + wishCount" class="kora-pill-badge badge-pop">{{ wishCount }}</span>
            </button>
            <button type="button" class="kora-nav-link kora-nav-runway" @click="$emit('open-runway')">
              <span class="runway-live-dot"></span> Défilé
            </button>
            <button type="button" class="kora-nav-link" @click="$emit('open-advisor')">✦ Conseil de style</button>
            <button type="button" class="kora-nav-link" @click="$emit('open-ai')">🤖 Styliste IA</button>
          </nav>

          <!-- Actions -->
          <div class="kora-nav-actions">
            <button type="button" class="kora-spotlight-trigger d-none d-xl-inline-flex" @click="$emit('open-spotlight')" title="Recherche rapide (Ctrl+K)">
              <span>🔍</span>
              <span>Rechercher...</span>
              <kbd>Ctrl K</kbd>
            </button>

            <button type="button" class="kora-icon-btn d-xl-none" @click="$emit('open-spotlight')" title="Recherche rapide (Ctrl+K)" aria-label="Recherche rapide">
              🔍
            </button>

            <button type="button" class="btn btn-kora-outline btn-sm d-none d-md-inline-flex align-items-center gap-1" @click="$emit('open-add-modal')">
              <span>+</span> Ajouter une pièce
            </button>

            <button type="button" class="kora-icon-btn kora-rewards-btn" @click="$emit('open-rewards')" :title="'KŌRA Rewards : ' + rewardPoints + ' points'" aria-label="Ouvrir KŌRA Rewards">
              <span aria-hidden="true">⭐</span>
              <span class="kora-rewards-pts">{{ rewardPoints }}</span>
            </button>

            <button type="button" class="kora-icon-btn" @click="$emit('toggle-theme')" :title="darkMode ? 'Mode Galerie Clair' : 'Mode Nocturne'" :aria-label="darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'">
              <span v-if="darkMode">☀️</span>
              <span v-else>🌙</span>
            </button>

            <button type="button" class="kora-icon-btn" @click="$emit('open-cart')" aria-label="Ouvrir le panier">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 7h12l1 13H5L6 7z"></path>
                <path d="M9 7a3 3 0 0 1 6 0"></path>
              </svg>
              <span v-if="cartCount > 0" :key="'c-' + cartCount" class="kora-count-dot badge-pop">{{ cartCount }}</span>
            </button>

            <button type="button" class="kora-icon-btn d-lg-none" @click="mobileOpen = !mobileOpen" aria-label="Menu mobile">
              <span v-if="!mobileOpen">☰</span>
              <span v-else>✕</span>
            </button>
          </div>
        </div>

        <!-- Mobile Menu -->
        <transition name="kora-collapse">
          <div v-show="mobileOpen" class="kora-mobile-drawer d-lg-none">
            <button type="button" class="kora-mobile-item" :class="{ active: activeView === 'atelier' && activeCategory === 'Toutes' }" @click="pickCat('Toutes')">
              Toutes les catégories
            </button>
            <button type="button" v-for="cat in categories" :key="cat.id" class="kora-mobile-item"
                    :class="{ active: activeView === 'atelier' && activeCategory === cat.name }"
                    @click="pickCat(cat.name)">
              {{ cat.name }}
            </button>
            <button type="button" class="kora-mobile-item" :class="{ active: activeView === 'studio' }" @click="go('studio')">
              Studio Looks ({{ outfitCount }})
            </button>
            <button type="button" class="kora-mobile-item" :class="{ active: activeView === 'wishlist' }" @click="go('wishlist')">
              Favoris ({{ wishCount }})
            </button>
            <button type="button" class="kora-mobile-item" @click="mobileOpen = false; $emit('open-runway')">
              ▶ Lancer le Défilé Éditorial
            </button>
            <button type="button" class="kora-mobile-item" @click="mobileOpen = false; $emit('open-advisor')">
              ✦ Conseil de style (photo)
            </button>
            <button type="button" class="kora-mobile-item" @click="mobileOpen = false; $emit('open-ai')">
              🤖 Styliste IA
            </button>
            <button type="button" class="kora-mobile-item" @click="mobileOpen = false; $emit('open-rewards')">
              ⭐ KŌRA Rewards ({{ rewardPoints }} pts)
            </button>
            <button type="button" class="btn btn-kora-primary w-100 mt-2" @click="mobileOpen = false; $emit('open-add-modal')">
              + Ajouter une pièce au dressing
            </button>
          </div>
        </transition>
      </div>
    </header>
  `
};
