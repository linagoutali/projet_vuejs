// ============================================================================
//  Composant : AddPieceModal — Formulaire Vue 3 complet (v-model + aperçu live)
// ============================================================================
window.AddPieceModal = {
  props: {
    show: { type: Boolean, default: false },
    categories: { type: Array, required: true },
    existingImages: { type: Array, default: () => [] },
    currency: { type: String, default: "DT" }
  },
  components: { BaseModal: window.BaseModal },
  emits: ["close", "create-piece"],
  data() {
    return {
      form: {
        name: "",
        brand: "Atelier KŌRA",
        category: "Blazers & Hauts",
        vibe: "Editorial",
        price: 110,
        oldPrice: "",
        stock: 8,
        image: "images/blazer-musinsa-camel.jpg",
        sizes: ["S", "M", "L"],
        colorName: "Noir Encre",
        colorHex: "#18181b",
        fabric: "Coton & Fibres naturelles",
        description: ""
      },
      error: ""
    };
  },
  methods: {
    toggleSize(sz) {
      const idx = this.form.sizes.indexOf(sz);
      if (idx >= 0) {
        if (this.form.sizes.length > 1) this.form.sizes.splice(idx, 1);
      } else {
        this.form.sizes.push(sz);
      }
    },
    onPhoto(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) { this.error = "Le fichier choisi n'est pas une image."; return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 800, ratio = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * ratio); c.height = Math.round(img.height * ratio);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          this.form.image = c.toDataURL("image/jpeg", 0.8);
          this.error = "";
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    submit() {
      this.error = "";
      if (!this.form.name.trim()) {
        this.error = "Veuillez saisir le nom du vêtement.";
        return;
      }
      if (!this.form.price || Number(this.form.price) <= 0) {
        this.error = "Le prix doit être supérieur à 0.";
        return;
      }
      if (this.form.oldPrice && Number(this.form.oldPrice) <= Number(this.form.price)) {
        this.error = "L'ancien prix barré doit être supérieur au prix actuel.";
        return;
      }
      const catObj = this.categories.find(c => c.name === this.form.category);
      this.$emit("create-piece", {
        id: Date.now(),
        name: this.form.name.trim(),
        brand: this.form.brand.trim() || "Atelier KŌRA",
        category: this.form.category,
        vibe: this.form.vibe,
        slotType: catObj ? catObj.slotType : "top",
        price: Number(this.form.price),
        oldPrice: this.form.oldPrice ? Number(this.form.oldPrice) : null,
        rating: 5,
        reviews: 1,
        stock: Number(this.form.stock) || 5,
        isNew: true,
        isCustom: true,
        featured: false,
        image: this.form.image.trim() || "images/blazer-musinsa-camel.jpg",
        sizes: [...this.form.sizes],
        colors: [{ name: this.form.colorName || "Standard", hex: this.form.colorHex }],
        fabric: this.form.fabric.trim() || "Coton premium",
        description: this.form.description.trim() || "Pièce ajoutée manuellement dans le dressing KŌRA."
      });
      this.form.name = "";
      this.form.description = "";
      this.form.oldPrice = "";
      this.$emit("close");
    }
  },
  template: `
    <base-modal :show="show" dialog-class="kora-modal-form" aria-label="Ajouter un vêtement" @close="$emit('close')">
          <div class="p-4 p-lg-5">
            <span class="shelf-tag" style="background:#18181b;color:#fff;">GESTION PAR CATÉGORIE</span>
            <h2 class="h3 mt-2 mb-1">Ajouter une nouvelle pièce au catalogue</h2>
            <p class="text-muted small mb-4">Le vêtement est instantanément classé dans le rayon sélectionné.</p>

            <div class="row g-4">
              <div class="col-lg-8">
                <form @submit.prevent="submit" novalidate>
                  <div class="row g-3">
                    <div class="col-md-7">
                      <label class="form-label small fw-semibold">Nom du vêtement *</label>
                      <input type="text" class="form-control" v-model="form.name" placeholder="Ex : Veste Cropped Lin Écru" />
                    </div>
                    <div class="col-md-5">
                      <label class="form-label small fw-semibold">Marque</label>
                      <input type="text" class="form-control" v-model="form.brand" />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Catégorie *</label>
                      <select class="form-select" v-model="form.category">
                        <option v-for="c in categories" :key="c.id" :value="c.name">{{ c.name }}</option>
                      </select>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Style / Vibe</label>
                      <select class="form-select" v-model="form.vibe">
                        <option value="Editorial">Editorial</option>
                        <option value="Streetwear">Streetwear</option>
                        <option value="Coquette">Coquette</option>
                        <option value="Soirée">Soirée</option>
                        <option value="Sporty">Sporty</option>
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Prix ({{ currency }}) *</label>
                      <input type="number" min="1" class="form-control" v-model.number="form.price" />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Ancien prix (optionnel)</label>
                      <input type="number" min="1" class="form-control" v-model.number="form.oldPrice" placeholder="Ex : 150" />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Stock</label>
                      <input type="number" min="0" class="form-control" v-model.number="form.stock" />
                    </div>
                    <div class="col-md-8">
                      <label class="form-label small fw-semibold">Visuel du vêtement</label>
                      <select class="form-select" v-model="form.image">
                        <option v-for="img in existingImages" :key="img.path" :value="img.path">{{ img.label }}</option>
                      </select>
                      <input type="file" accept="image/*" class="form-control form-control-sm mt-2" @change="onPhoto" />
                      <div class="form-text">Ou importez votre propre photo (redimensionnée automatiquement).</div>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Couleur principale</label>
                      <div class="d-flex gap-2 align-items-center">
                        <input type="color" class="form-control form-control-color" v-model="form.colorHex" />
                        <input type="text" class="form-control form-control-sm" v-model="form.colorName" />
                      </div>
                    </div>
                    <div class="col-12">
                      <label class="form-label small fw-semibold d-block">Tailles disponibles</label>
                      <div class="d-flex gap-2 flex-wrap">
                        <button v-for="sz in ['XS','S','M','L','XL']" :key="sz" type="button"
                                class="size-pill" :class="{ active: form.sizes.includes(sz) }"
                                @click="toggleSize(sz)">{{ sz }}</button>
                      </div>
                    </div>
                    <div class="col-12">
                      <label class="form-label small fw-semibold">Matière & Coupe</label>
                      <input type="text" class="form-control" v-model="form.fabric"
                             placeholder="Ex : Gabardine de coton & lin naturel" />
                    </div>
                    <div class="col-12">
                      <label class="form-label small fw-semibold">Description</label>
                      <textarea rows="2" class="form-control" v-model="form.description"
                                placeholder="Coupe, matière, détails..."></textarea>
                    </div>
                  </div>
                  <div v-if="error" class="alert alert-danger py-2 small mt-3">{{ error }}</div>
                  <button type="submit" class="btn btn-kora-primary mt-3 w-100">Publier dans « {{ form.category }} »</button>
                </form>
              </div>

              <!-- Aperçu Live (Data Binding) -->
              <div class="col-lg-4">
                <div class="small fw-semibold text-muted mb-2 text-uppercase">Aperçu en direct</div>
                <div class="garment-card">
                  <div class="garment-media">
                    <img :src="form.image" :alt="form.name || 'Aperçu'" />
                    <div class="garment-badges">
                      <span class="g-badge g-badge-new">Nouveau</span>
                      <span class="g-badge g-badge-vibe">{{ form.vibe }}</span>
                    </div>
                  </div>
                  <div class="garment-body">
                    <div class="garment-meta-row">
                      <span class="garment-brand">{{ form.brand || 'Atelier KŌRA' }}</span>
                      <span class="g-swatch" :style="{ backgroundColor: form.colorHex }"></span>
                    </div>
                    <h3 class="garment-title">{{ form.name || 'Nom de votre pièce' }}</h3>
                    <div class="garment-footer">
                      <div class="garment-price">
                        <strong>{{ form.price || 0 }} {{ currency }}</strong>
                        <del v-if="form.oldPrice">{{ form.oldPrice }} {{ currency }}</del>
                      </div>
                      <span class="small text-muted">{{ form.category }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
    </base-modal>
  `
};
