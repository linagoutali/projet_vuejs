// ============================================================================
//  Composant : AppToast — Notification flottante animée
// ============================================================================
window.AppToast = {
  props: {
    toast: { type: Object, required: true }
  },
  template: `
    <transition name="kora-toast">
      <div v-if="toast.show" :key="toast.message" class="kora-toast" :class="'kora-toast-' + toast.type" role="status" aria-live="polite">
        <span class="kora-toast-dot"></span>
        <span>{{ toast.message }}</span>
      </div>
    </transition>
  `
};
