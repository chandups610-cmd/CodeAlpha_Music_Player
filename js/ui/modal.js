/**
 * ============================================================================
 * AuraModal - Accessible Modal Dialog Component
 * AuraWave Music Player
 *
 * Implements accessible modal dialogs with focus trapping, Escape key closing,
 * focus return, and aria attributes.
 * ============================================================================
 */

const AuraModal = (() => {
  let activeModal = null;
  let previousActiveElement = null;

  const getOverlay = () => {
    let overlay = document.getElementById('aura-modal-overlay') || document.getElementById('app-modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'app-modal-overlay';
      overlay.className = 'modal-overlay';
      overlay.hidden = true;
      document.body.appendChild(overlay);
    }
    return overlay;
  };

  const show = ({ title, content, buttons = [], onClose = null }) => {
    previousActiveElement = document.activeElement;
    const overlay = getOverlay();

    overlay.innerHTML = `
      <div class="modal-dialog modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 class="modal-title" id="modal-title">${title}</h2>
          <button type="button" class="modal-close-btn" aria-label="Close dialog" title="Close (Esc)">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="modal-body" id="modal-body"></div>
        <div class="modal-footer modal-actions" id="modal-footer"></div>
      </div>
    `;

    const bodyEl = overlay.querySelector('#modal-body');
    if (typeof content === 'string') {
      bodyEl.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      bodyEl.appendChild(content);
    }

    const footerEl = overlay.querySelector('#modal-footer');
    buttons.forEach(btn => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn-modal ${btn.className || (btn.primary ? 'primary' : 'secondary')}`;
      b.textContent = btn.text;
      b.onclick = async (e) => {
        if (btn.onClick) {
          const res = await btn.onClick(overlay);
          if (res !== false) close();
        } else {
          close();
        }
      };
      footerEl.appendChild(b);
    });

    const closeBtn = overlay.querySelector('.modal-close-btn');
    closeBtn.onclick = close;

    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };

    overlay.hidden = false;
    overlay.classList.add('visible');
    overlay.classList.add('show');
    overlay.style.display = 'flex';
    activeModal = { overlay, onClose };

    // Move focus to first input or dialog
    const focusable = overlay.querySelectorAll('input:not([disabled]), button:not([disabled]), textarea:not([disabled]), [tabindex="0"]');
    if (focusable.length > 1) {
      focusable[1].focus(); // first element inside modal body
    } else if (focusable.length > 0) {
      focusable[0].focus();
    }

    // Keydown focus trap
    document.addEventListener('keydown', handleKeyDown);
  };

  const handleKeyDown = (e) => {
    if (!activeModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    if (e.key === 'Tab') {
      const overlay = activeModal.overlay;
      const focusables = Array.from(overlay.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex="0"]'));
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const close = () => {
    if (!activeModal) return;
    const { overlay, onClose } = activeModal;
    overlay.classList.remove('visible');
    overlay.classList.remove('show');
    overlay.style.display = 'none';
    overlay.hidden = true;
    overlay.innerHTML = '';
    document.removeEventListener('keydown', handleKeyDown);

    if (onClose) onClose();
    activeModal = null;

    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus();
    }
  };

  return {
    show,
    close,
    isActive() { return Boolean(activeModal); },

    // Standard Open Dialog
    open({ title, body, content, confirmText = 'Continue', cancelText = 'Cancel', danger = false, onConfirm, onCancel }) {
      const modalContent = body || content || '';
      const buttons = [];
      if (cancelText) {
        buttons.push({
          text: cancelText,
          primary: false,
          onClick: () => {
            if (typeof onCancel === 'function') onCancel();
            return true;
          }
        });
      }
      if (confirmText) {
        buttons.push({
          text: confirmText,
          primary: !danger,
          className: danger ? 'btn-danger' : 'btn-primary',
          onClick: async () => {
            if (typeof onConfirm === 'function') {
              const res = await onConfirm();
              if (res === false) return false;
            }
            return true;
          }
        });
      }
      return this.show({
        title,
        content: modalContent,
        buttons,
        onClose: onCancel
      });
    },

    // Quick Confirm Dialog
    confirm({ title, message, confirmText = 'Confirm', danger = false, onConfirm }) {
      this.show({
        title,
        content: `<p class="modal-confirm-msg">${message}</p>`,
        buttons: [
          { text: 'Cancel', primary: false, onClick: () => close() },
          {
            text: confirmText,
            primary: !danger,
            className: danger ? 'btn-danger' : 'btn-primary',
            onClick: () => {
              if (onConfirm) onConfirm();
              close();
            }
          }
        ]
      });
    },

    // Quick Prompt Dialog
    prompt({ title, label, placeholder = '', defaultValue = '', onConfirm }) {
      const form = document.createElement('form');
      form.onsubmit = (e) => e.preventDefault();
      form.innerHTML = `
        <div class="modal-form-field">
          <label for="modal-prompt-input" class="modal-label">${label}</label>
          <input type="text" id="modal-prompt-input" class="modal-input" placeholder="${placeholder}" value="${defaultValue}" autocomplete="off" required>
        </div>
      `;

      this.show({
        title,
        content: form,
        buttons: [
          { text: 'Cancel', primary: false, onClick: () => close() },
          {
            text: 'Save',
            primary: true,
            className: 'btn-primary',
            onClick: () => {
              const input = form.querySelector('#modal-prompt-input');
              const val = input ? input.value.trim() : '';
              if (onConfirm) onConfirm(val);
              close();
            }
          }
        ]
      });
    }
  };
})();

// Global Export
if (typeof window !== 'undefined') {
  window.AuraModal = AuraModal;
  window.Modal = AuraModal;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuraModal };
}
