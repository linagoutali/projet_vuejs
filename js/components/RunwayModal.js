// ============================================================================
//  Composant : RunwayModal — Défilé Éditorial Cinématique (Ken Burns + Shop)
// ============================================================================
window.RunwayModal = {
  props: {
    show: { type: Boolean, default: false },
    products: { type: Array, required: true },
    currency: { type: String, default: "DT" },
    outfitIds: { type: Array, default: () => [] }
  },
  emits: ["close", "open-item", "toggle-outfit", "add-to-cart"],
  data() {
    return {
      currentIndex: 0,
      isPlaying: true,
      progress: 0,
      timer: null,
      durationMs: 5200
    };
  },
  computed: {
    slides() {
      // Sélection éditoriale variée à travers les catégories
      const featured = this.products.filter(p => p.featured);
      const rest = this.products.filter(p => !p.featured && p.stock > 0);
      const combined = [...featured, ...rest.slice(0, 5)];
      return combined.length ? combined : this.products;
    },
    currentSlide() {
      return this.slides[this.currentIndex] || null;
    },
    isInOutfit() {
      return this.currentSlide ? this.outfitIds.includes(this.currentSlide.id) : false;
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.currentIndex = 0;
        this.progress = 0;
        this.isPlaying = true;
        this.startTicker();
        window.addEventListener("keydown", this.handleKeys);
      } else {
        this.stopTicker();
        window.removeEventListener("keydown", this.handleKeys);
      }
    }
  },
  beforeUnmount() {
    this.stopTicker();
    window.removeEventListener("keydown", this.handleKeys);
  },
  methods: {
    handleKeys(e) {
      if (!this.show) return;
      if (e.key === "ArrowRight") this.next();
      else if (e.key === "ArrowLeft") this.prev();
      else if (e.key === " ") {
        e.preventDefault();
        this.togglePlay();
      }
    },
    startTicker() {
      this.stopTicker();
      const step = 50;
      this.timer = setInterval(() => {
        if (!this.isPlaying) return;
        this.progress += (step / this.durationMs) * 100;
        if (this.progress >= 100) {
          this.next();
        }
      }, step);
    },
    stopTicker() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying;
    },
    next() {
      this.progress = 0;
      this.currentIndex = (this.currentIndex + 1) % this.slides.length;
    },
    prev() {
      this.progress = 0;
      this.currentIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
    },
    goTo(idx) {
      this.progress = 0;
      this.currentIndex = idx;
    }
  },
  template: `
    <transition name="kora-modal">
      <div v-if="show && currentSlide" class="runway-backdrop" @click.self="$emit('close')">
        <div class="runway-stage" role="dialog" aria-modal="true" aria-label="Défilé Éditorial KŌRA">
          <!-- Barres de progression façon Lookbook Stories -->
          <div class="runway-progress-bars">
            <button v-for="(s, idx) in slides" :key="s.id" type="button"
                    class="runway-bar-track" @click="goTo(idx)"
                    :aria-label="'Passage ' + (idx + 1)">
              <span class="runway-bar-fill"
                    :style="{ width: idx < currentIndex ? '100%' : idx === currentIndex ? progress + '%' : '0%' }"></span>
            </button>
          </div>

          <!-- Top Controls -->
          <div class="runway-topbar">
            <div class="runway-kicker">
              <span class="runway-live-dot"></span>
              DÉFILÉ ÉDITORIAL · PASSAGE {{ String(currentIndex + 1).padStart(2, '0') }} / {{ String(slides.length).padStart(2, '0') }}
            </div>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="runway-ctrl-btn" @click="togglePlay" :title="isPlaying ? 'Pause (Espace)' : 'Lecture (Espace)'">
                {{ isPlaying ? '❚❚ Pause' : '▶ Lecture' }}
              </button>
              <button type="button" class="runway-ctrl-btn" @click="$emit('close')" aria-label="Fermer le défilé">✕</button>
            </div>
          </div>

          <div class="row g-0 flex-grow-1 align-items-stretch runway-content">
            <!-- Visuel Ken Burns -->
            <div class="col-lg-7 runway-media-col">
              <transition name="kora-runway-slide" mode="out-in">
                <div class="runway-photo-frame" :key="currentSlide.id">
                  <img :src="currentSlide.image" :alt="currentSlide.name" class="runway-kenburns" />
                  <div class="runway-watermark">KŌRA // {{ currentSlide.vibe.toUpperCase() }}</div>
                </div>
              </transition>

              <button type="button" class="runway-arrow runway-arrow-prev" @click="prev" aria-label="Précédent">‹</button>
              <button type="button" class="runway-arrow runway-arrow-next" @click="next" aria-label="Suivant">›</button>
            </div>

            <!-- Fiche éditoriale animée -->
            <div class="col-lg-5 runway-info-col">
              <transition name="kora-fade-up" mode="out-in">
                <div :key="currentSlide.id" class="d-flex flex-column h-100">
                  <div class="d-flex align-items-center gap-2 mb-3 flex-wrap">
                    <span class="shelf-tag mb-0" style="background: rgba(255,255,255,0.14); color:#fff;">{{ currentSlide.category }}</span>
                    <span class="g-badge g-badge-vibe">{{ currentSlide.vibe }}</span>
                  </div>

                  <div class="small text-uppercase opacity-75 fw-semibold">{{ currentSlide.brand }}</div>
                  <h2 class="display-6 serif-font mt-1 mb-3 text-white">{{ currentSlide.name }}</h2>
                  <p class="opacity-75 mb-4">{{ currentSlide.description }}</p>

                  <div class="runway-fabric-box mb-4">
                    <small class="text-uppercase opacity-50 d-block mb-1">Matière & Finition</small>
                    <span>{{ currentSlide.fabric }}</span>
                  </div>

                  <div class="d-flex align-items-baseline gap-3 mb-4">
                    <span class="fs-2 fw-bold text-white">{{ currentSlide.price }} {{ currency }}</span>
                    <del v-if="currentSlide.oldPrice" class="opacity-50">{{ currentSlide.oldPrice }} {{ currency }}</del>
                  </div>

                  <div class="d-grid gap-2 mt-auto">
                    <button type="button" class="btn btn-light rounded-pill fw-semibold py-2"
                            :disabled="currentSlide.stock <= 0"
                            @click="$emit('add-to-cart', { item: currentSlide, size: (currentSlide.sizes && currentSlide.sizes[0]) || 'M' })">
                      {{ currentSlide.stock > 0 ? '+ Ajouter au panier' : 'Épuisé' }}
                    </button>
                    <div class="d-flex gap-2">
                      <button type="button" class="btn btn-outline-light rounded-pill flex-grow-1"
                              @click="$emit('toggle-outfit', currentSlide)">
                        {{ isInOutfit ? '✓ Dans le Studio Look' : '+ Essayer dans Studio' }}
                      </button>
                      <button type="button" class="btn btn-outline-light rounded-pill"
                              @click="$emit('close'); $emit('open-item', currentSlide)">
                        Détails →
                      </button>
                    </div>
                  </div>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </div>
    </transition>
  `
};
