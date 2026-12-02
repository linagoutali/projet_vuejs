// ============================================================================
//  Composant : SpotlightSearch — Palette de recherche rapide & commandes (Ctrl+K)
// ============================================================================
window.SpotlightSearch = {
  props: {
    show: { type: Boolean, default: false },
    products: { type: Array, required: true },
    categories: { type: Array, required: true },
    currency: { type: String, default: "DT" },
    darkMode: { type: Boolean, default: false }
  },
  emits: ["close", "open-item", "select-category", "navigate", "toggle-theme", "open-runway", "surprise-me"],
  data() {
    return {
      query: "",
      activeIndex: 0
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.query = "";
        this.activeIndex = 0;
        this.$nextTick(() => {
          if (this.$refs.searchInput) this.$refs.searchInput.focus();
        });
      }
    },
    query() {
      this.activeIndex = 0;
    }
  },
  computed: {
    matchingProducts() {
      const q = this.query.trim().toLowerCase();
      if (!q) return this.products.slice(0, 5);
      return this.products
        .filter(p => (p.name + " " + p.brand + " " + p.category + " " + p.vibe + " " + p.fabric).toLowerCase().includes(q))
        .slice(0, 6);
    },
    matchingCategories() {
      const q = this.query.trim().toLowerCase();
      if (!q) return this.categories;
      return this.categories.filter(c => (c.name + " " + c.subtitle).toLowerCase().includes(q));
    },
    quickActions() {
      return [
        { id: "runway", icon: "▶", label: "Lancer le Défilé Éditorial", hint: "Mode Lookbook", action: () => { this.$emit("close"); this.$emit("open-runway"); } },
        { id: "studio", icon: "✨", label: "Ouvrir Studio Mix & Match", hint: "-15% dès 2 pièces", action: () => { this.$emit("close"); this.$emit("navigate", "studio"); } },
        { id: "surprise", icon: "🎲", label: "Surprends-moi (Pièce aléatoire)", hint: "Coup de cœur", action: () => { this.$emit("close"); this.$emit("surprise-me"); } },
        { id: "theme", icon: this.darkMode ? "☀️" : "🌙", label: this.darkMode ? "Passer en Mode Galerie Clair" : "Passer en Mode Nocturne", hint: "Thème", action: () => { this.$emit("toggle-theme"); } }
      ];
    },
    flatItems() {
      const list = [];
      this.quickActions.forEach(a => list.push({ kind: "action", key: "act-" + a.id, run: a.action }));
      this.matchingCategories.forEach(c => list.push({ kind: "cat", key: "cat-" + c.id, run: () => this.pickCategory(c.name) }));
      this.matchingProducts.forEach(p => list.push({ kind: "prod", key: "prod-" + p.id, run: () => this.pickProduct(p) }));
      return list;
    }
  },
  methods: {
    indexOfKey(key) {
      return this.flatItems.findIndex(i => i.key === key);
    },
    onKeyDown(e) {
      const total = this.flatItems.length;
      if (!total) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        this.activeIndex = (this.activeIndex + 1) % total;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.activeIndex = (this.activeIndex - 1 + total) % total;
      } else if (e.key === "Enter") {
        const target = this.flatItems[this.activeIndex];
        if (target) {
          e.preventDefault();
          target.run();
        }
      }
    },
    pickProduct(item) {
      this.$emit("close");
      this.$emit("open-item", item);
    },
    pickCategory(catName) {
      this.$emit("close");
      this.$emit("select-category", catName);
    }
  },
  template: `
    <transition name="kora-modal">
      <div v-if="show" class="kora-modal-backdrop spotlight-backdrop" @click.self="$emit('close')">
        <div class="spotlight-dialog" role="dialog" aria-modal="true" aria-label="Recherche rapide KŌRA" @keydown="onKeyDown">
          <div class="spotlight-input-wrap">
            <span class="spotlight-icon">🔍</span>
            <input ref="searchInput" type="search" class="spotlight-input" v-model="query"
                   placeholder="Rechercher un vêtement, une matière, un style (ex: Blazer, Mohair, Streetwear)..." />
            <kbd class="spotlight-kbd d-none d-sm-inline">↑↓</kbd>
            <kbd class="spotlight-kbd d-none d-sm-inline">↵</kbd>
            <kbd class="spotlight-kbd">ESC</kbd>
          </div>

          <div class="spotlight-body">
            <!-- Actions Rapides -->
            <div class="spotlight-section-title">Actions Studio</div>
            <div class="spotlight-actions-grid mb-3">
              <button v-for="act in quickActions" :key="act.id" type="button"
                      class="spotlight-action-pill"
                      :class="{ 'is-highlighted': activeIndex === indexOfKey('act-' + act.id) }"
                      @mouseenter="activeIndex = indexOfKey('act-' + act.id)"
                      @click="act.action">
                <span>{{ act.icon }}</span>
                <span class="fw-semibold">{{ act.label }}</span>
                <small class="text-muted ms-auto">{{ act.hint }}</small>
              </button>
            </div>

            <!-- Catégories -->
            <template v-if="matchingCategories.length">
              <div class="spotlight-section-title">Rayons</div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <button v-for="cat in matchingCategories" :key="cat.id" type="button"
                        class="cat-pill-btn py-1 px-3"
                        :class="{ 'is-highlighted': activeIndex === indexOfKey('cat-' + cat.id) }"
                        @mouseenter="activeIndex = indexOfKey('cat-' + cat.id)"
                        @click="pickCategory(cat.name)">
                  {{ cat.name }}
                </button>
              </div>
            </template>

            <!-- Pièces -->
            <div class="spotlight-section-title">Pièces ({{ matchingProducts.length }})</div>
            <div v-if="matchingProducts.length === 0" class="text-muted small py-3 text-center">
              Aucun vêtement trouvé pour « {{ query }} ».
            </div>
            <div v-else class="spotlight-results">
              <button v-for="item in matchingProducts" :key="item.id" type="button"
                      class="spotlight-row"
                      :class="{ 'is-highlighted': activeIndex === indexOfKey('prod-' + item.id) }"
                      @mouseenter="activeIndex = indexOfKey('prod-' + item.id)"
                      @click="pickProduct(item)">
                <img :src="item.image" :alt="item.name" class="spotlight-thumb" />
                <div class="flex-grow-1 min-w-0 text-start">
                  <div class="fw-semibold text-truncate">{{ item.name }}</div>
                  <div class="small text-muted">{{ item.brand }} · {{ item.category }} · {{ item.vibe }}</div>
                </div>
                <strong class="text-nowrap">{{ item.price }} {{ currency }}</strong>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  `
};
