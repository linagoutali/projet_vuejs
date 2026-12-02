// ============================================================================
//  Composant : CategoryShelf — Rayon éditorial avec transitions & scroll reveal
// ============================================================================
window.CategoryShelf = {
  components: { GarmentCard: window.GarmentCard },
  props: {
    categoryMeta: { type: Object, required: true },
    items: { type: Array, required: true },
    index: { type: Number, default: 0 },
    currency: { type: String, default: "DT" },
    wishlist: { type: Array, default: () => [] },
    outfitIds: { type: Array, default: () => [] },
    isIsolated: { type: Boolean, default: false }
  },
  emits: ["focus-category", "open-item", "add-to-cart", "toggle-wish", "toggle-outfit"],
  data() {
    return { collapsed: false };
  },
  computed: {
    editorialNum() {
      return String(this.index + 1).padStart(2, "0");
    }
  },
  template: `
    <section class="category-shelf kora-reveal" v-reveal :style="{ '--cat-accent': categoryMeta.accent, '--cat-tint': categoryMeta.tint }">
      <div class="shelf-header">
        <div class="shelf-title-wrap">
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="shelf-index">{{ editorialNum }}</span>
            <span class="shelf-tag shelf-tag-themed mb-0">
              {{ categoryMeta.badge }}
            </span>
          </div>
          <div class="d-flex align-items-baseline gap-2 flex-wrap">
            <h2 class="shelf-title">{{ categoryMeta.name }}</h2>
            <span class="shelf-count">{{ items.length }} {{ items.length > 1 ? 'pièces' : 'pièce' }}</span>
          </div>
          <p class="shelf-sub">{{ categoryMeta.subtitle }}</p>
        </div>

        <div class="shelf-actions">
          <button v-if="!isIsolated" type="button" class="btn btn-kora-ghost btn-sm" @click="collapsed = !collapsed">
            {{ collapsed ? 'Déplier' : 'Réduire' }}
          </button>
          <button type="button" class="btn btn-kora-outline btn-sm"
                  @click="$emit('focus-category', isIsolated ? 'Toutes' : categoryMeta.name)">
            {{ isIsolated ? '← Toutes les catégories' : 'Isoler ce rayon →' }}
          </button>
        </div>
      </div>

      <transition name="kora-collapse">
        <div v-show="!collapsed">
          <transition-group name="kora-card" tag="div" class="row g-3 g-lg-4 mt-1">
            <div class="col-6 col-md-4 col-xl-3" v-for="item in items" :key="item.id">
              <garment-card
                :item="item"
                :currency="currency"
                :is-wished="wishlist.includes(item.id)"
                :is-in-outfit="outfitIds.includes(item.id)"
                @open="$emit('open-item', $event)"
                @add-to-cart="$emit('add-to-cart', $event)"
                @toggle-wish="$emit('toggle-wish', $event)"
                @toggle-outfit="$emit('toggle-outfit', $event)"
              />
            </div>
          </transition-group>
        </div>
      </transition>
    </section>
  `
};
