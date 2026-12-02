// ============================================================================
//  Composant : BaseModal — fenêtre modale réutilisable
//  • <slot>          : contenu principal de la modale (slot par défaut)
//  • <Teleport>      : le rendu est déplacé dans #kora-modals (hors du flux du DOM)
//  • v-model:show    : ouverture/fermeture pilotée par le parent (modelValue-like)
// ============================================================================
window.BaseModal = {
  props: {
    show: { type: Boolean, default: false },
    ariaLabel: { type: String, default: "Fenêtre modale" },
    dialogClass: { type: String, default: "" },
    closeButton: { type: Boolean, default: true }
  },
  emits: ["close"],
  template: `
    <Teleport to="#kora-modals" defer>
      <transition name="kora-modal">
        <div v-if="show" class="kora-modal-backdrop" @click.self="$emit('close')">
          <div class="kora-modal-dialog" :class="dialogClass" role="dialog" aria-modal="true" :aria-label="ariaLabel">
            <button v-if="closeButton" type="button" class="kora-modal-close" @click="$emit('close')" aria-label="Fermer">✕</button>
            <slot></slot>
          </div>
        </div>
      </transition>
    </Teleport>
  `
};
