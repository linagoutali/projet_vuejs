// ============================================================================
//  Composant : GarmentModal — Fiche produit avec Loupe Zoom & Guide Tailles IA
// ============================================================================
window.GarmentModal = {
  props: {
    item: { type: Object, default: null },
    currency: { type: String, default: "DT" },
    isWished: { type: Boolean, default: false },
    isInOutfit: { type: Boolean, default: false }
  },
  emits: ["close", "add-to-cart", "toggle-wish", "toggle-outfit"],
  data() {
    return {
      selectedSize: "M",
      selectedColor: "",
      zoomEnabled: false,
      zoomPos: { x: 50, y: 30 },
      showSizeGuide: false,
      heightCm: 168,
      fitPref: "standard" // ajustee | standard | oversize
    };
  },
  computed: {
    recommendedSize() {
      const h = this.heightCm;
      let idx = 1; // S
      if (h < 160) idx = 0; // XS
      else if (h < 168) idx = 1; // S
      else if (h < 176) idx = 2; // M
      else if (h < 183) idx = 3; // L
      else idx = 4; // XL

      if (this.fitPref === "ajustee") idx = Math.max(0, idx - 1);
      if (this.fitPref === "oversize") idx = Math.min(4, idx + 1);

      const scale = ["XS", "S", "M", "L", "XL"];
      const ideal = scale[idx];
      if (!this.item || !this.item.sizes || !this.item.sizes.length) return ideal;
      if (this.item.sizes.includes(ideal)) return ideal;
      // Sinon la taille disponible la plus proche
      return this.item.sizes.reduce((best, sz) => {
        return Math.abs(scale.indexOf(sz) - idx) < Math.abs(scale.indexOf(best) - idx) ? sz : best;
      }, this.item.sizes[0]);
    },
    zoomImageStyle() {
      if (!this.zoomEnabled) return {};
      return {
        transform: "scale(1.85)",
        transformOrigin: `${this.zoomPos.x}% ${this.zoomPos.y}%`
      };
    }
  },
  watch: {
    item: {
      immediate: true,
      handler(val) {
        if (val) {
          this.selectedSize = (val.sizes && val.sizes[0]) || "M";
          this.selectedColor = (val.colors && val.colors[0] && val.colors[0].name) || "Standard";
          this.zoomEnabled = false;
          this.showSizeGuide = false;
        }
      }
    }
  },
  methods: {
    onImageMove(e) {
      if (!this.zoomEnabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      this.zoomPos = {
        x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
        y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
      };
    },
    applyRecommended() {
      this.selectedSize = this.recommendedSize;
    }
  },
  template: `
    <transition name="kora-modal">
      <div v-if="item" class="kora-modal-backdrop" @click.self="$emit('close')">
        <div class="kora-modal-dialog" role="dialog" aria-modal="true" :aria-label="item.name">
          <button type="button" class="kora-modal-close" @click="$emit('close')" aria-label="Fermer">✕</button>
          <div class="row g-0">
            <div class="col-md-6 kora-modal-media position-relative"
                 :class="{ 'is-zoomed': zoomEnabled }"
                 @mousemove="onImageMove"
                 @mouseleave="zoomEnabled = false"
                 @click="zoomEnabled = !zoomEnabled">
              <img :src="item.image" :alt="item.name" :style="zoomImageStyle" />
              <span class="modal-zoom-hint">
                {{ zoomEnabled ? '🔍 Zoom actif · Cliquez pour réinitialiser' : '🔍 Cliquez pour inspecter la matière' }}
              </span>
            </div>

            <div class="col-md-6 kora-modal-info">
              <div class="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <span class="shelf-tag mb-0" style="background:#18181b;color:#fff;">{{ item.category }}</span>
                <span class="g-badge g-badge-vibe">{{ item.vibe }}</span>
              </div>

              <div class="small text-uppercase text-muted fw-semibold">{{ item.brand }}</div>
              <h2 class="h2 mt-1 mb-2">{{ item.name }}</h2>

              <div class="d-flex align-items-baseline gap-2 mb-3">
                <strong class="fs-3">{{ item.price }} {{ currency }}</strong>
                <del v-if="item.oldPrice" class="text-muted">{{ item.oldPrice }} {{ currency }}</del>
                <span class="ms-auto small">★ {{ item.rating }}.0 ({{ item.reviews }} avis)</span>
              </div>

              <p class="text-muted mb-3">{{ item.description }}</p>

              <div class="small mb-3 p-2 rounded bg-light-subtle border">
                <strong>Matière & Coupe :</strong> {{ item.fabric }}
              </div>

              <!-- Couleurs -->
              <div class="mb-3" v-if="item.colors && item.colors.length">
                <div class="small fw-semibold mb-1">Couleur : <span class="text-muted">{{ selectedColor }}</span></div>
                <div class="d-flex gap-2">
                  <button v-for="c in item.colors" :key="c.name" type="button"
                          class="modal-color-btn" :class="{ active: selectedColor === c.name }"
                          :style="{ backgroundColor: c.hex }"
                          @click="selectedColor = c.name"
                          :title="c.name"></button>
                </div>
              </div>

              <!-- Tailles + Assistant Taille -->
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="small fw-semibold">Taille :</span>
                  <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" @click="showSizeGuide = !showSizeGuide">
                    📏 {{ showSizeGuide ? 'Masquer l’assistant taille' : 'Trouver ma taille' }}
                  </button>
                </div>
                <div class="d-flex gap-2 flex-wrap">
                  <button v-for="sz in item.sizes" :key="sz" type="button"
                          class="size-pill" :class="{ active: selectedSize === sz }"
                          @click="selectedSize = sz">
                    {{ sz }}
                  </button>
                </div>

                <!-- Calculateur interactif de taille -->
                <transition name="kora-collapse">
                  <div v-if="showSizeGuide" class="size-assistant-box mt-2">
                    <div class="d-flex justify-content-between small mb-1">
                      <span>Votre stature : <strong>{{ heightCm }} cm</strong></span>
                      <span>Coupe : <strong>{{ fitPref }}</strong></span>
                    </div>
                    <input type="range" class="form-range mb-2" min="150" max="192" v-model.number="heightCm" />
                    <div class="d-flex gap-1 mb-2">
                      <button v-for="f in ['ajustee', 'standard', 'oversize']" :key="f" type="button"
                              class="size-pill py-1 px-2 flex-grow-1 text-capitalize"
                              :class="{ active: fitPref === f }"
                              @click="fitPref = f">{{ f === 'ajustee' ? 'Ajustée' : f }}</button>
                    </div>
                    <div class="d-flex justify-content-between align-items-center pt-1 border-top">
                      <span class="small">Recommandation : <strong class="text-danger">{{ recommendedSize }}</strong></span>
                      <button type="button" class="btn btn-kora-outline btn-sm py-0 px-2" @click="applyRecommended">
                        Appliquer {{ recommendedSize }}
                      </button>
                    </div>
                  </div>
                </transition>
              </div>

              <!-- Stock conditionnel -->
              <div class="mb-3 small">
                <span v-if="item.stock > 5" class="text-success fw-semibold">● En stock ({{ item.stock }} pièces disponibles)</span>
                <span v-else-if="item.stock > 0" class="text-warning fw-semibold">● Dernières pièces ({{ item.stock }} restantes)</span>
                <span v-else class="text-danger fw-semibold">● Actuellement en rupture de stock</span>
              </div>

              <div class="d-grid gap-2 mt-auto">
                <button type="button" class="btn btn-kora-primary btn-lg"
                        :disabled="item.stock <= 0"
                        @click="$emit('add-to-cart', { item, size: selectedSize, color: selectedColor }); $emit('close')">
                  {{ item.stock > 0 ? 'Ajouter au panier — ' + item.price + ' ' + currency : 'Indisponible' }}
                </button>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-kora-outline flex-grow-1" @click="$emit('toggle-outfit', item)">
                    {{ isInOutfit ? '✓ Dans le Studio Look' : '+ Essayer dans Studio Look' }}
                  </button>
                  <button type="button" class="btn btn-kora-outline" @click="$emit('toggle-wish', item.id)">
                    {{ isWished ? '♥ Favori' : '♡' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  `
};
