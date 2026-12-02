// ============================================================================
//  Composant : OutfitStudio — Mix & Match, Oracle de Style, ADN Chromatique & Flatlay
// ============================================================================
window.OutfitStudio = {
  props: {
    products: { type: Array, required: true },
    outfitSlots: { type: Object, required: true }, // { top: item|null, bottom: item|null, layer: item|null }
    savedLooks: { type: Array, default: () => [] },
    currency: { type: String, default: "DT" }
  },
  emits: ["set-slot", "clear-slot", "clear-all", "save-look", "delete-look", "add-look-to-cart", "load-look", "open-item", "notify"],
  data() {
    return {
      lookTitle: "",
      lookOccasion: "Street",
      lookNote: "",
      moodBg: "#f5f1ea",
      boardLayout: "grid", // grid | flatlay
      weatherMood: "Soleil Tunis",
      styleMood: "Editorial",
      oracleReason: "",
      formError: ""
    };
  },
  computed: {
    activePieces() {
      return [this.outfitSlots.layer, this.outfitSlots.top, this.outfitSlots.bottom].filter(Boolean);
    },
    rawTotal() {
      return this.activePieces.reduce((sum, p) => sum + p.price, 0);
    },
    hasBundleDiscount() {
      return this.activePieces.length >= 2;
    },
    bundleDiscount() {
      return this.hasBundleDiscount ? Math.round(this.rawTotal * 0.15) : 0;
    },
    finalLookPrice() {
      return this.rawTotal - this.bundleDiscount;
    },
    topChoices() {
      return this.products.filter(p => p.slotType === "top" && p.stock > 0);
    },
    bottomChoices() {
      return this.products.filter(p => p.slotType === "bottom" && p.stock > 0);
    },
    layerChoices() {
      return this.products.filter(p => p.slotType === "layer" && p.stock > 0);
    },
    colorDNA() {
      const seen = new Set();
      const swatches = [];
      this.activePieces.forEach(p => {
        (p.colors || []).forEach(c => {
          if (!seen.has(c.hex)) {
            seen.add(c.hex);
            swatches.push(c);
          }
        });
      });
      return swatches;
    },
    harmonyScore() {
      if (this.activePieces.length === 0) return 0;
      if (this.activePieces.length === 1) return 42;
      const vibes = new Set(this.activePieces.map(p => p.vibe));
      const base = this.activePieces.length === 3 ? 96 : 84;
      return vibes.size === 1 ? Math.min(99, base + 3) : base - (vibes.size - 1) * 4;
    },
    harmonyLabel() {
      if (this.activePieces.length === 0) return "Sélectionnez au moins 2 pièces pour composer votre silhouette.";
      if (this.activePieces.length === 1) return "Ajoutez une 2e pièce pour débloquer -15 % Studio Look.";
      const vibes = new Set(this.activePieces.map(p => p.vibe));
      return vibes.size === 1
        ? `Cohérence ${this.harmonyScore}% · Silhouette ${[...vibes][0]} maîtrisée`
        : `Mix & Match Audacieux (${[...vibes].join(" × ")}) · -15 % appliqué`;
    },
    slotDefinitions() {
      return [
        { key: "layer", label: "1. Couche / Robe", items: this.layerChoices },
        { key: "top", label: "2. Haut / Maille", items: this.topChoices },
        { key: "bottom", label: "3. Bas / Denim", items: this.bottomChoices }
      ];
    },
    curatedPresets() {
      return [
        {
          id: "seoul-campus",
          label: "Séoul Campus",
          badge: "Streetwear",
          ids: { layer: 301, top: 101, bottom: 502 },
          note: "Blazer Camel structuré sur hoodie Varsity & denim baggy."
        },
        {
          id: "tunis-editorial",
          label: "Tunis Éditorial",
          badge: "Coquette",
          ids: { layer: 301, top: 201, bottom: 504 },
          note: "Cardigan pointelle ivoire & pantalon tailleur gris."
        },
        {
          id: "minuit-gala",
          label: "Minuit Gala",
          badge: "Soirée",
          ids: { layer: 402, top: 202, bottom: null },
          note: "Robe corset voile noire adoucie par le cardigan étoiles marine."
        }
      ];
    }
  },
  methods: {
    applyPreset(preset) {
      ["layer", "top", "bottom"].forEach(slotKey => {
        const id = preset.ids[slotKey];
        const found = this.products.find(p => p.id === id && p.stock > 0);
        if (found) this.$emit("set-slot", { slot: slotKey, item: found });
        else this.$emit("clear-slot", slotKey);
      });
      this.oracleReason = `Look Signature « ${preset.label} » : ${preset.note}`;
      this.lookTitle = preset.label;
    },
    submitLook() {
      this.formError = "";
      if (this.activePieces.length < 2) {
        this.formError = "Ajoutez au moins 2 pièces au moodboard avant d'enregistrer.";
        return;
      }
      if (!this.lookTitle.trim()) {
        this.formError = "Donnez un nom à votre tenue (ex : Campus Séoul).";
        return;
      }
      this.$emit("save-look", {
        id: Date.now(),
        title: this.lookTitle.trim(),
        occasion: this.lookOccasion,
        note: this.lookNote.trim(),
        moodBg: this.moodBg,
        pieces: this.activePieces.map(p => ({ ...p })),
        total: this.finalLookPrice
      });
      this.lookTitle = "";
      this.lookNote = "";
    },
    cycleSlot(slotKey, items, dir) {
      if (!items.length) return;
      const current = this.outfitSlots[slotKey];
      if (!current) {
        this.$emit("set-slot", { slot: slotKey, item: items[0] });
        return;
      }
      const idx = items.findIndex(i => i.id === current.id);
      const nextIdx = (idx + dir + items.length) % items.length;
      this.$emit("set-slot", { slot: slotKey, item: items[nextIdx] });
    },
    autoCompose() {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)] || null;
      const top = pick(this.topChoices);
      const bottom = pick(this.bottomChoices);
      const layer = pick(this.layerChoices);
      if (top) this.$emit("set-slot", { slot: "top", item: top });
      if (bottom) this.$emit("set-slot", { slot: "bottom", item: bottom });
      if (layer) this.$emit("set-slot", { slot: "layer", item: layer });
      this.oracleReason = "Sélection spontanée du Studio : un équilibre entre volume et contraste.";
    },
    consultOracle() {
      const preferVibe = this.styleMood;
      const pickSmart = (list, needLayer) => {
        if (!list.length) return null;
        const vibeMatches = list.filter(p => p.vibe === preferVibe);
        const pool = vibeMatches.length ? vibeMatches : list;
        if (needLayer && this.weatherMood === "Soleil Tunis") {
          // Privilégier les pièces légères ou robes quand il fait chaud
          const airy = pool.filter(p => !p.name.toLowerCase().includes("laine"));
          if (airy.length) return airy[Math.floor(Math.random() * airy.length)];
        }
        return pool[Math.floor(Math.random() * pool.length)];
      };

      const top = pickSmart(this.topChoices, false);
      const bottom = pickSmart(this.bottomChoices, false);
      const layer = pickSmart(this.layerChoices, true);

      if (top) this.$emit("set-slot", { slot: "top", item: top });
      if (bottom) this.$emit("set-slot", { slot: "bottom", item: bottom });
      if (layer) this.$emit("set-slot", { slot: "layer", item: layer });

      const reasons = {
        "Soleil Tunis": `Ambiance ${preferVibe} pensée pour la lumière méditerranéenne : superposition respirante et ligne fluide.`,
        "Brise Soirée": `Allure ${preferVibe} nocturne : contraste de textures et coupe structurée pour la tombée du jour.`,
        "Pluie Séoul": `Silhouette ${preferVibe} inspirée de Hongdae : layering enveloppant et proportions oversize.`
      };
      this.oracleReason = reasons[this.weatherMood] || `Silhouette ${preferVibe} équilibrée.`;
      if (!this.lookTitle) {
        this.lookTitle = `${preferVibe} · ${this.weatherMood.split(" ")[0]}`;
      }
    },
    async copyLookSummary() {
      if (!this.activePieces.length) return;
      const title = this.lookTitle.trim() || "Mon Look KŌRA";
      const lines = [
        `✦ KŌRA STUDIO — ${title}`,
        ...this.activePieces.map(p => `• ${p.name} (${p.brand}) — ${p.price} ${this.currency}`),
        this.hasBundleDiscount
          ? `Total Studio (-15%) : ${this.finalLookPrice} ${this.currency} (au lieu de ${this.rawTotal} ${this.currency})`
          : `Total : ${this.finalLookPrice} ${this.currency}`
      ];
      if (this.lookNote.trim()) lines.push(`Note : « ${this.lookNote.trim()} »`);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(lines.join("\n"));
          this.$emit("notify", { message: "Fiche Look copiée dans le presse-papiers 📋", type: "accent" });
          return;
        }
      } catch {
        // Fallback below
      }
      this.$emit("notify", { message: "Copie non supportée par ce navigateur", type: "default" });
    }
  },
  template: `
    <section class="studio-section py-4">
      <div class="studio-banner mb-4">
        <div>
          <span class="shelf-tag" style="background:#18181b;color:#fff;">FONCTION UNIQUE · MIX & MATCH</span>
          <h2 class="section-title mt-2 mb-1">Studio de Tenues KŌRA</h2>
          <p class="text-muted mb-0">
            Combinez librement vos pièces par catégorie (Couche / Blazer, Haut / Maille, Jean / Bas) et obtenez
            <strong>-15 % automatique</strong> dès 2 pièces associées.
          </p>
        </div>
        <div class="d-flex gap-2 flex-wrap align-items-center">
          <div class="mode-switch" aria-label="Disposition du moodboard">
            <button type="button" :class="{ active: boardLayout === 'grid' }" @click="boardLayout = 'grid'">Grille</button>
            <button type="button" :class="{ active: boardLayout === 'flatlay' }" @click="boardLayout = 'flatlay'">Polaroid</button>
            <button type="button" :class="{ active: boardLayout === 'silhouette' }" @click="boardLayout = 'silhouette'">Silhouette</button>
          </div>
          <button type="button" class="btn btn-kora-outline" @click="autoCompose">🎲 Aléatoire</button>
          <button v-if="activePieces.length" type="button" class="btn btn-kora-ghost" @click="$emit('clear-all'); oracleReason = ''">Réinitialiser</button>
        </div>
      </div>

      <!-- LOOKS SIGNATURE DE LA RÉDACTION (1 clic) -->
      <div class="presets-strip mb-3">
        <span class="small fw-bold text-uppercase text-muted" style="letter-spacing:0.08em;">Looks Signature :</span>
        <button v-for="preset in curatedPresets" :key="preset.id" type="button"
                class="preset-pill" @click="applyPreset(preset)">
          <span class="preset-dot"></span>
          <span>{{ preset.label }}</span>
          <small class="opacity-75">· {{ preset.badge }}</small>
        </button>
      </div>

      <!-- ORACLE DE STYLE (Original) -->
      <div class="oracle-bar mb-4">
        <div class="row g-2 align-items-center">
          <div class="col-lg-3">
            <div class="d-flex align-items-center gap-2">
              <span class="oracle-orb">✦</span>
              <div>
                <div class="fw-bold small text-uppercase">Oracle de Style</div>
                <div class="small text-muted">Styliste contextuel</div>
              </div>
            </div>
          </div>
          <div class="col-sm-6 col-lg-3">
            <select class="form-select form-select-sm" v-model="weatherMood" aria-label="Météo et lieu">
              <option value="Soleil Tunis">☀️ Soleil Tunis</option>
              <option value="Brise Soirée">🌙 Brise Soirée</option>
              <option value="Pluie Séoul">🌧️ Pluie Séoul</option>
            </select>
          </div>
          <div class="col-sm-6 col-lg-3">
            <select class="form-select form-select-sm" v-model="styleMood" aria-label="Ambiance désirée">
              <option value="Editorial">✨ Editorial</option>
              <option value="Streetwear">⚡ Streetwear</option>
              <option value="Coquette">🎀 Coquette</option>
              <option value="Soirée">🖤 Soirée</option>
            </select>
          </div>
          <div class="col-lg-3 text-lg-end">
            <button type="button" class="btn btn-kora-primary btn-sm w-100" @click="consultOracle">
              ✨ Générer ma Silhouette
            </button>
          </div>
        </div>
        <transition name="kora-fade-up">
          <div v-if="oracleReason" class="oracle-note mt-2">
            <strong>Note du Styliste :</strong> {{ oracleReason }}
          </div>
        </transition>
      </div>

      <div class="row g-4">
        <!-- Moodboard Preview -->
        <div class="col-lg-7">
          <div class="moodboard-canvas" :class="{ 'is-dark-board': moodBg === '#1b1d22' }" :style="{ backgroundColor: moodBg }">
            <div class="moodboard-top-bar">
              <span class="moodboard-status">{{ harmonyLabel }}</span>
              <div class="moodboard-bg-picker" title="Couleur du fond moodboard">
                <button v-for="bg in ['#f5f1ea', '#e8eef5', '#f3e9ea', '#eaeae6', '#1b1d22']"
                        :key="bg" type="button" class="bg-dot"
                        :class="{ active: moodBg === bg }"
                        :style="{ backgroundColor: bg }"
                        @click="moodBg = bg"
                        :aria-label="'Fond ' + bg"></button>
              </div>
            </div>

            <!-- ADN Chromatique & Jauge d'harmonie -->
            <div v-if="activePieces.length" class="dna-strip mb-3">
              <div class="d-flex align-items-center gap-2">
                <span class="small fw-bold text-uppercase" style="font-size:0.7rem;letter-spacing:0.08em;">ADN Chromatique</span>
                <div class="d-flex gap-1">
                  <span v-for="sw in colorDNA" :key="sw.hex" class="dna-swatch" :style="{ backgroundColor: sw.hex }" :title="sw.name"></span>
                </div>
              </div>
              <div class="dna-meter-wrap">
                <span class="small fw-semibold">Harmonie {{ harmonyScore }}%</span>
                <div class="dna-meter"><div class="dna-meter-fill" :style="{ width: harmonyScore + '%' }"></div></div>
              </div>
            </div>

            <!-- VUE GRILLE CLASSIQUE -->
            <div v-if="boardLayout === 'grid'" class="row g-3 mt-1">
              <div class="col-md-4" v-for="slotInfo in slotDefinitions" :key="slotInfo.key">
                <div class="studio-slot-card" :class="{ filled: outfitSlots[slotInfo.key] }">
                  <div class="slot-card-head">
                    <small>{{ slotInfo.label }}</small>
                    <button v-if="outfitSlots[slotInfo.key]" type="button" class="slot-remove-btn"
                            @click="$emit('clear-slot', slotInfo.key)" aria-label="Retirer">✕</button>
                  </div>

                  <template v-if="outfitSlots[slotInfo.key]">
                    <transition name="kora-fade-up" mode="out-in">
                      <div :key="outfitSlots[slotInfo.key].id" class="d-flex flex-column flex-grow-1">
                        <div class="slot-img-wrap slot-clickable" @click="$emit('open-item', outfitSlots[slotInfo.key])" title="Voir la fiche produit">
                          <img :src="outfitSlots[slotInfo.key].image" :alt="outfitSlots[slotInfo.key].name" />
                        </div>
                        <div class="slot-item-info">
                          <div class="slot-item-name slot-clickable" @click="$emit('open-item', outfitSlots[slotInfo.key])">{{ outfitSlots[slotInfo.key].name }}</div>
                          <div class="slot-item-price">{{ outfitSlots[slotInfo.key].price }} {{ currency }}</div>
                        </div>
                      </div>
                    </transition>
                    <div class="slot-cycle-bar mt-2 pt-2 border-top d-flex justify-content-between align-items-center">
                      <button type="button" class="slot-cycle-btn" @click="cycleSlot(slotInfo.key, slotInfo.items, -1)" title="Pièce précédente">‹</button>
                      <span class="small text-muted" style="font-size:0.7rem;">Changer</span>
                      <button type="button" class="slot-cycle-btn" @click="cycleSlot(slotInfo.key, slotInfo.items, 1)" title="Pièce suivante">›</button>
                    </div>
                  </template>

                  <div v-else class="slot-empty">
                    <span>Aucune pièce</span>
                    <select class="form-select form-select-sm mt-2"
                            @change="$event.target.value && $emit('set-slot', { slot: slotInfo.key, item: slotInfo.items.find(i => i.id == $event.target.value) })">
                      <option value="">Choisir...</option>
                      <option v-for="opt in slotInfo.items" :key="opt.id" :value="opt.id">
                        {{ opt.name }} ({{ opt.price }} {{ currency }})
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- VUE FLATLAY POLAROID (Originale) -->
            <div v-else-if="boardLayout === 'flatlay'" class="flatlay-stage">
              <div v-if="activePieces.length === 0" class="text-center py-5 board-empty-msg">
                <p class="mb-2 fw-semibold">Le plateau éditorial est vide.</p>
                <button type="button" class="btn btn-kora-primary btn-sm" @click="consultOracle">✨ Générer une tenue</button>
              </div>
              <div v-else class="flatlay-deck">
                <div v-for="(piece, idx) in activePieces" :key="piece.id"
                     class="flatlay-polaroid"
                     :class="'polaroid-' + idx">
                  <div class="polaroid-photo">
                    <img :src="piece.image" :alt="piece.name" />
                  </div>
                  <div class="polaroid-caption">
                    <span class="text-truncate d-block fw-semibold">{{ piece.name }}</span>
                    <small class="text-muted">{{ piece.brand }} · {{ piece.price }} {{ currency }}</small>
                  </div>
                </div>
              </div>
            </div>

            <!-- VUE SILHOUETTE SUPERPOSÉE (Mannequin Éditorial) -->
            <div v-else class="silhouette-stage">
              <div v-if="activePieces.length === 0" class="text-center pb-3 board-empty-msg">
                <p class="mb-2 small fw-semibold">Composez votre silhouette étage par étage ou lancez l'Oracle.</p>
                <button type="button" class="btn btn-kora-primary btn-sm" @click="consultOracle">✨ Générer une tenue</button>
              </div>
              <div class="silhouette-column">
                <div v-for="(slotInfo, sIdx) in slotDefinitions" :key="'sil-' + slotInfo.key"
                     class="silhouette-tier" :class="{ empty: !outfitSlots[slotInfo.key] }">
                  <div class="silhouette-tier-label">
                    <span>{{ slotInfo.label }}</span>
                    <div class="d-flex gap-1" v-if="slotInfo.items.length">
                      <button type="button" class="slot-cycle-btn" @click="cycleSlot(slotInfo.key, slotInfo.items, -1)" title="Précédent">‹</button>
                      <button type="button" class="slot-cycle-btn" @click="cycleSlot(slotInfo.key, slotInfo.items, 1)" title="Suivant">›</button>
                    </div>
                  </div>
                  <div v-if="outfitSlots[slotInfo.key]" class="silhouette-piece-row">
                    <img :src="outfitSlots[slotInfo.key].image" :alt="outfitSlots[slotInfo.key].name"
                         class="silhouette-thumb slot-clickable" @click="$emit('open-item', outfitSlots[slotInfo.key])" />
                    <div class="flex-grow-1 min-w-0">
                      <div class="small text-uppercase opacity-75 fw-bold" style="font-size:0.68rem;">{{ outfitSlots[slotInfo.key].brand }}</div>
                      <div class="fw-semibold text-truncate slot-clickable" @click="$emit('open-item', outfitSlots[slotInfo.key])">{{ outfitSlots[slotInfo.key].name }}</div>
                      <div class="small opacity-75 text-truncate">{{ outfitSlots[slotInfo.key].fabric }}</div>
                    </div>
                    <div class="text-end">
                      <div class="fw-bold">{{ outfitSlots[slotInfo.key].price }} {{ currency }}</div>
                      <button type="button" class="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                              @click="$emit('clear-slot', slotInfo.key)">Retirer</button>
                    </div>
                  </div>
                  <div v-else class="d-flex align-items-center justify-content-between gap-2 py-1 flex-wrap">
                    <span class="small opacity-75 fst-italic">Emplacement libre</span>
                    <select class="form-select form-select-sm w-auto" style="max-width:220px;"
                            @change="$event.target.value && $emit('set-slot', { slot: slotInfo.key, item: slotInfo.items.find(i => i.id == $event.target.value) })">
                      <option value="">Choisir...</option>
                      <option v-for="opt in slotInfo.items" :key="opt.id" :value="opt.id">
                        {{ opt.name }} ({{ opt.price }} {{ currency }})
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Récapitulatif prix du Look -->
            <div class="moodboard-summary mt-4">
              <div>
                <div class="small text-muted">Total du Look ({{ activePieces.length }} pièce{{ activePieces.length > 1 ? 's' : '' }})</div>
                <div class="d-flex align-items-baseline gap-2 flex-wrap">
                  <strong class="fs-3">{{ finalLookPrice }} {{ currency }}</strong>
                  <del v-if="hasBundleDiscount" class="text-muted">{{ rawTotal }} {{ currency }}</del>
                  <span v-if="hasBundleDiscount" class="g-badge g-badge-sale">-{{ bundleDiscount }} {{ currency }} (-15%)</span>
                </div>
              </div>
              <div class="d-flex gap-2 flex-wrap">
                <button v-if="activePieces.length" type="button" class="btn btn-kora-outline btn-sm"
                        @click="copyLookSummary" title="Copier le récapitulatif du look">
                  📋 Copier
                </button>
                <button type="button" class="btn btn-kora-primary"
                        :disabled="activePieces.length === 0"
                        @click="$emit('add-look-to-cart', activePieces)">
                  Tout ajouter au panier
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Formulaire Sauvegarder Look + Looks Enregistrés -->
        <div class="col-lg-5">
          <div class="kora-panel mb-4">
            <h3 class="h4 mb-3">Enregistrer ce Look</h3>
            <form @submit.prevent="submitLook" novalidate>
              <div class="mb-3">
                <label class="form-label small fw-semibold" for="look-title">Nom de la tenue *</label>
                <input id="look-title" type="text" class="form-control" v-model="lookTitle"
                       placeholder="Ex : Look Campus Séoul" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold" for="look-occ">Occasion</label>
                <select id="look-occ" class="form-select" v-model="lookOccasion">
                  <option value="Street">Street & Quotidien</option>
                  <option value="Campus">Campus & Chill</option>
                  <option value="Bureau">Bureau / Tailoring</option>
                  <option value="Soirée">Soirée & Sortie</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold" for="look-note">Note de stylisme</label>
                <textarea id="look-note" rows="2" class="form-control" v-model="lookNote"
                          placeholder="Ex : À porter avec des chaussettes hautes ou un mini sac..."></textarea>
              </div>
              <div v-if="formError" class="alert alert-danger py-2 small">{{ formError }}</div>
              <button type="submit" class="btn btn-kora-primary w-100">Sauvegarder dans mes Looks</button>
            </form>
          </div>

          <!-- Liste des looks sauvegardés -->
          <div class="kora-panel">
            <h3 class="h4 mb-3">Looks sauvegardés ({{ savedLooks.length }})</h3>
            <div v-if="savedLooks.length === 0" class="text-muted small py-2">
              Aucun look enregistré pour le moment. Composez votre première tenue à gauche !
            </div>
            <transition-group v-else name="kora-list" tag="div" class="saved-looks-list">
              <div class="saved-look-row" v-for="lk in savedLooks" :key="lk.id">
                <div class="saved-look-thumbs">
                  <img v-for="p in lk.pieces" :key="p.id" :src="p.image" :alt="p.name" />
                </div>
                <div class="flex-grow-1 min-w-0">
                  <div class="fw-semibold text-truncate">{{ lk.title }}</div>
                  <div class="small text-muted">{{ lk.occasion }} · {{ lk.pieces.length }} pièces · <strong>{{ lk.total }} {{ currency }}</strong></div>
                  <div v-if="lk.note" class="small fst-italic text-muted text-truncate">« {{ lk.note }} »</div>
                </div>
                <div class="d-flex flex-column gap-1">
                  <button type="button" class="btn btn-kora-outline btn-sm" @click="$emit('load-look', lk)">Charger</button>
                  <button type="button" class="btn btn-link btn-sm text-danger p-0" @click="$emit('delete-look', lk.id)">Suppr.</button>
                </div>
              </div>
            </transition-group>
          </div>
        </div>
      </div>
    </section>
  `
};
