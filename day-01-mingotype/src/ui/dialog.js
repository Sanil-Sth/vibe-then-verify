/**
 * dialog.js — a promise-based confirmation dialog built on the native
 * <dialog> element (focus trapping and Esc-to-close come for free).
 */

/**
 * @param {HTMLDialogElement} dialog - The dialog from index.html.
 * @returns {{confirm: (options: {title: string, message: string, confirmLabel: string}) => Promise<boolean>}}
 */
export function createConfirmDialog(dialog) {
  const title = dialog.querySelector('.dialog-title');
  const message = dialog.querySelector('.dialog-message');
  const confirmButton = dialog.querySelector('#confirm-ok');

  // Esc closes the dialog natively; keep it from also triggering page-level Esc shortcuts.
  dialog.addEventListener('keydown', (event) => event.stopPropagation());

  return {
    /**
     * Ask the user to confirm an action. Resolves true only on "confirm";
     * cancel, Esc, or any other way of closing resolves false.
     */
    confirm({ title: titleText, message: messageText, confirmLabel }) {
      if (dialog.open) return Promise.resolve(false);
      title.textContent = titleText;
      message.textContent = messageText;
      confirmButton.textContent = confirmLabel;
      dialog.returnValue = '';
      return new Promise((resolve) => {
        dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
        dialog.showModal();
      });
    },
  };
}
