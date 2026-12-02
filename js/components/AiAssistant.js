// ============================================================================
//  Composant : AiAssistant — Styliste IA (Groq · gpt-oss-120b via /api/ai)
//  La clé API n'est JAMAIS dans le navigateur : le front appelle /api/ai (server.js).
//  Le catalogue (nom, prix, couleurs, stock) est envoyé comme contexte pour que
//  l'IA ne recommande que des pièces existantes, citées sous la forme [#id].
// ============================================================================
window.AiAssistant = {
  props: {
    show: { type: Boolean, default: false },
    products: { type: Array, required: true },
    currency: { type: String, default: "DT" }
  },
  components: { BaseModal: window.BaseModal },
  emits: ["close", "open-item"],
  data() {
    return {
      input: "",
      busy: false,
      error: "",
      messages: [], // { role: "user" | "assistant", content }
      suggestions: [
        "Une tenue de soirée à moins de 250 DT",
        "Comment porter le cardigan bleu roi ?",
        "Look streetwear pour l'été",
        "Quelles pièces sont en promo ?"
      ]
    };
  },
  computed: {
    systemPrompt() {
      const catalog = this.products.filter(p => p.stock > 0).map(p => ({
        id: p.id, nom: p.name, categorie: p.category, style: p.vibe, type: p.slotType,
        prix: p.price, ancien_prix: p.oldPrice || null,
        couleurs: (p.colors || []).map(c => c.name), tailles: p.sizes
      }));
      return (
        "Tu es le styliste IA de la boutique KŌRA STUDIO (mode, Tunis). " +
        "Réponds dans la langue du client (français, arabe tunisien ou anglais), de façon chaleureuse et brève (max 120 mots). " +
        "Recommande UNIQUEMENT des pièces de ce catalogue et cite chaque pièce sous la forme [#id] suivie de son nom. " +
        "Les prix sont en " + this.currency + ". N'invente ni pièce, ni prix, ni promotion. " +
        "Si rien ne correspond, dis-le honnêtement.\nCATALOGUE JSON : " + JSON.stringify(catalog)
      );
    }
  },
  watch: {
    messages() { this.$nextTick(() => { const el = this.$refs.log; if (el) el.scrollTop = el.scrollHeight; }); }
  },
  methods: {
    // Découpe un texte en segments texte / pièce pour afficher des puces cliquables (sans v-html)
    parts(text) {
      const out = [];
      const re = /\[#(\d+)\]/g;
      let last = 0, m;
      const clean = String(text).replace(/\*\*/g, "");
      while ((m = re.exec(clean))) {
        if (m.index > last) out.push({ type: "text", text: clean.slice(last, m.index) });
        const item = this.products.find(p => p.id === Number(m[1]));
        out.push(item ? { type: "item", item } : { type: "text", text: "" });
        last = m.index + m[0].length;
      }
      if (last < clean.length) out.push({ type: "text", text: clean.slice(last) });
      return out;
    },
    async send(text) {
      const q = (text || this.input).trim();
      if (!q || this.busy) return;
      this.error = "";
      this.input = "";
      this.messages.push({ role: "user", content: q });
      this.busy = true;
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ role: "system", content: this.systemPrompt }, ...this.messages]
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Erreur " + res.status);
        this.messages.push({ role: "assistant", content: data.reply || "Je n'ai pas de réponse pour le moment." });
      } catch (e) {
        this.error = e.message === "Failed to fetch"
          ? "Serveur injoignable : lancez « node server.js » puis ouvrez http://localhost:3000."
          : e.message;
      } finally {
        this.busy = false;
      }
    },
    reset() { this.messages = []; this.error = ""; }
  },
  template: `
    <base-modal :show="show" aria-label="Styliste IA" dialog-class="kora-ai-dialog" @close="$emit('close')">
      <div class="kora-ai">
        <header class="kora-ai-head">
          <div>
            <h3 class="mb-0">✦ Styliste IA</h3>
            <small class="text-muted">Propulsé par Groq · gpt-oss-120b</small>
          </div>
          <button v-if="messages.length" type="button" class="btn btn-sm btn-outline-secondary" @click="reset">Nouvelle discussion</button>
        </header>

        <div ref="log" class="kora-ai-log" aria-live="polite">
          <div v-if="!messages.length" class="kora-ai-welcome">
            <p class="mb-2">Bonjour ! Demandez-moi un look, une idée d'association ou un budget.</p>
            <div class="kora-ai-chips">
              <button v-for="s in suggestions" :key="s" type="button" class="kora-ai-chip" @click="send(s)">{{ s }}</button>
            </div>
          </div>

          <div v-for="(m, i) in messages" :key="i" class="kora-ai-msg" :class="m.role">
            <template v-if="m.role === 'assistant'">
              <template v-for="(part, j) in parts(m.content)" :key="j">
                <span v-if="part.type === 'text'">{{ part.text }}</span>
                <button v-else type="button" class="kora-ai-item" @click="$emit('open-item', part.item)">
                  <img :src="part.item.image" :alt="part.item.name" />
                  <span>{{ part.item.name }} · {{ part.item.price }} {{ currency }}</span>
                </button>
              </template>
            </template>
            <span v-else>{{ m.content }}</span>
          </div>

          <div v-if="busy" class="kora-ai-msg assistant text-muted">Le styliste réfléchit…</div>
          <div v-if="error" class="alert alert-danger py-2 mb-0" role="alert">{{ error }}</div>
        </div>

        <form class="kora-ai-form" @submit.prevent="send()">
          <input v-model.trim="input" type="text" class="form-control" maxlength="500"
                 placeholder="Ex : tenue pour un mariage, budget 300 DT…" :disabled="busy" />
          <button type="submit" class="btn btn-kora-primary" :disabled="busy || !input">Envoyer</button>
        </form>
      </div>
    </base-modal>
  `
};
