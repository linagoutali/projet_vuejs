// ============================================================================
//  Composant : KoraLogo — Emblème vectoriel couture & typographie éditoriale
// ============================================================================
window.KoraLogo = {
  props: {
    size: {
      type: String,
      default: "md",
      validator: (val) => ["sm", "md", "lg"].includes(val)
    },
    showSubtitle: { type: Boolean, default: true },
    monogramOnly: { type: Boolean, default: false }
  },
  computed: {
    iconPx() {
      if (this.size === "sm") return 30;
      if (this.size === "lg") return 46;
      return 38;
    }
  },
  template: `
    <span class="kora-logo-lockup" :class="'kora-logo-' + size">
      <span class="kora-logo-emblem" :style="{ width: iconPx + 'px', height: iconPx + 'px' }" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Cadre couture octogonal doux -->
          <rect x="2" y="2" width="44" height="44" rx="11" class="logo-frame" />
          <rect x="5.5" y="5.5" width="37" height="37" rx="8" class="logo-inner-rule" />
          <!-- Cintre / courbe macron stylisée -->
          <path d="M16 14.5C19 11.8 29 11.8 32 14.5" class="logo-accent-stroke" stroke-width="2" stroke-linecap="round" />
          <!-- Monogramme K + O entrelacés -->
          <path d="M14.5 19V33.5M14.5 26.2L22.5 19M17.8 23.4L23.2 33.5" class="logo-ink-stroke" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="30.5" cy="26.5" r="5.6" class="logo-ink-stroke" stroke-width="2.2" />
          <circle cx="30.5" cy="26.5" r="1.4" class="logo-accent-fill" />
        </svg>
      </span>
      <span v-if="!monogramOnly" class="kora-brand-text">
        <strong>KŌRA</strong>
        <small v-if="showSubtitle">STUDIO · SÉOUL × TUNIS</small>
      </span>
    </span>
  `
};
