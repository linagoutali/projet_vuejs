// ============================================================================
//  KŌRA STUDIO — Application principale Vue 3 (Options API + Animations & Extras)
// ============================================================================
const { createApp } = Vue;

const STORAGE_KEY = "kora_studio_v1";

function loadStore(suffix, fallback) {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}:${suffix}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStore(suffix, value) {
  try {
    localStorage.setItem(`${STORAGE_KEY}:${suffix}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const app = createApp({
  components: {
    AppHeader: window.AppHeader,
    CategoryShelf: window.CategoryShelf,
    GarmentCard: window.GarmentCard,
    OutfitStudio: window.OutfitStudio,
    GarmentModal: window.GarmentModal,
    AddPieceModal: window.AddPieceModal,
    CartDrawer: window.CartDrawer,
    AppToast: window.AppToast,
    RunwayModal: window.RunwayModal,
    SpotlightSearch: window.SpotlightSearch
  },

  data() {
    const savedCustomPieces = loadStore("custom_pieces", []);
    const soldMap = loadStore("sold", {});
    const allProducts = [...savedCustomPieces, ...window.KORA_PRODUCTS].map(p => ({
      ...p,
      stock: Math.max(0, p.stock - (soldMap[p.id] || 0))
    }));
    return {
      // ---- Data Binding ----
      currency: "DT",
      freeShippingAt: 220,
      showTopbar: true,
      darkMode: loadStore("dark_mode", false),
      activeView: "atelier", // atelier | studio | wishlist
      browseMode: "categories", // categories | grid
      scrollProgress: 0,
      animatedProductCount: 0,

      // ---- Catalogue & Filtres ----
      categories: window.KORA_CATEGORIES,
      products: allProducts,
      soldMap,
      activeCategory: "Toutes",
      activeVibe: "Tous",
      searchQuery: "",
      maxPriceFilter: 300,
      inStockOnly: false,
      sortBy: "featured",

      // ---- État interactif (Panier, Favoris, Studio Looks, Récemment vus) ----
      cart: loadStore("cart", []),
      wishlist: loadStore("wishlist", []),
      outfitSlots: loadStore("outfit_slots", { layer: null, top: null, bottom: null }),
      savedLooks: loadStore("saved_looks", []),
      recentlyViewedIds: loadStore("recent_ids", []),

      // ---- Modals, Drawers & Expériences ----
      selectedItem: null,
      showAddModal: false,
      showCart: false,
      showRunway: false,
      showSpotlight: false,
      toast: { show: false, message: "", type: "default" },
      toastTimer: null
    };
  },

  computed: {
    heroShowcase() {
      return [
        this.products.find(p => p.id === 301),
        this.products.find(p => p.id === 101),
        this.products.find(p => p.id === 401)
      ].filter(Boolean);
    },
    vibeOptions() {
      return ["Tous", "Editorial", "Streetwear", "Coquette", "Soirée", "Sporty"];
    },
    maxCatalogPrice() {
      return Math.max(300, ...this.products.map(p => p.price));
    },
    filteredProducts() {
      const q = this.searchQuery.trim().toLowerCase();
      const list = this.products.filter(p => {
        const matchCat = this.activeCategory === "Toutes" || p.category === this.activeCategory;
        const matchVibe = this.activeVibe === "Tous" || p.vibe === this.activeVibe;
        const matchPrice = p.price <= this.maxPriceFilter;
        const matchStock = !this.inStockOnly || p.stock > 0;
        const matchQuery = !q || (p.name + " " + p.brand + " " + p.category + " " + p.vibe).toLowerCase().includes(q);
        return matchCat && matchVibe && matchPrice && matchStock && matchQuery;
      });

      const sorted = [...list];
      if (this.sortBy === "priceAsc") sorted.sort((a, b) => a.price - b.price);
      else if (this.sortBy === "priceDesc") sorted.sort((a, b) => b.price - a.price);
      else if (this.sortBy === "popular") sorted.sort((a, b) => b.reviews - a.reviews);
      else sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      return sorted;
    },
    groupedCategories() {
      return this.categories
        .map(cat => ({
          meta: cat,
          items: this.filteredProducts.filter(p => p.category === cat.name)
        }))
        .filter(group => group.items.length > 0);
    },
    categoryCounts() {
      const counts = { Toutes: this.products.length };
      this.categories.forEach(c => {
        counts[c.name] = this.products.filter(p => p.category === c.name).length;
      });
      return counts;
    },
    wishlistItems() {
      return this.products.filter(p => this.wishlist.includes(p.id));
    },
    recentlyViewedItems() {
      return this.recentlyViewedIds
        .map(id => this.products.find(p => p.id === id))
        .filter(Boolean);
    },
    cartCount() {
      return this.cart.reduce((sum, row) => sum + row.qty, 0);
    },
    outfitPieces() {
      return [this.outfitSlots.layer, this.outfitSlots.top, this.outfitSlots.bottom].filter(Boolean);
    },
    outfitIds() {
      return this.outfitPieces.map(p => p.id);
    },
    outfitCount() {
      return this.outfitPieces.length;
    },
    existingImages() {
      const seen = new Set();
      return this.products
        .filter(p => {
          if (seen.has(p.image)) return false;
          seen.add(p.image);
          return true;
        })
        .map(p => ({ path: p.image, label: `${p.name} (${p.category})` }));
    }
  },

  watch: {
    cart: {
      deep: true,
      handler(v) { saveStore("cart", v); }
    },
    wishlist: {
      deep: true,
      handler(v) { saveStore("wishlist", v); }
    },
    outfitSlots: {
      deep: true,
      handler(v) { saveStore("outfit_slots", v); }
    },
    savedLooks: {
      deep: true,
      handler(v) { saveStore("saved_looks", v); }
    },
    recentlyViewedIds: {
      deep: true,
      handler(v) { saveStore("recent_ids", v); }
    },
    darkMode(v) {
      saveStore("dark_mode", v);
    },
    "products.length"(newLen) {
      this.animatedProductCount = newLen;
    }
  },

  mounted() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("scroll", this.updateScrollProgress, { passive: true });
    this.animateCountUp();
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("scroll", this.updateScrollProgress);
  },

  methods: {
    animateCountUp() {
      const target = this.products.length;
      const start = performance.now();
      const duration = 700;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        this.animatedProductCount = Math.round(eased * target);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    updateScrollProgress() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      this.scrollProgress = maxScroll > 0 ? Math.min(100, Math.round((window.scrollY / maxScroll) * 100)) : 0;
    },
    onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.showSpotlight = !this.showSpotlight;
        return;
      }
      if (e.key === "Escape") {
        this.selectedItem = null;
        this.showAddModal = false;
        this.showCart = false;
        this.showRunway = false;
        this.showSpotlight = false;
      }
    },
    notify(message, type = "default") {
      clearTimeout(this.toastTimer);
      this.toast = { show: true, message, type };
      this.toastTimer = setTimeout(() => { this.toast.show = false; }, 2600);
    },
    navigate(view) {
      this.activeView = view;
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    selectCategory(catName) {
      this.activeView = "atelier";
      this.activeCategory = catName;
      this.browseMode = "categories";
    },
    openItem(item) {
      this.selectedItem = item;
      if (item && item.id) {
        this.recentlyViewedIds = [item.id, ...this.recentlyViewedIds.filter(id => id !== item.id)].slice(0, 6);
      }
    },
    surpriseMe() {
      const available = this.products.filter(p => p.stock > 0);
      const pool = available.length ? available : this.products;
      if (!pool.length) return;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      this.openItem(pick);
      this.notify(`Coup de cœur du moment : ${pick.name} ✨`, "accent");
    },
    resetFilters() {
      this.activeCategory = "Toutes";
      this.activeVibe = "Tous";
      this.searchQuery = "";
      this.maxPriceFilter = this.maxCatalogPrice;
      this.inStockOnly = false;
      this.sortBy = "featured";
    },
    toggleWish(id) {
      const idx = this.wishlist.indexOf(id);
      if (idx >= 0) {
        this.wishlist.splice(idx, 1);
        this.notify("Retiré des favoris");
      } else {
        this.wishlist.push(id);
        this.notify("Ajouté aux favoris ♥", "accent");
      }
    },
    qtyInCart(id) {
      return this.cart.filter(r => r.id === id).reduce((s, r) => s + r.qty, 0);
    },
    addToCart({ item, size = "M", color = "", lookId = null }) {
      const live = this.products.find(p => p.id === item.id) || item;
      if (live.stock <= 0) return false;
      if (this.qtyInCart(live.id) >= live.stock) {
        this.notify(`Stock maximum atteint pour ${live.name} (${live.stock})`);
        return false;
      }
      const chosenColor = color || (item.colors && item.colors[0] && item.colors[0].name) || "";
      const key = `${item.id}-${size}-${chosenColor}` + (lookId ? `-look${lookId}` : "");
      const existing = this.cart.find(r => r.key === key);
      if (existing) {
        existing.qty += 1;
      } else {
        this.cart.push({
          key,
          id: item.id,
          name: item.name,
          image: item.image,
          price: item.price,
          size,
          color: chosenColor,
          lookId,
          qty: 1
        });
      }
      this.notify(`${item.name} (${size}) ajouté au panier`);
      return true;
    },
    updateCartQty({ key, delta }) {
      const idx = this.cart.findIndex(r => r.key === key);
      if (idx < 0) return;
      if (delta > 0) {
        const live = this.products.find(p => p.id === this.cart[idx].id);
        if (live && this.qtyInCart(live.id) >= live.stock) {
          this.notify(`Stock maximum atteint (${live.stock})`);
          return;
        }
      }
      this.cart[idx].qty += delta;
      if (this.cart[idx].qty <= 0) this.cart.splice(idx, 1);
    },
    removeCartItem(key) {
      this.cart = this.cart.filter(r => r.key !== key);
    },
    clearCart() {
      this.cart = [];
    },
    onOrderPlaced(receipt) {
      (receipt.items || []).forEach(({ id, qty }) => {
        const prod = this.products.find(p => p.id === id);
        if (prod) prod.stock = Math.max(0, prod.stock - qty);
        this.soldMap[id] = (this.soldMap[id] || 0) + qty;
      });
      saveStore("sold", this.soldMap);
      this.notify(`Commande ${receipt.number} confirmée !`, "accent");
    },

    // ---- Studio Looks ----
    toggleOutfitItem(item) {
      const slot = item.slotType || "top";
      if (this.outfitSlots[slot] && this.outfitSlots[slot].id === item.id) {
        this.outfitSlots[slot] = null;
        this.notify("Pièce retirée du Studio Look");
      } else {
        this.outfitSlots[slot] = item;
        this.notify(`${item.name} ajouté au Studio Look ✨`, "accent");
      }
    },
    setOutfitSlot({ slot, item }) {
      this.outfitSlots[slot] = item;
    },
    clearOutfitSlot(slot) {
      this.outfitSlots[slot] = null;
    },
    clearAllOutfit() {
      this.outfitSlots = { layer: null, top: null, bottom: null };
    },
    saveLook(look) {
      this.savedLooks.unshift(look);
      this.notify(`Look « ${look.title} » sauvegardé !`, "accent");
    },
    deleteLook(id) {
      this.savedLooks = this.savedLooks.filter(l => l.id !== id);
    },
    loadLook(look) {
      this.clearAllOutfit();
      look.pieces.forEach(p => {
        const slot = p.slotType || "top";
        this.outfitSlots[slot] = p;
      });
      this.notify(`Look « ${look.title} » chargé sur le moodboard`);
    },
    addLookToCart(pieces) {
      const lookId = Date.now();
      pieces.forEach(p => this.addToCart({ item: p, size: (p.sizes && p.sizes[0]) || "M", lookId }));
      this.showCart = true;
    },

    // ---- Création de pièce via Formulaire ----
    createPiece(newPiece) {
      this.products.unshift(newPiece);
      const custom = loadStore("custom_pieces", []);
      custom.unshift(newPiece);
      saveStore("custom_pieces", custom);
      this.activeCategory = newPiece.category;
      this.activeView = "atelier";
      this.notify(`« ${newPiece.name} » publié dans ${newPiece.category} !`, "accent");
    }
  }
});

// Directive personnalisée v-reveal (IntersectionObserver pour apparitions au scroll)
app.directive("reveal", {
  mounted(el) {
    el.classList.add("kora-reveal");
    if (!("IntersectionObserver" in window)) {
      el.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    observer.observe(el);
    el._koraObserver = observer;
  },
  unmounted(el) {
    if (el._koraObserver) el._koraObserver.disconnect();
  }
});

app.mount("#app");
