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

// ---- Visuel de secours si une photo est introuvable ----
const PLACEHOLDER_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><rect width='400' height='500' fill='#efe9e1'/>" +
  "<path d='M150 150l50-30 50 30 40 30-30 40-25-15v165H165V205l-25 15-30-40z' fill='none' stroke='#b9aea1' stroke-width='6' stroke-linejoin='round'/>" +
  "<text x='200' y='440' text-anchor='middle' font-family='sans-serif' font-size='18' fill='#9b8f82'>Photo à venir</text></svg>"
);
window.addEventListener("error", (e) => {
  const el = e.target;
  if (el && el.tagName === "IMG" && el.src !== PLACEHOLDER_IMG && !el.dataset.fallback) {
    el.dataset.fallback = "1";
    el.src = PLACEHOLDER_IMG;
  }
}, true);

const app = createApp({
  components: {
    KoraLogo: window.KoraLogo,
    AppHeader: window.AppHeader,
    CategoryShelf: window.CategoryShelf,
    GarmentCard: window.GarmentCard,
    OutfitStudio: window.OutfitStudio,
    GarmentModal: window.GarmentModal,
    AddPieceModal: window.AddPieceModal,
    CartDrawer: window.CartDrawer,
    AppToast: window.AppToast,
    RunwayModal: window.RunwayModal,
    SpotlightSearch: window.SpotlightSearch,
    StyleAdvisor: window.StyleAdvisor,
    AiAssistant: window.AiAssistant,
    Viewer360: window.Viewer360,
    RewardsModal: window.RewardsModal,
    BaseModal: window.BaseModal
  },

  // ---- provide / inject : fournit le formatage des prix à tous les descendants ----
  provide() {
    return { formatPrice: (n) => `${n} ${this.currency}` };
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
      maxPriceFilter: Math.max(300, ...allProducts.map(p => p.price)),
      inStockOnly: false,
      sizeFilter: "",
      sortBy: "featured",

      // ---- État interactif (Panier, Favoris, Studio Looks, Récemment vus, Avis, VIP) ----
      cart: loadStore("cart", []),
      wishlist: loadStore("wishlist", []),
      outfitSlots: loadStore("outfit_slots", { layer: null, top: null, bottom: null }),
      savedLooks: loadStore("saved_looks", []),
      recentlyViewedIds: loadStore("recent_ids", []),
      reviewsByProduct: loadStore("reviews", {}),
      orderHistory: loadStore("orders", []),
      vipEmail: "",
      vipSubscribed: loadStore("vip_subscribed", false),
      vipError: "",

      // ---- Modals, Drawers & Expériences ----
      selectedItem: null,
      showAddModal: false,
      showCart: false,
      showRunway: false,
      showAdvisor: false,
      showAi: false,
      showSpotlight: false,
      viewerItem: null,
      showRewards: false,

      // ---- KŌRA Rewards ----
      rewardLevels: window.KORA_LEVELS,
      rewardCatalog: window.KORA_REWARDS,
      rewardsLog: loadStore("rewards_log", []),
      rewardCodes: loadStore("reward_codes", []),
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
    hasOverlayOpen() {
      return Boolean(this.viewerItem || this.showRewards || this.selectedItem || this.showAddModal || this.showCart || this.showRunway || this.showAdvisor || this.showAi || this.showSpotlight);
    },
    // ---- KŌRA Rewards : solde, niveau, badges ----
    rewardBalance() {
      return this.rewardsLog.reduce((sum, e) => sum + e.pts, 0);
    },
    lifetimePoints() {
      return this.rewardsLog.reduce((sum, e) => sum + (e.pts > 0 ? e.pts : 0), 0);
    },
    levelIndex() {
      const levels = window.KORA_LEVELS;
      let idx = 0;
      levels.forEach((l, i) => { if (this.lifetimePoints >= l.min) idx = i; });
      return idx;
    },
    badgeList() {
      const reviewCount = Object.values(this.reviewsByProduct).reduce((n, arr) => n + arr.length, 0);
      const customCount = this.products.filter(p => p.isCustom).length;
      return [
        { id: "first",   icon: "🛍️", name: "Première commande", desc: "Passez votre 1re commande",     unlocked: this.orderHistory.length >= 1 },
        { id: "loyal",   icon: "🔁", name: "Fidèle",            desc: "3 commandes passées",            unlocked: this.orderHistory.length >= 3 },
        { id: "stylist", icon: "🎨", name: "Styliste",          desc: "Enregistrez un look",            unlocked: this.savedLooks.length >= 1 },
        { id: "wish",    icon: "💖", name: "Coups de cœur",     desc: "3 pièces en favoris",            unlocked: this.wishlist.length >= 3 },
        { id: "critic",  icon: "✍️", name: "Critique",          desc: "Publiez un avis client",         unlocked: reviewCount >= 1 },
        { id: "explore", icon: "🧭", name: "Explorateur",       desc: "Consultez 6 pièces",             unlocked: this.recentlyViewedIds.length >= 6 },
        { id: "vip",     icon: "✦",  name: "Invité VIP",        desc: "Rejoignez l'Atelier VIP",        unlocked: this.vipSubscribed },
        { id: "curator", icon: "🧵", name: "Curateur",          desc: "Ajoutez une pièce au catalogue", unlocked: customCount >= 1 }
      ];
    },
    unlockedBadgeIds() {
      return this.badgeList.filter(b => b.unlocked).map(b => b.id);
    },
    activeFilterCount() {
      let n = 0;
      if (this.activeCategory !== "Toutes") n++;
      if (this.activeVibe !== "Tous") n++;
      if (this.searchQuery.trim()) n++;
      if (this.maxPriceFilter < this.maxCatalogPrice) n++;
      if (this.inStockOnly) n++;
      if (this.sizeFilter) n++;
      return n;
    },
    filteredProducts() {
      const q = this.searchQuery.trim().toLowerCase();
      const list = this.products.filter(p => {
        const matchCat = this.activeCategory === "Toutes" || p.category === this.activeCategory;
        const matchVibe = this.activeVibe === "Tous" || p.vibe === this.activeVibe;
        const matchPrice = p.price <= this.maxPriceFilter;
        const matchStock = !this.inStockOnly || p.stock > 0;
        const matchSize = !this.sizeFilter || (p.sizes || []).includes(this.sizeFilter);
        const matchQuery = !q || (p.name + " " + p.brand + " " + p.category + " " + p.vibe).toLowerCase().includes(q);
        return matchCat && matchVibe && matchPrice && matchStock && matchSize && matchQuery;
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
    activeView(v) {
      const path = v === "studio" ? "/studio" : v === "wishlist" ? "/favoris" : "/";
      if (this.$route.path !== path && !this.$route.path.startsWith("/produit/")) this.$router.push(path);
      else if (this.$route.path.startsWith("/produit/") && !this.selectedItem) this.$router.push(path);
    },
    selectedItem(item) {
      if (item) {
        if (this.$route.path !== `/produit/${item.id}`) this.$router.push(`/produit/${item.id}`);
      } else if (this.$route.path.startsWith("/produit/")) {
        this.$router.push(this.viewPath());
      }
    },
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
    reviewsByProduct: {
      deep: true,
      handler(v) { saveStore("reviews", v); }
    },
    orderHistory: {
      deep: true,
      handler(v) { saveStore("orders", v); }
    },
    hasOverlayOpen(open) {
      document.body.style.overflow = open ? "hidden" : "";
    },
    vipSubscribed(v) {
      saveStore("vip_subscribed", v);
    },
    rewardsLog: {
      deep: true,
      handler(v) { saveStore("rewards_log", v); }
    },
    rewardCodes: {
      deep: true,
      handler(v) { saveStore("reward_codes", v); }
    },
    unlockedBadgeIds(now, before) {
      const fresh = this.badgeList.filter(b => now.includes(b.id) && !before.includes(b.id));
      if (fresh.length) {
        setTimeout(() => this.notify(`Badge débloqué : ${fresh[0].icon} ${fresh[0].name}`, "accent"), 900);
      }
    },
    levelIndex(now, before) {
      if (now > before) {
        const lvl = window.KORA_LEVELS[now];
        setTimeout(() => this.notify(`Nouveau niveau KŌRA Rewards : ${lvl.icon} ${lvl.name} !`, "accent"), 1700);
      }
    },
    darkMode(v) {
      saveStore("dark_mode", v);
      this.applyTheme();
    },
    "products.length"(newLen) {
      this.animatedProductCount = newLen;
    }
  },

  mounted() {
    this.applyTheme();
    // ---- Vue Router (mode hash) : l'URL reflète la vue et le produit ouvert ----
    this.$router.afterEach((to) => this.syncFromRoute(to));
    this.$router.isReady().then(() => this.syncFromRoute(this.$route));
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("scroll", this.updateScrollProgress, { passive: true });
    this.animateCountUp();
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("scroll", this.updateScrollProgress);
    document.body.style.overflow = "";
  },

  methods: {
    // Le :class placé sur #app (élément de montage) n'est pas compilé par Vue : on applique le thème à la main.
    applyTheme() {
      const root = this.$el && this.$el.parentElement ? this.$el.parentElement : document.getElementById("app");
      root.classList.toggle("kora-dark", this.darkMode);
      root.setAttribute("data-bs-theme", this.darkMode ? "dark" : "light");
    },
    viewPath() {
      return this.activeView === "studio" ? "/studio" : this.activeView === "wishlist" ? "/favoris" : "/";
    },
    syncFromRoute(route) {
      const path = route.path;
      if (path.startsWith("/produit/")) {
        const item = this.products.find(p => p.id === Number(route.params.id));
        if (item && (!this.selectedItem || this.selectedItem.id !== item.id)) this.openItem(item);
        return;
      }
      if (this.selectedItem) this.selectedItem = null;
      const view = path === "/studio" ? "studio" : path === "/favoris" ? "wishlist" : "atelier";
      if (this.activeView !== view) this.activeView = view;
    },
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
        // Fermeture en cascade : la fenêtre la plus récente d'abord
        if (this.viewerItem) { this.viewerItem = null; return; }
        if (this.showRewards) { this.showRewards = false; return; }
        this.selectedItem = null;
        this.showAddModal = false;
        this.showCart = false;
        this.showRunway = false;
        this.showAdvisor = false;
        this.showAi = false;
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
      this.$nextTick(() => {
        const el = document.getElementById("rayons");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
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
      this.sizeFilter = "";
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
    addToCart({ item, size = "M", color = "", lookId = null, qty = 1 }) {
      const live = this.products.find(p => p.id === item.id) || item;
      if (live.stock <= 0) return false;
      const availableToAdd = live.stock - this.qtyInCart(live.id);
      if (availableToAdd <= 0) {
        this.notify(`Stock maximum atteint pour ${live.name} (${live.stock})`);
        return false;
      }
      const addQty = Math.min(Math.max(1, Number(qty) || 1), availableToAdd);
      const chosenColor = color || (item.colors && item.colors[0] && item.colors[0].name) || "";
      const key = `${item.id}-${size}-${chosenColor}` + (lookId ? `-look${lookId}` : "");
      const existing = this.cart.find(r => r.key === key);
      if (existing) {
        existing.qty += addQty;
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
          qty: addQty
        });
      }
      this.notify(
        addQty > 1
          ? `${addQty} × ${item.name} (${size}) ajoutés au panier`
          : `${item.name} (${size}) ajouté au panier`
      );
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
      this.orderHistory.unshift({
        number: receipt.number,
        date: receipt.date,
        city: receipt.city,
        itemsCount: receipt.itemsCount,
        total: receipt.total
      });
      if (this.orderHistory.length > 10) this.orderHistory = this.orderHistory.slice(0, 10);
      if (receipt.promoCode) {
        const used = this.rewardCodes.find(c => c.code === receipt.promoCode);
        if (used) used.used = true;
      }
      const pts = Math.floor(receipt.total);
      this.addPoints(`Commande ${receipt.number}`, pts, true);
      this.notify(`Commande ${receipt.number} confirmée ! +${pts} points KŌRA ⭐`, "accent");
    },

    // ---- KŌRA Rewards ----
    addPoints(label, pts, silent = false) {
      if (!pts) return;
      this.rewardsLog.unshift({
        id: Date.now() + Math.random().toString(36).slice(2, 6),
        label,
        pts,
        date: new Date().toLocaleDateString("fr-FR")
      });
      if (this.rewardsLog.length > 40) this.rewardsLog = this.rewardsLog.slice(0, 40);
      if (!silent) this.notify(`+${pts} points KŌRA ⭐ · ${label}`, "accent");
    },
    redeemReward(rewardId) {
      const reward = window.KORA_REWARDS.find(r => r.id === rewardId);
      if (!reward) return;
      if (this.levelIndex < reward.minLevel) {
        this.notify(`Niveau ${window.KORA_LEVELS[reward.minLevel].name} requis`);
        return;
      }
      if (this.rewardBalance < reward.cost) {
        this.notify(`Il vous manque ${reward.cost - this.rewardBalance} points`);
        return;
      }
      const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      do {
        code = "KR-" + Array.from({ length: 5 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
      } while (this.rewardCodes.some(c => c.code === code));
      this.rewardCodes.unshift({
        code,
        type: reward.type,
        value: reward.value,
        label: reward.label,
        used: false,
        date: new Date().toLocaleDateString("fr-FR")
      });
      this.addPoints(`Échange : ${reward.label}`, -reward.cost, true);
      this.notify(`Code ${code} créé (${reward.label}) 🎁`, "accent");
    },
    async copyRewardCode(code) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          this.notify(`Code ${code} copié ! Collez-le dans le panier.`, "accent");
          return;
        }
      } catch {
        // Ignore clipboard errors
      }
      this.notify(`Votre code : ${code}`, "accent");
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
      this.addPoints("Look enregistré", window.KORA_POINT_RULES.look, true);
      this.notify(`Look « ${look.title} » sauvegardé !`, "accent");
    },
    deleteLook(id) {
      this.savedLooks = this.savedLooks.filter(l => l.id !== id);
    },
    loadLook(look) {
      this.clearAllOutfit();
      look.pieces.forEach(p => {
        const live = this.products.find(x => x.id === p.id) || p;
        const slot = live.slotType || "top";
        this.outfitSlots[slot] = live;
      });
      this.notify(`Look « ${look.title} » chargé sur le moodboard`);
    },
    advisorLoadLook(look) {
      this.loadLook(look);
      this.showAdvisor = false;
      this.navigate("studio");
    },
    addLookToCart(pieces) {
      const lookId = Date.now();
      let added = 0;
      pieces.forEach(p => {
        if (this.addToCart({ item: p, size: (p.sizes && p.sizes[0]) || "M", lookId })) {
          added++;
        }
      });
      if (added > 0) {
        if (added < pieces.length) {
          this.notify(`${added}/${pieces.length} pièces ajoutées (stock limité sur une pièce)`, "accent");
        }
        this.showCart = true;
      }
    },

    // ---- Avis Clients ----
    addReview({ itemId, review }) {
      const existing = this.reviewsByProduct[itemId] || [];
      this.reviewsByProduct = {
        ...this.reviewsByProduct,
        [itemId]: [review, ...existing]
      };
      this.addPoints("Avis publié", window.KORA_POINT_RULES.review, true);
      this.notify(`Merci ! Votre avis a été publié ✨ +${window.KORA_POINT_RULES.review} pts`, "accent");
    },

    // ---- VIP Atelier Dispatch ----
    submitVip() {
      this.vipError = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.vipEmail.trim())) {
        this.vipError = "Veuillez saisir une adresse e-mail valide.";
        return;
      }
      if (!this.vipSubscribed) this.addPoints("Invitation Atelier VIP", window.KORA_POINT_RULES.vip, true);
      this.vipSubscribed = true;
      this.vipEmail = "";
      this.notify("Bienvenue à l'Atelier ! Code ATELIER10 débloqué ✨", "accent");
    },

    async copyVipCode() {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText("ATELIER10");
          this.notify("Code ATELIER10 copié ! Utilisez-le dans votre panier ✨", "accent");
          return;
        }
      } catch {
        // Ignore clipboard errors
      }
      this.notify("Code VIP : ATELIER10 (-10 %)", "accent");
    },

    scrollToTop() {
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    // ---- Création & Suppression de pièce perso ----
    createPiece(newPiece) {
      this.products.unshift(newPiece);
      const custom = loadStore("custom_pieces", []);
      custom.unshift(newPiece);
      saveStore("custom_pieces", custom);
      this.maxPriceFilter = Math.max(this.maxPriceFilter, newPiece.price);
      this.inStockOnly = false;
      this.searchQuery = "";
      this.activeVibe = "Tous";
      this.activeCategory = newPiece.category;
      this.activeView = "atelier";
      this.notify(`« ${newPiece.name} » publié dans ${newPiece.category} !`, "accent");
    },
    deleteCustomPiece(id) {
      const target = this.products.find(p => p.id === id && p.isCustom);
      if (!target) return;
      this.products = this.products.filter(p => p.id !== id);
      const custom = loadStore("custom_pieces", []).filter(p => p.id !== id);
      saveStore("custom_pieces", custom);
      this.wishlist = this.wishlist.filter(wId => wId !== id);
      this.recentlyViewedIds = this.recentlyViewedIds.filter(rId => rId !== id);
      ["layer", "top", "bottom"].forEach(slot => {
        if (this.outfitSlots[slot] && this.outfitSlots[slot].id === id) {
          this.outfitSlots[slot] = null;
        }
      });
      if (this.selectedItem && this.selectedItem.id === id) {
        this.selectedItem = null;
      }
      this.notify(`« ${target.name} » supprimée du dressing`);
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
    }, { threshold: 0.02, rootMargin: "0px 0px 40px 0px" });
    observer.observe(el);
    el._koraObserver = observer;
  },
  unmounted(el) {
    if (el._koraObserver) el._koraObserver.disconnect();
  }
});

// ---- Vue Router (routes sans <router-view> : le routeur pilote l'état de l'application) ----
const Empty = { render: () => null };
const router = VueRouter.createRouter({
  history: VueRouter.createWebHashHistory(),
  routes: [
    { path: "/", component: Empty },
    { path: "/studio", component: Empty },
    { path: "/favoris", component: Empty },
    { path: "/produit/:id", component: Empty }
  ],
  scrollBehavior: () => false
});
app.use(router);

app.mount("#app");
