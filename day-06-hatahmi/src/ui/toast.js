// Short on-screen messages.

const toastEl = document.getElementById('toast');

function toast(t) {
  toastEl.textContent = t;
  toastEl.style.opacity = 1;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    toastEl.style.opacity = 0;
  }, 2200);
}

export { toast };
