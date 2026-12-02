// ============================================================================
//  Composant : StyleAdvisor — Conseiller de style à partir d'une photo
//  Analyse 100 % locale (canvas) : la photo ne quitte jamais le navigateur.
//  Ce n'est pas un modèle d'IA visuelle : on lit la palette de la photo
//  (tonalité chaude/froide, luminosité) + les préférences choisies, puis on
//  note chaque pièce du catalogue (harmonie des couleurs, style, budget).
// ============================================================================
window.StyleAdvisor = {
  props: {
    show: { type: Boolean, default: false },
    products: { type: Array, required: true },
    currency: { type: String, default: "DT" }
  },
  components: { BaseModal: window.BaseModal },
  emits: ["close", "open-item", "load-look", "add-look-to-cart"],
  data() {
    return {
      photo: null,
      palette: null,
      vibe: "Tous",
      budget: 400,
      mood: "auto",
      looks: [],
      busy: false,
      error: ""
    };
  },
  watch: {
    show(v) { if (!v) this.error = ""; },
    vibe() { this.recompute(); },
    budget() { this.recompute(); },
    mood() { this.recompute(); }
  },
  methods: {
    hexToHsl(hex) {
      const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
      if (!m) return { h: 0, s: 0, l: 0.5 };
      const n = parseInt(m[1], 16);
      return this.rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
    },
    rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
      let h = 0, s = 0;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if (max === g) h = ((b - r) / d + 2) * 60;
        else h = ((r - g) / d + 4) * 60;
      }
      return { h, s, l };
    },
    isWarm(h) { return h < 70 || h >= 330; },
    isCool(h) { return h >= 170 && h < 290; },
    onPhoto(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) { this.error = "Choisissez un fichier image (JPG, PNG…)."; return; }
      this.error = ""; this.busy = true;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          const size = 64;
          c.width = size; c.height = size;
          const ctx = c.getContext("2d", { willReadFrequently: true });
          // on lit la zone centrale (là où se trouve le plus souvent la personne)
          const sw = img.width * 0.5, sh = img.height * 0.7;
          ctx.drawImage(img, (img.width - sw) / 2, img.height * 0.1, sw, sh, 0, 0, size, size);
          const d = ctx.getImageData(0, 0, size, size).data;
          let r = 0, g = 0, b = 0, n = 0;
          const buckets = {};
          for (let i = 0; i < d.length; i += 4) {
            r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
            const k = [d[i], d[i + 1], d[i + 2]].map(v => Math.round(v / 64) * 64).join(",");
            buckets[k] = (buckets[k] || 0) + 1;
          }
          const avg = this.rgbToHsl(r / n, g / n, b / n);
          const swatches = Object.entries(buckets).sort((a, b2) => b2[1] - a[1]).slice(0, 5)
            .map(([k]) => "rgb(" + k.split(",").map(v => Math.min(255, +v)).join(",") + ")");
          this.palette = {
            tone: this.isWarm(avg.h) && avg.s > 0.12 ? "chaude" : this.isCool(avg.h) && avg.s > 0.12 ? "froide" : "neutre",
            light: avg.l > 0.6 ? "claire" : avg.l < 0.35 ? "sombre" : "moyenne",
            swatches
          };
          // aperçu réduit
          const p = document.createElement("canvas");
          const ratio = Math.min(1, 360 / Math.max(img.width, img.height));
          p.width = img.width * ratio; p.height = img.height * ratio;
          p.getContext("2d").drawImage(img, 0, 0, p.width, p.height);
          this.photo = p.toDataURL("image/jpeg", 0.8);
          this.busy = false;
          this.recompute();
        };
        img.onerror = () => { this.busy = false; this.error = "Impossible de lire cette image."; };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    score(p) {
      let s = 0;
      const pal = this.palette;
      const col = this.hexToHsl((p.colors && p.colors[0] && p.colors[0].hex) || "#888888");
      const neutral = col.s < 0.15;
      if (neutral) s += 2;
      else if (pal.tone === "chaude" && this.isWarm(col.h)) s += 3;
      else if (pal.tone === "froide" && this.isCool(col.h)) s += 3;
      else if (pal.tone === "neutre") s += 1.5;
      // contraste avec la luminosité de la photo
      if (pal.light === "claire" && col.l < 0.5) s += 1.5;
      if (pal.light === "sombre" && col.l > 0.5) s += 1.5;
      if (this.mood === "clair" && col.l > 0.6) s += 2.5;
      if (this.mood === "fonce" && col.l < 0.35) s += 2.5;
      if (this.mood === "vif" && col.s > 0.5) s += 2.5;
      if (this.mood === "neutre" && neutral) s += 2.5;
      if (this.vibe !== "Tous") s += p.vibe === this.vibe ? 4 : -1;
      s += (p.rating || 4) / 5;
      return s;
    },
    best(list, n = 1) {
      return list.map(p => ({ p, s: this.score(p) })).sort((a, b) => b.s - a.s).slice(0, n).map(x => x.p);
    },
    reasonFor(p) {
      const col = (p.colors && p.colors[0]) || {};
      const h = this.hexToHsl(col.hex);
      const t = this.palette.tone;
      let why = h.s < 0.15 ? "teinte neutre qui s'associe à tout" :
        (t === "chaude" && this.isWarm(h.h)) ? "ton chaud en harmonie avec votre photo" :
        (t === "froide" && this.isCool(h.h)) ? "ton froid en harmonie avec votre photo" : "touche de contraste avec votre palette";
      if (this.vibe !== "Tous" && p.vibe === this.vibe) why += ` · style ${p.vibe}`;
      return why;
    },
    recompute() {
      if (!this.palette) return;
      const stock = this.products.filter(p => p.stock > 0);
      const bySlot = (slot, notCat) => stock.filter(p => p.slotType === slot && (!notCat || p.category !== notCat));
      const DRESS = "Robes & Soirée";
      const tops = this.best(bySlot("top"), 3);
      const bottoms = this.best(bySlot("bottom"), 3);
      const blazers = this.best(stock.filter(p => p.slotType === "layer" && p.category !== DRESS), 2);
      const dresses = this.best(stock.filter(p => p.category === DRESS), 2);
      const looks = [];
      const total = (a) => a.reduce((s, p) => s + p.price, 0);
      if (tops[0] && bottoms[0]) looks.push({ title: "Look quotidien", pieces: [tops[0], bottoms[0]] });
      if (tops[1] && bottoms[1] && blazers[0]) looks.push({ title: "Look chic", pieces: [blazers[0], tops[1], bottoms[1]] });
      if (dresses[0]) looks.push({ title: "Look robe", pieces: [dresses[0]] });
      if (tops[2] && bottoms[2]) looks.push({ title: "Look alternatif", pieces: [tops[2], bottoms[2]] });
      this.looks = looks
        .filter(l => total(l.pieces) <= this.budget)
        .map(l => ({ ...l, total: total(l.pieces), reasons: l.pieces.map(p => ({ id: p.id, text: this.reasonFor(p) })) }));
    },
    reason(look, id) {
      const r = look.reasons.find(x => x.id === id);
      return r ? r.text : "";
    },
    reset() { this.photo = null; this.palette = null; this.looks = []; }
  },
  template: `
    <base-modal :show="show" dialog-class="kora-modal-form" aria-label="Conseiller de style" @close="$emit('close')">
          <div class="p-4 p-lg-5">
            <span class="shelf-tag" style="background:#18181b;color:#fff;">CONSEILLER DE STYLE</span>
            <h2 class="h3 mt-2 mb-1">Quel outfit vous irait bien ?</h2>
            <p class="text-muted small mb-4">Ajoutez votre photo : on lit sa palette de couleurs et on compose des looks du catalogue. La photo reste sur votre appareil, elle n'est envoyée nulle part.</p>

            <div class="row g-4">
              <div class="col-lg-4">
                <label class="form-label small fw-semibold">Votre photo</label>
                <input type="file" accept="image/*" class="form-control form-control-sm mb-2" @change="onPhoto" />
                <div v-if="busy" class="small text-muted">Analyse…</div>
                <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
                <img v-if="photo" :src="photo" alt="Votre photo" class="img-fluid rounded mb-2" style="max-height:260px;object-fit:cover;width:100%" />
                <div v-if="palette" class="small mb-3">
                  <div class="d-flex gap-1 mb-1"><span v-for="c in palette.swatches" :key="c" :style="{background:c,width:'22px',height:'22px',borderRadius:'50%',border:'1px solid #0002'}"></span></div>
                  Palette <strong>{{ palette.tone }}</strong>, ambiance <strong>{{ palette.light }}</strong>.
                  <button type="button" class="btn btn-link btn-sm p-0 ms-1" @click="reset">Changer</button>
                </div>

                <label class="form-label small fw-semibold">Style</label>
                <select class="form-select form-select-sm mb-2" v-model="vibe">
                  <option v-for="v in ['Tous','Editorial','Streetwear','Coquette','Soirée','Sporty']" :key="v" :value="v">{{ v }}</option>
                </select>
                <label class="form-label small fw-semibold">Couleurs préférées</label>
                <select class="form-select form-select-sm mb-2" v-model="mood">
                  <option value="auto">Au choix de l'outil</option>
                  <option value="clair">Claires</option>
                  <option value="fonce">Foncées</option>
                  <option value="vif">Vives</option>
                  <option value="neutre">Neutres</option>
                </select>
                <label class="form-label small fw-semibold">Budget par look : {{ budget }} {{ currency }}</label>
                <input type="range" class="form-range" min="100" max="800" step="10" v-model.number="budget" />
              </div>

              <div class="col-lg-8">
                <div v-if="!palette" class="text-muted small p-4 text-center border rounded">Ajoutez une photo pour voir vos looks personnalisés.</div>
                <div v-else-if="!looks.length" class="text-muted small p-4 text-center border rounded">Aucun look dans ce budget — augmentez-le un peu.</div>
                <div v-for="look in looks" :key="look.title" class="border rounded p-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong>{{ look.title }}</strong><span class="small">{{ look.total }} {{ currency }}</span>
                  </div>
                  <div class="d-flex gap-3 flex-wrap">
                    <div v-for="p in look.pieces" :key="p.id" style="width:130px;cursor:pointer" @click="$emit('open-item', p)">
                      <img :src="p.image" :alt="p.name" class="img-fluid rounded" style="aspect-ratio:3/4;object-fit:cover;width:100%" />
                      <div class="small fw-semibold mt-1">{{ p.name }}</div>
                      <div class="small text-muted" style="font-size:.72rem">{{ reason(look, p.id) }}</div>
                    </div>
                  </div>
                  <div class="d-flex gap-2 mt-3">
                    <button type="button" class="btn btn-kora-outline btn-sm" @click="$emit('load-look', look)">Voir dans le Studio</button>
                    <button type="button" class="btn btn-kora-primary btn-sm" @click="$emit('add-look-to-cart', look.pieces)">Ajouter au panier (-15%)</button>
                  </div>
                </div>
                <p v-if="looks.length" class="small text-muted">Conseils basés sur les couleurs de votre photo et vos préférences — pas sur votre physique.</p>
              </div>
            </div>
          </div>
    </base-modal>
  `
};
