// ============================================================================
//  Composant : GarmentModal — Fiche produit avec Loupe Zoom & Guide Tailles IA
// ============================================================================
window.GarmentModal = {
  props: {
    item: { type: Object, default: null },
    products: { type: Array, default: () => [] },
    currency: { type: String, default: "DT" },
    isWished: { type: Boolean, default: false },
    isInOutfit: { type: Boolean, default: false },
    cartQtyForItem: { type: Number, default: 0 },
    itemReviews: { type: Array, default: () => [] }
  },
  components: { BaseModal: window.BaseModal },
  emits: ["close", "add-to-cart", "toggle-wish", "toggle-outfit", "add-review", "open-item", "delete-piece", "open-viewer"],
  data() {
    return {
      selectedSize: "M",
      selectedColor: "",
      qty: 1,
      zoomEnabled: false,
      zoomPos: { x: 50, y: 30 },
      showSizeGuide: false,
      showReviews: false,
      heightCm: 168,
      fitPref: "standard", // ajustee | standard | oversize
      reviewForm: {
        author: "",
        rating: 5,
        fit: "Parfait",
        comment: ""
      },
      reviewError: ""
    };
  },
  computed: {
    remainingAddable() {
      if (!this.item) return 0;
      return Math.max(0, this.item.stock - this.cartQtyForItem);
    },
    complementaryItems() {
      if (!this.item || !this.products.length) return [];
      return this.products
        .filter(p => p.id !== this.item.id && p.stock > 0 && p.slotType !== this.item.slotType)
        .sort((a, b) => (b.vibe === this.item.vibe ? 1 : 0) - (a.vibe === this.item.vibe ? 1 : 0))
        .slice(0, 3);
    },
    allReviewsCount() {
      if (!this.item) return 0;
      return this.item.reviews + this.itemReviews.length;
    },
    displayRating() {
      if (!this.item) return "5.0";
      if (!this.itemReviews.length) return this.item.rating.toFixed(1);
      const baseSum = this.item.rating * this.item.reviews;
      const extraSum = this.itemReviews.reduce((s, r) => s + r.rating, 0);
      return ((baseSum + extraSum) / (this.item.reviews + this.itemReviews.length)).toFixed(1);
    },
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
          this.qty = 1;
          this.zoomEnabled = false;
          this.showSizeGuide = false;
          this.showReviews = false;
          this.reviewError = "";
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
    },
    submitReview() {
      this.reviewError = "";
      if (!this.reviewForm.author.trim()) {
        this.reviewError = "Indiquez votre prénom ou pseudo.";
        return;
      }
      if (this.reviewForm.comment.trim().length < 4) {
        this.reviewError = "Écrivez un court commentaire (min. 4 caractères).";
        return;
      }
      this.$emit("add-review", {
        itemId: this.item.id,
        review: {
          id: Date.now(),
          author: this.reviewForm.author.trim(),
          rating: this.reviewForm.rating,
          fit: this.reviewForm.fit,
          comment: this.reviewForm.comment.trim(),
          date: new Date().toLocaleDateString("fr-FR")
        }
      });
      this.reviewForm.author = "";
      this.reviewForm.comment = "";
      this.reviewForm.rating = 5;
      this.reviewForm.fit = "Parfait";
    }
  },
  template: `
    <base-modal :show="!!item" dialog-class="" :aria-label="item ? item.name : ''" @close="$emit('close')">
          <div class="row g-0">
            <div class="col-md-6 kora-modal-media position-relative"
                 :class="{ 'is-zoomed': zoomEnabled }"
                 @mousemove="onImageMove"
                 @mouseleave="zoomEnabled = false"
                 @click="zoomEnabled = !zoomEnabled">
              <img :src="item.image" :alt="item.name" :style="zoomImageStyle" />
              <button type="button" class="modal-360-btn" @click.stop="$emit('open-viewer', item)" aria-label="Ouvrir la vue 3D à 360 degrés">⟲ Vue 3D 360°</button>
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
                <button type="button" class="btn btn-link btn-sm p-0 ms-auto text-decoration-none modal-rating-btn"
                        @click="showReviews = !showReviews">
                  ★ {{ displayRating }} ({{ allReviewsCount }} avis) · {{ showReviews ? 'Fermer' : 'Voir / Noter' }}
                </button>
              </div>

              <p class="text-muted mb-3">{{ item.description }}</p>

              <div class="small mb-3 p-2 rounded kora-fabric-box border">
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

              <!-- Avis Clients & Formulaire de notation -->
              <transition name="kora-collapse">
                <div v-if="showReviews" class="reviews-drawer-box mb-3">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="small fw-bold text-uppercase">Avis de l’Atelier ({{ itemReviews.length }})</span>
                    <span class="small text-muted">Note globale : ★ {{ displayRating }}</span>
                  </div>

                  <div v-if="itemReviews.length === 0" class="small text-muted mb-2">
                    Soyez la première personne à partager votre avis sur cette pièce.
                  </div>
                  <div v-else class="reviews-list mb-2">
                    <div v-for="rev in itemReviews" :key="rev.id" class="review-item">
                      <div class="d-flex justify-content-between align-items-center small">
                        <strong>{{ rev.author }}</strong>
                        <span class="text-warning">{{ '★'.repeat(rev.rating) }}{{ '☆'.repeat(5 - rev.rating) }}</span>
                      </div>
                      <div class="small text-muted" style="font-size:0.72rem;">Coupe : {{ rev.fit }} · {{ rev.date }}</div>
                      <p class="small mb-0 mt-1">{{ rev.comment }}</p>
                    </div>
                  </div>

                  <form @submit.prevent="submitReview" class="review-form pt-2 border-top" novalidate>
                    <div class="row g-2 mb-2">
                      <div class="col-7">
                        <input type="text" class="form-control form-control-sm" v-model.trim="reviewForm.author" placeholder="Votre prénom *" />
                      </div>
                      <div class="col-5">
                        <select class="form-select form-select-sm" v-model.number="reviewForm.rating" aria-label="Note">
                          <option :value="5">★★★★★ (5/5)</option>
                          <option :value="4">★★★★☆ (4/5)</option>
                          <option :value="3">★★★☆☆ (3/5)</option>
                          <option :value="2">★★☆☆☆ (2/5)</option>
                          <option :value="1">★☆☆☆☆ (1/5)</option>
                        </select>
                      </div>
                    </div>
                    <div class="d-flex gap-1 mb-2">
                      <button v-for="fitOpt in ['Taille petit', 'Parfait', 'Oversize']" :key="fitOpt" type="button"
                              class="size-pill py-1 px-2 flex-grow-1"
                              :class="{ active: reviewForm.fit === fitOpt }"
                              @click="reviewForm.fit = fitOpt">{{ fitOpt }}</button>
                    </div>
                    <div class="input-group input-group-sm">
                      <input type="text" class="form-control" v-model.trim="reviewForm.comment" placeholder="Votre ressenti (coupe, tissu...) *" />
                      <button type="submit" class="btn btn-kora-primary">Publier</button>
                    </div>
                    <div v-if="reviewError" class="small text-danger mt-1">{{ reviewError }}</div>
                  </form>
                </div>
              </transition>

              <div class="d-grid gap-2 mt-auto">
                <div class="d-flex gap-2 align-items-stretch">
                  <div v-if="remainingAddable > 0" class="qty-box modal-qty-box" aria-label="Quantité">
                    <button type="button" @click="qty = Math.max(1, qty - 1)" aria-label="Diminuer la quantité">−</button>
                    <span>{{ qty }}</span>
                    <button type="button" @click="qty = Math.min(remainingAddable, qty + 1)" aria-label="Augmenter la quantité">+</button>
                  </div>
                  <button type="button" class="btn btn-kora-primary btn-lg flex-grow-1"
                          :disabled="item.stock <= 0 || remainingAddable <= 0"
                          @click="$emit('add-to-cart', { item, size: selectedSize, color: selectedColor, qty }); $emit('close')">
                    <template v-if="item.stock <= 0">Indisponible</template>
                    <template v-else-if="remainingAddable <= 0">Stock max déjà au panier</template>
                    <template v-else>Ajouter au panier — {{ item.price * qty }} {{ currency }}</template>
                  </button>
                </div>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-kora-outline flex-grow-1" @click="$emit('toggle-outfit', item)">
                    {{ isInOutfit ? '✓ Dans le Studio Look' : '+ Essayer dans Studio Look' }}
                  </button>
                  <button type="button" class="btn btn-kora-outline" @click="$emit('toggle-wish', item.id)" :aria-label="isWished ? 'Retirer des favoris' : 'Ajouter aux favoris'">
                    {{ isWished ? '♥ Favori' : '♡' }}
                  </button>
                </div>
                <button v-if="item.isCustom" type="button"
                        class="btn btn-link btn-sm text-danger text-decoration-none mt-1"
                        @click="$emit('delete-piece', item.id)">
                  🗑️ Supprimer cette pièce personnalisée
                </button>
              </div>

              <!-- Pièces assorties -->
              <div v-if="complementaryItems.length" class="modal-pairings mt-3 pt-3 border-top">
                <div class="small fw-bold text-uppercase text-muted mb-2" style="font-size:0.7rem;letter-spacing:0.08em;">
                  ✦ À associer avec cette pièce
                </div>
                <div class="pairings-grid">
                  <button v-for="comp in complementaryItems" :key="'pair-' + comp.id" type="button"
                          class="pairing-chip" @click="$emit('open-item', comp)">
                    <img :src="comp.image" :alt="comp.name" />
                    <div class="min-w-0 text-start">
                      <div class="small fw-semibold text-truncate">{{ comp.name }}</div>
                      <div class="small text-muted">{{ comp.price }} {{ currency }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
    </base-modal>
  `
};
