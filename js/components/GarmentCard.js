// ============================================================================
//  Composant : GarmentCard — Carte vêtement avec tilt 3D, reflet & micro-interactions
// ============================================================================
window.GarmentCard = {
  props: {
    item: { type: Object, required: true },
    currency: { type: String, default: "DT" },
    isWished: { type: Boolean, default: false },
    isInOutfit: { type: Boolean, default: false }
  },
  emits: ["open", "add-to-cart", "toggle-wish", "toggle-outfit"],
  data() {
    return {
      tiltStyle: {},
      heartBurst: false,
      quickAdded: false
    };
  },
  computed: {
    discountPct() {
      if (!this.item.oldPrice || this.item.oldPrice <= this.item.price) return 0;
      return Math.round((1 - this.item.price / this.item.oldPrice) * 100);
    },
    isOutOfStock() {
      return this.item.stock <= 0;
    }
  },
  methods: {
    onMouseMove(e) {
      const el = this.$el;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 7;
      const rotateX = (0.5 - y) * 7;
      this.tiltStyle = {
        transform: `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`,
        "--mx": `${Math.round(x * 100)}%`,
        "--my": `${Math.round(y * 100)}%`
      };
    },
    onMouseLeave() {
      this.tiltStyle = {};
    },
    onWishClick() {
      this.heartBurst = true;
      setTimeout(() => { this.heartBurst = false; }, 550);
      this.$emit("toggle-wish", this.item.id);
    },
    quickAdd(size) {
      if (this.isOutOfStock) return;
      this.$emit("add-to-cart", { item: this.item, size });
      this.quickAdded = true;
      setTimeout(() => { this.quickAdded = false; }, 900);
    }
  },
  template: `
    <article class="garment-card"
             :class="{ 'is-in-outfit': isInOutfit, 'is-sold-out': isOutOfStock }"
             :style="tiltStyle"
             @mousemove="onMouseMove"
             @mouseleave="onMouseLeave">
      <div class="garment-media">
        <img :src="item.image" :alt="item.name" loading="lazy" @click="$emit('open', item)" />
        <div class="garment-sheen" aria-hidden="true"></div>

        <!-- Badges conditionnels (v-if / v-else-if) -->
        <div class="garment-badges">
          <span v-if="isOutOfStock" class="g-badge g-badge-soldout">Épuisé</span>
          <span v-else-if="discountPct > 0" class="g-badge g-badge-sale">-{{ discountPct }}%</span>
          <span v-else-if="item.isNew" class="g-badge g-badge-new">Nouveau</span>
          <span class="g-badge g-badge-vibe">{{ item.vibe }}</span>
        </div>

        <!-- Actions rapides sur l'image -->
        <div class="garment-quick-actions">
          <button type="button" class="g-circle-btn" :class="{ active: isWished, 'heart-pop': heartBurst }"
                  @click.stop="onWishClick"
                  :aria-label="isWished ? 'Retirer des favoris' : 'Ajouter aux favoris'"
                  :title="isWished ? 'Retirer des favoris' : 'Favori'">
            {{ isWished ? '♥' : '♡' }}
          </button>
          <button type="button" class="g-pill-look-btn" :class="{ active: isInOutfit }"
                  @click.stop="$emit('toggle-outfit', item)"
                  :title="isInOutfit ? 'Retirer du Studio Look' : 'Essayer dans Studio Look'">
            {{ isInOutfit ? '✓ Dans le Look' : '+ Look' }}
          </button>
        </div>

        <!-- Barre d'ajout rapide par taille au survol -->
        <div v-if="!isOutOfStock && item.sizes && item.sizes.length" class="garment-quick-sizes">
          <span class="quick-size-label">Ajout rapide :</span>
          <div class="d-flex gap-1 flex-wrap">
            <button v-for="sz in item.sizes" :key="sz" type="button"
                    class="quick-size-btn"
                    @click.stop="quickAdd(sz)">
              {{ sz }}
            </button>
          </div>
        </div>
      </div>

      <div class="garment-body">
        <div class="garment-meta-row">
          <span class="garment-brand">{{ item.brand }}</span>
          <div class="garment-swatches" v-if="item.colors && item.colors.length">
            <span v-for="c in item.colors" :key="c.name" class="g-swatch"
                  :style="{ backgroundColor: c.hex }" :title="c.name"></span>
          </div>
        </div>

        <h3 class="garment-title" @click="$emit('open', item)">{{ item.name }}</h3>

        <div class="garment-footer">
          <div class="garment-price">
            <strong>{{ item.price }} {{ currency }}</strong>
            <del v-if="item.oldPrice">{{ item.oldPrice }} {{ currency }}</del>
          </div>
          <button type="button" class="btn btn-sm"
                  :class="isOutOfStock ? 'btn-outline-secondary' : (quickAdded ? 'btn-success rounded-pill' : 'btn-kora-primary')"
                  :disabled="isOutOfStock"
                  @click="quickAdd(item.sizes[0] || 'M')">
            {{ isOutOfStock ? 'Indisponible' : (quickAdded ? '✓ Ajouté' : '+ Panier') }}
          </button>
        </div>
      </div>
    </article>
  `
};
