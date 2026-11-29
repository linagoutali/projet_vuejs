// ============================================================================
//  Composant : CartDrawer — Panier latéral animé + Confettis de confirmation
// ============================================================================
window.CartDrawer = {
  props: {
    show: { type: Boolean, default: false },
    cart: { type: Array, required: true },
    currency: { type: String, default: "DT" },
    freeShippingAt: { type: Number, default: 220 }
  },
  emits: ["close", "update-qty", "remove-item", "clear-cart", "order-placed"],
  data() {
    return {
      step: "cart", // cart | checkout | receipt
      promoCode: "",
      appliedPromo: null,
      promoError: "",
      orderForm: {
        fullName: "",
        phone: "",
        city: "Bizerte",
        address: "",
        payment: "cod"
      },
      checkoutError: "",
      lastReceipt: null,
      tunisianCities: ["Bizerte", "Tunis", "Ariana", "Ben Arous", "Nabeul", "Sousse", "Monastir", "Sfax", "Gabès", "Djerba"]
    };
  },
  computed: {
    subtotal() {
      return this.cart.reduce((s, row) => s + row.price * row.qty, 0);
    },
    lookDiscount() {
      const groups = {};
      this.cart.forEach(row => {
        if (!row.lookId) return;
        (groups[row.lookId] = groups[row.lookId] || []).push(row);
      });
      return Object.values(groups).reduce((sum, rows) => {
        const distinct = new Set(rows.map(r => r.id)).size;
        if (distinct < 2) return sum;
        return sum + Math.round(rows.reduce((s, r) => s + r.price * r.qty, 0) * 0.15);
      }, 0);
    },
    afterLook() {
      return this.subtotal - this.lookDiscount;
    },
    promoDiscount() {
      if (!this.appliedPromo) return 0;
      if (this.appliedPromo.type === "percent") return Math.round(this.afterLook * (this.appliedPromo.value / 100));
      return Math.min(this.afterLook, this.appliedPromo.value);
    },
    payable() {
      return this.afterLook - this.promoDiscount;
    },
    shippingFee() {
      if (this.cart.length === 0) return 0;
      return this.payable >= this.freeShippingAt ? 0 : 8;
    },
    total() {
      return Math.max(0, this.payable + this.shippingFee);
    },
    shippingProgress() {
      return Math.min(100, Math.round((this.payable / this.freeShippingAt) * 100));
    },
    remainingForFree() {
      return Math.max(0, this.freeShippingAt - this.payable);
    }
  },
  methods: {
    applyPromo() {
      this.promoError = "";
      const code = this.promoCode.trim().toUpperCase();
      const codes = {
        KORA15: { code: "KORA15", type: "percent", value: 15, label: "-15%" },
        ISET20: { code: "ISET20", type: "fixed", value: 20, label: "-20 DT" }
      };
      if (!codes[code]) {
        this.promoError = "Code invalide. Essayez KORA15 ou ISET20.";
        this.appliedPromo = null;
        return;
      }
      this.appliedPromo = codes[code];
    },
    submitOrder() {
      this.checkoutError = "";
      if (!this.orderForm.fullName.trim() || this.orderForm.fullName.trim().length < 3) {
        this.checkoutError = "Veuillez entrer votre nom complet.";
        return;
      }
      if (!/^[2459]\d{7}$/.test(this.orderForm.phone.replace(/\s+/g, ""))) {
        this.checkoutError = "Numéro tunisien invalide (8 chiffres, ex : 55123456).";
        return;
      }
      if (!this.orderForm.address.trim()) {
        this.checkoutError = "Veuillez indiquer votre adresse de livraison.";
        return;
      }
      this.lastReceipt = {
        number: "KR-" + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleDateString("fr-FR"),
        customer: this.orderForm.fullName.trim(),
        city: this.orderForm.city,
        total: this.total,
        itemsCount: this.cart.reduce((s, r) => s + r.qty, 0),
        items: this.cart.map(r => ({ id: r.id, qty: r.qty }))
      };
      this.appliedPromo = null;
      this.promoCode = "";
      this.promoError = "";
      this.orderForm = { fullName: "", phone: "", city: "Bizerte", address: "", payment: "cod" };
      this.step = "receipt";
      this.$emit("order-placed", this.lastReceipt);
      this.$emit("clear-cart");
    },
    closeDrawer() {
      if (this.step === "receipt") this.step = "cart";
      this.$emit("close");
    }
  },
  template: `
    <transition name="kora-drawer">
      <div v-if="show" class="kora-drawer-backdrop" @click.self="closeDrawer">
        <aside class="kora-drawer" role="dialog" aria-modal="true" aria-label="Panier et commande">
          <div class="kora-drawer-head">
            <h3 class="h4 mb-0">
              <span v-if="step === 'cart'">Votre Panier ({{ cart.reduce((s, i) => s + i.qty, 0) }})</span>
              <span v-else-if="step === 'checkout'">Finaliser la commande</span>
              <span v-else>Commande confirmée</span>
            </h3>
            <button type="button" class="kora-icon-btn" @click="closeDrawer" aria-label="Fermer le panier">✕</button>
          </div>

          <!-- ÉTAPE 1 : PANIER -->
          <div v-if="step === 'cart'" class="kora-drawer-body">
            <div v-if="cart.length > 0" class="shipping-meter mb-3">
              <div class="small mb-1">
                <span v-if="remainingForFree > 0">Plus que <strong>{{ remainingForFree }} {{ currency }}</strong> pour la livraison gratuite</span>
                <span v-else class="text-success fw-semibold">✓ Livraison offerte partout en Tunisie !</span>
              </div>
              <div class="meter-track">
                <div class="meter-fill" :style="{ width: shippingProgress + '%' }"></div>
              </div>
            </div>

            <div v-if="cart.length === 0" class="text-center py-5 text-muted">
              <div class="fs-1 mb-2">🛍️</div>
              <p class="mb-0">Votre panier est vide.</p>
              <small>Explorez nos catégories ou composez un look dans le Studio !</small>
            </div>

            <transition-group v-else name="kora-list" tag="div" class="cart-list">
              <div class="cart-row" v-for="row in cart" :key="row.key">
                <img :src="row.image" :alt="row.name" class="cart-thumb" />
                <div class="flex-grow-1 min-w-0">
                  <div class="fw-semibold text-truncate">{{ row.name }}</div>
                  <div class="small text-muted">Taille {{ row.size }} <span v-if="row.color">· {{ row.color }}</span></div>
                  <div class="d-flex align-items-center justify-content-between mt-2">
                    <div class="qty-box">
                      <button type="button" @click="$emit('update-qty', { key: row.key, delta: -1 })">−</button>
                      <span>{{ row.qty }}</span>
                      <button type="button" @click="$emit('update-qty', { key: row.key, delta: 1 })">+</button>
                    </div>
                    <strong>{{ row.price * row.qty }} {{ currency }}</strong>
                  </div>
                </div>
                <button type="button" class="btn btn-link btn-sm text-muted p-0" @click="$emit('remove-item', row.key)" aria-label="Supprimer">✕</button>
              </div>
            </transition-group>

            <div v-if="cart.length > 0" class="mt-auto pt-3 border-top">
              <div class="input-group input-group-sm mb-2">
                <input type="text" class="form-control" v-model="promoCode" placeholder="Code promo (KORA15 ou ISET20)" />
                <button type="button" class="btn btn-kora-outline" @click="applyPromo">Appliquer</button>
              </div>
              <div v-if="promoError" class="small text-danger mb-2">{{ promoError }}</div>
              <div v-if="appliedPromo" class="small text-success mb-2">Code <strong>{{ appliedPromo.code }}</strong> appliqué ({{ appliedPromo.label }})</div>

              <div class="d-flex justify-content-between small text-muted"><span>Sous-total</span><span>{{ subtotal }} {{ currency }}</span></div>
              <div v-if="lookDiscount > 0" class="d-flex justify-content-between small text-success"><span>Remise Studio Look (-15 %)</span><span>-{{ lookDiscount }} {{ currency }}</span></div>
              <div v-if="promoDiscount > 0" class="d-flex justify-content-between small text-success"><span>Réduction</span><span>-{{ promoDiscount }} {{ currency }}</span></div>
              <div class="d-flex justify-content-between small text-muted"><span>Livraison</span><span>{{ shippingFee === 0 ? 'Gratuite' : shippingFee + ' ' + currency }}</span></div>
              <div class="d-flex justify-content-between fs-5 fw-bold mt-2 pt-2 border-top"><span>Total</span><span>{{ total }} {{ currency }}</span></div>

              <button type="button" class="btn btn-kora-primary w-100 mt-3" @click="step = 'checkout'">Passer la commande →</button>
            </div>
          </div>

          <!-- ÉTAPE 2 : FORMULAIRE COMMANDE -->
          <div v-else-if="step === 'checkout'" class="kora-drawer-body">
            <button type="button" class="btn btn-link p-0 text-start mb-3 text-decoration-none" @click="step = 'cart'">← Retour au panier</button>
            <form @submit.prevent="submitOrder" novalidate>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Nom & Prénom *</label>
                <input type="text" class="form-control" v-model="orderForm.fullName" placeholder="Ex : Lina Ben Salah" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Téléphone (8 chiffres) *</label>
                <input type="tel" class="form-control" v-model="orderForm.phone" placeholder="Ex : 55123456" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Gouvernorat *</label>
                <select class="form-select" v-model="orderForm.city">
                  <option v-for="c in tunisianCities" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Adresse complète *</label>
                <input type="text" class="form-control" v-model="orderForm.address" placeholder="Rue, immeuble, code postal..." />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold">Mode de paiement</label>
                <div class="d-flex gap-2">
                  <button type="button" class="size-pill flex-grow-1" :class="{ active: orderForm.payment === 'cod' }" @click="orderForm.payment = 'cod'">À la livraison</button>
                  <button type="button" class="size-pill flex-grow-1" :class="{ active: orderForm.payment === 'card' }" @click="orderForm.payment = 'card'">Carte e-Dinar</button>
                </div>
              </div>
              <div v-if="checkoutError" class="alert alert-danger py-2 small">{{ checkoutError }}</div>
              <button type="submit" class="btn btn-kora-primary w-100 mt-2">Confirmer ({{ total }} {{ currency }})</button>
            </form>
          </div>

          <!-- ÉTAPE 3 : REÇU AVEC CONFETTIS -->
          <div v-else class="kora-drawer-body text-center justify-content-center position-relative overflow-hidden">
            <div class="confetti-burst" aria-hidden="true">
              <span v-for="n in 14" :key="n" class="confetti-piece" :style="{ '--i': n }"></span>
            </div>
            <div class="fs-1 mb-2 receipt-pop">✨</div>
            <h4 class="h3">Merci {{ lastReceipt.customer }} !</h4>
            <p class="text-muted small">Votre commande <strong>{{ lastReceipt.number }}</strong> a été enregistrée.</p>
            <div class="p-3 rounded border text-start small mb-4 receipt-card">
              <div><strong>Date :</strong> {{ lastReceipt.date }}</div>
              <div><strong>Destination :</strong> {{ lastReceipt.city }}</div>
              <div><strong>Articles :</strong> {{ lastReceipt.itemsCount }}</div>
              <div><strong>Total :</strong> {{ lastReceipt.total }} {{ currency }}</div>
            </div>
            <button type="button" class="btn btn-kora-primary w-100" @click="closeDrawer">Continuer le shopping</button>
          </div>
        </aside>
      </div>
    </transition>
  `
};
