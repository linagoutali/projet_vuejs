// ============================================================================
//  Composant : Viewer360 — Visionneuse 3D d'un vêtement
//  • Rotation 360° à la souris / au doigt (pointer events + inertie)
//  • Zoom (molette ou curseur) + déplacement quand on est zoomé
//  • Loupe « détail du tissu » (texture + agrandissement de la photo)
//  • Si le produit possède `frames: [...]` (photos prises tous les X°), la
//    visionneuse bascule en vrai 360° photo ; sinon la photo est montée sur un
//    volume 3D (face / dos / épaisseur) en CSS 3D.
// ============================================================================
window.Viewer360 = {
  components: { BaseModal: window.BaseModal },
  inject: ["formatPrice"],
  props: {
    item: { type: Object, default: null }
  },
  emits: ["close", "add-to-cart"],
  data() {
    return {
      rotY: 0,
      tilt: -6,
      zoom: 1,
      panX: 0,
      panY: 0,
      vel: 0,
      goal: null,
      auto: true,
      dragging: false,
      lastX: 0,
      lastY: 0,
      lens: false,
      lensState: { on: false, x: 0, y: 0, imgW: 0, imgH: 0, imgX: 0, imgY: 0 },
      colorIndex: 0,
      raf: 0
    };
  },
  computed: {
    open() { return !!this.item; },
    angle() { return ((Math.round(this.rotY) % 360) + 360) % 360; },
    frames() { return (this.item && Array.isArray(this.item.frames) && this.item.frames.length >= 4) ? this.item.frames : null; },
    frameSrc() {
      if (!this.frames) return "";
      const idx = Math.round((this.angle / 360) * this.frames.length) % this.frames.length;
      return this.frames[idx];
    },
    isFront() { return this.angle < 38 || this.angle > 322; },
    activeColor() {
      const cols = (this.item && this.item.colors) || [];
      return cols[this.colorIndex] || cols[0] || { name: "Couleur d'origine", hex: "#cfc7bb" };
    },
    fabricChips() {
      return ((this.item && this.item.fabric) || "").split("·").map(s => s.trim()).filter(Boolean);
    },
    slices() { return [-10, -5, 0, 5, 10]; },
    objectStyle() {
      const t = "translate3d(" + this.panX + "px," + this.panY + "px,0) scale(" + this.zoom + ") ";
      return { transform: t + "rotateX(" + (this.frames ? 0 : this.tilt) + "deg) rotateY(" + (this.frames ? 0 : this.rotY) + "deg)" };
    },
    lensStyle() {
      const s = this.lensState;
      return { left: s.x + "px", top: s.y + "px" };
    },
    lensImgStyle() {
      const s = this.lensState;
      return { width: s.imgW + "px", height: s.imgH + "px", left: s.imgX + "px", top: s.imgY + "px" };
    }
  },
  watch: {
    open(v) {
      if (v) { this.reset(); this.startLoop(); } else { this.stopLoop(); }
    },
    item() { this.colorIndex = 0; }
  },
  mounted() { if (this.open) { this.reset(); this.startLoop(); } },
  beforeUnmount() { this.stopLoop(); },
  methods: {
    reset() {
      this.rotY = 20; this.tilt = -6; this.zoom = 1; this.panX = 0; this.panY = 0;
      this.vel = 0; this.goal = null; this.auto = true; this.lens = false;
      this.lensState.on = false; this.colorIndex = 0;
    },
    startLoop() {
      this.stopLoop();
      const tick = () => {
        if (!this.dragging) {
          if (this.goal !== null) {
            this.rotY += (this.goal - this.rotY) * 0.16;
            if (Math.abs(this.goal - this.rotY) < 0.4) { this.rotY = this.goal; this.goal = null; }
          } else if (Math.abs(this.vel) > 0.05) {
            this.rotY += this.vel;
            this.vel *= 0.94;
          } else if (this.auto && !this.lens) {
            this.rotY += 0.45;
          }
        }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    stopLoop() { cancelAnimationFrame(this.raf); this.raf = 0; },
    onDown(e) {
      this.dragging = true;
      this.auto = false;
      this.goal = null;
      this.vel = 0;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    },
    onMove(e) {
      if (this.lens) this.moveLens(e);
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (this.zoom > 1.05) {
        const lim = 160 * this.zoom;
        this.panX = Math.max(-lim, Math.min(lim, this.panX + dx));
        this.panY = Math.max(-lim, Math.min(lim, this.panY + dy));
      } else {
        this.rotY += dx * 0.6;
        this.vel = dx * 0.6;
        this.tilt = Math.max(-18, Math.min(10, this.tilt + dy * 0.1));
      }
    },
    onUp() { this.dragging = false; },
    onWheel(e) { this.setZoom(this.zoom - e.deltaY * 0.0025); },
    setZoom(v) {
      this.zoom = Math.max(1, Math.min(3, Math.round(v * 100) / 100));
      if (this.zoom <= 1.05) { this.panX = 0; this.panY = 0; }
    },
    goTo(deg) {
      this.auto = false;
      this.vel = 0;
      const delta = ((deg - this.rotY) % 360 + 540) % 360 - 180;
      this.goal = this.rotY + delta;
    },
    toggleAuto() { this.auto = !this.auto; this.vel = 0; if (this.auto) this.lens = false; },
    toggleLens() {
      this.lens = !this.lens;
      this.lensState.on = false;
      if (this.lens) { this.auto = false; this.goTo(0); if (this.zoom < 1.3) this.setZoom(1.3); }
    },
    moveLens(e) {
      const face = this.$refs.face;
      const stage = this.$refs.stage;
      if (!face || !stage) return;
      const fr = face.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      const inside = e.clientX >= fr.left && e.clientX <= fr.right && e.clientY >= fr.top && e.clientY <= fr.bottom;
      if (!inside || !this.isFront || this.frames) { this.lensState.on = false; return; }
      const M = 2.6, R = 70;
      const rx = (e.clientX - fr.left) / fr.width;
      const ry = (e.clientY - fr.top) / fr.height;
      const imgW = fr.width * M, imgH = fr.height * M;
      this.lensState = {
        on: true,
        x: e.clientX - sr.left,
        y: e.clientY - sr.top,
        imgW, imgH,
        imgX: -(rx * imgW - R),
        imgY: -(ry * imgH - R)
      };
    },
    addToCart() {
      const sizes = this.item.sizes || [];
      const size = sizes.includes("M") ? "M" : (sizes[0] || "M");
      this.$emit("add-to-cart", { item: this.item, size, color: this.activeColor.name });
    }
  },
  template: `
    <base-modal :show="open" dialog-class="viewer-dialog" aria-label="Visionneuse 3D du vêtement" @close="$emit('close')">
      <div v-if="item" class="row g-0">
        <div class="col-lg-8">
          <div ref="stage" class="v360-stage" :class="{ 'is-dragging': dragging, 'is-lens': lens }"
               @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"
               @pointerleave="lensState.on = false" @wheel.prevent="onWheel"
               role="img" :aria-label="'Vue 3D de ' + item.name + ', ' + angle + ' degrés'">
            <div class="v360-floor" aria-hidden="true"></div>
            <div class="v360-scene">
              <div class="v360-object" :style="objectStyle">
                <!-- Mode vrai 360° photo (si frames[] fourni) -->
                <div v-if="frames" class="v360-face v360-flat">
                  <img :src="frameSrc" :alt="item.name" draggable="false" />
                </div>
                <!-- Mode volume 3D à partir d'une seule photo -->
                <template v-else>
                  <div v-for="z in slices" :key="'s' + z" class="v360-face v360-slice" :style="{ transform: 'translateZ(' + z + 'px)' }">
                    <img :src="item.image" alt="" draggable="false" />
                  </div>
                  <div ref="face" class="v360-face v360-front" style="transform: translateZ(13px)">
                    <img :src="item.image" :alt="item.name" draggable="false" />
                    <span class="v360-weave" aria-hidden="true"></span>
                  </div>
                  <div class="v360-face v360-back" style="transform: rotateY(180deg) translateZ(13px)">
                    <img :src="item.image" alt="" draggable="false" />
                    <span class="v360-back-tint" :style="{ background: activeColor.hex }"></span>
                    <span class="v360-weave" aria-hidden="true"></span>
                    <span class="v360-back-label">DOS</span>
                  </div>
                </template>
              </div>
            </div>

            <!-- Loupe détail du tissu -->
            <div v-show="lensState.on" class="v360-lens" :style="lensStyle" aria-hidden="true">
              <img :src="item.image" :style="lensImgStyle" draggable="false" />
              <span class="v360-weave v360-weave-strong"></span>
            </div>

            <span class="v360-angle">{{ angle }}°</span>
            <span class="v360-hint">
              <template v-if="lens && !isFront">Tournez la pièce face avant pour la loupe</template>
              <template v-else-if="lens">🔬 Survolez la pièce pour voir le tissu</template>
              <template v-else-if="zoom > 1.05">✋ Glissez pour déplacer · molette pour zoomer</template>
              <template v-else>↔ Glissez pour tourner · molette pour zoomer</template>
            </span>
          </div>
        </div>

        <div class="col-lg-4 v360-panel">
          <span class="shelf-tag" style="background:#18181b;color:#fff;">VUE 3D</span>
          <h2 class="h5 mt-2 mb-1">{{ item.name }}</h2>
          <div class="text-muted small mb-3">{{ item.brand }} · <strong class="text-body">{{ formatPrice(item.price) }}</strong></div>

          <div class="v360-block">
            <div class="v360-label">Angle de vue</div>
            <div class="d-flex gap-1 flex-wrap">
              <button type="button" class="size-pill" @click="goTo(0)">Face</button>
              <button type="button" class="size-pill" @click="goTo(90)">Profil</button>
              <button type="button" class="size-pill" @click="goTo(180)">Dos</button>
              <button type="button" class="size-pill" @click="goTo(270)">Profil G</button>
            </div>
            <input type="range" class="form-range mt-2" min="0" max="359" step="1" :value="angle"
                   @input="auto = false; goal = null; rotY = Number($event.target.value)" aria-label="Rotation 360 degrés" />
          </div>

          <div class="v360-block">
            <div class="v360-label d-flex justify-content-between"><span>Zoom</span><span>×{{ zoom.toFixed(1) }}</span></div>
            <input type="range" class="form-range" min="1" max="3" step="0.05" :value="zoom"
                   @input="setZoom(Number($event.target.value))" aria-label="Niveau de zoom" />
          </div>

          <div class="v360-block d-flex gap-2 flex-wrap">
            <button type="button" class="btn btn-sm" :class="auto ? 'btn-kora-primary' : 'btn-kora-outline'" @click="toggleAuto">
              {{ auto ? '⏸ Pause' : '⟲ Rotation auto' }}
            </button>
            <button type="button" class="btn btn-sm" :class="lens ? 'btn-kora-primary' : 'btn-kora-outline'" @click="toggleLens" :disabled="!!frames">
              🔬 Détail tissu
            </button>
            <button type="button" class="btn btn-sm btn-kora-ghost" @click="reset">Réinitialiser</button>
          </div>

          <div class="v360-block" v-if="item.colors && item.colors.length">
            <div class="v360-label">Couleur du dos : {{ activeColor.name }}</div>
            <div class="d-flex gap-2">
              <button v-for="(c, i) in item.colors" :key="c.name" type="button" class="modal-color-btn"
                      :class="{ active: colorIndex === i }" :style="{ backgroundColor: c.hex }"
                      :title="c.name" :aria-label="c.name" @click="colorIndex = i"></button>
            </div>
          </div>

          <div class="v360-block" v-if="fabricChips.length">
            <div class="v360-label">Matière & tissu</div>
            <div class="d-flex gap-1 flex-wrap">
              <span v-for="chip in fabricChips" :key="chip" class="v360-chip">{{ chip }}</span>
            </div>
          </div>

          <p class="v360-note">
            <template v-if="frames">360° réel : {{ frames.length }} photos prises autour du vêtement.</template>
            <template v-else>Aperçu 3D simulé à partir de la photo du produit (face, dos et épaisseur).</template>
          </p>

          <button type="button" class="btn btn-kora-primary w-100 mt-auto" :disabled="item.stock <= 0" @click="addToCart">
            {{ item.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock' }}
          </button>
        </div>
      </div>
    </base-modal>
  `
};
