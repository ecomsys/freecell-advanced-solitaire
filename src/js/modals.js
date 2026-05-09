/*======================================================
/ МОДАЛЬНОЕ ОКНО ПОДТВЕРЖДЕНИЯ (PREMIUM VIP)
======================================================*/
export function showConfirmModal(options) {
  return new Promise((resolve) => {
    const { title, message, confirmText, cancelText } = options;

    const modal = document.createElement("div");
    modal.className = `
      fixed inset-0 z-[20000] flex items-center justify-center p-4
      bg-gradient-to-br from-black/35 via-black/45 to-emerald-950/50
      backdrop-blur-md
      animate-in fade-in duration-300
    `;

    modal.innerHTML = `
      <div class="min-w-[20rem] relative bg-gradient-to-b from-white via-gray-50 to-gray-100 rounded-2xl max-w-sm w-full p-6 text-gray-800 shadow-2xl shadow-black/40 border border-white/30 animate-in zoom-in-95 duration-300">

        <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 rounded-t-2xl"></div>
        
        <h3 class="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent mb-3 mt-2">${title}</h3>
        
        <div class="h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent mb-4"></div>
        
        <p class="text-gray-600 leading-relaxed mb-8">${message}</p>
        
        <div class="flex gap-3">
          <button id="confirm-cancel" class="cursor-pointer flex-1 py-3 px-4 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all duration-200 border border-gray-200 shadow-sm">
            ${cancelText || "Отмена"}
          </button>
          <button id="confirm-ok" class="cursor-pointer flex-1 py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-600 hover:via-yellow-600 hover:to-amber-700 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 active:scale-95 transition-all duration-200 border border-amber-400/30">
            ${confirmText || "ОК"}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = (result) => {
      modal.remove();
      resolve(result);
    };

    modal.querySelector("#confirm-ok")?.addEventListener("click", () => closeModal(true));
    modal.querySelector("#confirm-cancel")?.addEventListener("click", () => closeModal(false));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(false);
    });
  });
}