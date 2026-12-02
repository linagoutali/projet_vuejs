// ============================================================================
//  Composant : RewardsModal — KŌRA Rewards (points, niveaux, badges, récompenses)
//  Reçoit tout en props, n'émet que des intentions (redeem, copy-code, close).
// ============================================================================
window.RewardsModal = {
  components: { BaseModal: window.BaseModal },
  props: {
    show: { type: Boolean, default: false },
    balance: { type: Number, default: 0 },
    lifetime: { type: Number, default: 0 },
    levels: { type: Array, required: true },
    levelIndex: { type: Number, default: 0 },
    rewards: { type: Array, required: true },
    badges: { type: Array, required: true },
    codes: { type: Array, default: () => [] },
    log: { type: Array, default: () => [] }
  },
  emits: ["close", "redeem", "copy-code"],
  data() {
    return { tab: "rewards" };
  },
  computed: {
    level() { return this.levels[this.levelIndex]; },
    nextLevel() { return this.levels[this.levelIndex + 1] || null; },
    toNext() { return this.nextLevel ? Math.max(0, this.nextLevel.min - this.lifetime) : 0; },
    progress() {
      if (!this.nextLevel) return 100;
      const span = this.nextLevel.min - this.level.min;
      return Math.min(100, Math.round(((this.lifetime - this.level.min) / span) * 100));
    },
    unlockedCount() { return this.badges.filter(b => b.unlocked).length; },
    availableCodes() { return this.codes.filter(c => !c.used); }
  },
  methods: {
    state(r) {
      if (this.levelIndex < r.minLevel) return { ok: false, text: "Niveau " + this.levels[r.minLevel].name + " requis" };
      if (this.balance < r.cost) return { ok: false, text: "Encore " + (r.cost - this.balance) + " pts" };
      return { ok: true, text: "Échanger" };
    }
  },
  template: `
    <base-modal :show="show" dialog-class="kora-modal-form rewards-dialog" aria-label="KŌRA Rewards" @close="$emit('close')">
      <div class="p-4 p-lg-5">
        <span class="shelf-tag" style="background:#18181b;color:#fff;">KŌRA REWARDS</span>

        <div class="rewards-hero mt-3">
          <div>
            <div class="rewards-points"><strong>{{ balance }}</strong> <span>points</span></div>
            <div class="small text-muted">1 point par DT dépensé · +10 avis · +15 look · +20 VIP</div>
          </div>
          <div class="rewards-level">
            <span class="rewards-level-icon" aria-hidden="true">{{ level.icon }}</span>
            <div>
              <div class="fw-bold">Niveau {{ level.name }}</div>
              <div class="small text-muted">{{ level.perk }}</div>
            </div>
          </div>
        </div>

        <div class="rewards-progress mt-3" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
          <span :style="{ width: progress + '%' }"></span>
        </div>
        <div class="small text-muted mt-1">
          <template v-if="nextLevel">Encore <strong>{{ toNext }}</strong> points cumulés pour le niveau {{ nextLevel.icon }} {{ nextLevel.name }}</template>
          <template v-else>Niveau maximum atteint 🎉</template>
        </div>

        <div class="rewards-tabs mt-4" role="tablist">
          <button type="button" role="tab" :class="{ active: tab === 'rewards' }" @click="tab = 'rewards'">Récompenses</button>
          <button type="button" role="tab" :class="{ active: tab === 'codes' }" @click="tab = 'codes'">Mes codes <span v-if="availableCodes.length" class="kora-pill-badge">{{ availableCodes.length }}</span></button>
          <button type="button" role="tab" :class="{ active: tab === 'badges' }" @click="tab = 'badges'">Badges {{ unlockedCount }}/{{ badges.length }}</button>
          <button type="button" role="tab" :class="{ active: tab === 'history' }" @click="tab = 'history'">Historique</button>
        </div>

        <!-- Récompenses -->
        <div v-if="tab === 'rewards'" class="rewards-grid mt-3">
          <div v-for="r in rewards" :key="r.id" class="reward-card" :class="{ locked: !state(r).ok }">
            <div class="reward-icon" aria-hidden="true">{{ r.icon }}</div>
            <div class="flex-grow-1">
              <div class="fw-bold">{{ r.label }}</div>
              <div class="small text-muted">{{ r.desc }}</div>
            </div>
            <button type="button" class="btn btn-sm" :class="state(r).ok ? 'btn-kora-primary' : 'btn-kora-outline'"
                    :disabled="!state(r).ok" @click="$emit('redeem', r.id)">
              {{ r.cost }} pts<br /><small>{{ state(r).text }}</small>
            </button>
          </div>
        </div>

        <!-- Codes -->
        <div v-else-if="tab === 'codes'" class="mt-3">
          <p v-if="codes.length === 0" class="text-muted text-center py-4 mb-0">Aucun code pour l'instant. Échangez vos points dans l'onglet Récompenses.</p>
          <ul v-else class="list-unstyled mb-0 d-grid gap-2">
            <li v-for="c in codes" :key="c.code" class="reward-code" :class="{ used: c.used }">
              <div>
                <code>{{ c.code }}</code>
                <div class="small text-muted">{{ c.label }} · {{ c.date }}</div>
              </div>
              <span v-if="c.used" class="small text-muted">Utilisé</span>
              <button v-else type="button" class="btn btn-kora-outline btn-sm" @click="$emit('copy-code', c.code)">Copier 📋</button>
            </li>
          </ul>
          <p v-if="availableCodes.length" class="small text-muted mt-2 mb-0">Collez le code dans le panier, ou cliquez sur sa puce dans le panier.</p>
        </div>

        <!-- Badges -->
        <div v-else-if="tab === 'badges'" class="badges-grid mt-3">
          <div v-for="b in badges" :key="b.id" class="badge-tile" :class="{ unlocked: b.unlocked }">
            <div class="badge-emblem" aria-hidden="true">{{ b.unlocked ? b.icon : '🔒' }}</div>
            <div class="fw-semibold small">{{ b.name }}</div>
            <div class="small text-muted">{{ b.desc }}</div>
          </div>
        </div>

        <!-- Historique -->
        <div v-else class="mt-3">
          <p v-if="log.length === 0" class="text-muted text-center py-4 mb-0">Pas encore de points. Passez une commande de démonstration !</p>
          <ul v-else class="list-unstyled mb-0 rewards-log">
            <li v-for="l in log" :key="l.id">
              <span>{{ l.label }}<small class="text-muted d-block">{{ l.date }}</small></span>
              <strong :class="l.pts >= 0 ? 'text-success' : 'text-danger'">{{ l.pts >= 0 ? '+' : '' }}{{ l.pts }}</strong>
            </li>
          </ul>
        </div>
      </div>
    </base-modal>
  `
};
