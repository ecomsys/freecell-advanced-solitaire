// src/js/render.js
import { getRankLabel, getSuitSymbol, isRedCard } from "./cardUtils";
import { checkWin } from "./state";

import {
  canMove,
  getValidDraggableStack,
  getAvailableDestinations,
  getMaxMovableCards,
} from "./rules";
/*======================================================
// CARD RENDER (PURE COMPONENT)
//======================================================*/
export function renderCard(card, columnIndex, cardIndex, game) {
  const element = document.createElement("div");

  // сохраняем ID карты в DOM элементе для поиска
  element.__cardId = card.id;

  // ФИКСИРОВАННЫЕ РАЗМЕРЫ (не резина!)
  element.className = `
    w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
    h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
    rounded-md lg:rounded-xl
    bg-white
    shadow-lg
    border
    border-black/20
    px-0.5 py-0 md:p-1.5
    absolute
    left-1/2
    -translate-x-1/2
    cursor-pointer
    select-none
    flex
    flex-col
    justify-between    
  `;

  // ПРОВЕРКА: можно ли перетащить стопку начиная с ЭТОЙ карты
  if (columnIndex !== -1 && game && game.state) {
    const column = game.state.columns[columnIndex];
    if (column && column.length > 0) {
      //  Лимит по формуле
      const maxMovable = getMaxMovableCards(game.state);
      const validStack = getValidDraggableStack(column, cardIndex, maxMovable);

      // Стопка должна доходить до верха колонки
      if (
        validStack.length > 0 &&
        validStack[validStack.length - 1] === column[column.length - 1]
      ) {
        const destinations = getAvailableDestinations(validStack, game.state);

        if (destinations.foundation || destinations.freecell) {
          element.classList.add("card-draggable-ready"); // 🟢
        } else if (destinations.column) {
          element.classList.add("card-draggable-column"); // 🟠
        }
      }
    }
  }

  const isRed = isRedCard(card);

  // фиксированный отступ между картами (тоже по брейкпоинту)
  let offset = 24 / 16;
  if (window.innerWidth >= 1536) offset = 38 / 16;
  else if (window.innerWidth >= 1280) offset = 32 / 16;
  else if (window.innerWidth >= 1040) offset = 32 / 16;
  else if (window.innerWidth >= 880) offset = 30 / 16;
  else if (window.innerWidth >= 722) offset = 28 / 16;
  else if (window.innerWidth >= 568) offset = 26 / 16;
  else if (window.innerWidth >= 455) offset = 24 / 16;
  else offset = 22 / 16;

  element.style.top = `${cardIndex * offset}rem`;

  // размер шрифта тоже фиксированный
  let textSize = "text-sm";
  let bigSize = "text-4xl";
  if (window.innerWidth >= 1536) {
    textSize = "text-xl";
    bigSize = "text-6xl";
  } else if (window.innerWidth >= 1280) {
    textSize = "text-lg";
    bigSize = "text-5xl";
  } else if (window.innerWidth >= 1040) {
    textSize = "text-md";
    bigSize = "text-5xl";
  } else if (window.innerWidth >= 880) {
    textSize = "text-md";
    bigSize = "text-4xl";
  } else if (window.innerWidth >= 722) {
    textSize = "text-md";
    bigSize = "text-5xl";
  } else if (window.innerWidth >= 568) {
    textSize = "text-sm";
    bigSize = "text-3xl";
  } else if (window.innerWidth >= 455) {
    textSize = "text-xs";
    bigSize = "text-2xl";
  }

  element.innerHTML = `
    <div class="font-bold ${textSize} ${isRed ? "text-red-600" : "text-black"}">
      ${getRankLabel(card.rank)}${getSuitSymbol(card.suit)}
    </div>
    <div class="self-center ${bigSize} ${isRed ? "text-red-600" : "text-black"}">
      ${getSuitSymbol(card.suit)}
    </div>
    <div class="font-bold self-end rotate-180 ${textSize} ${isRed ? "text-red-600" : "text-black"}">
      ${getRankLabel(card.rank)}${getSuitSymbol(card.suit)}
    </div>
  `;


  // ОБРАБОТЧИКИ ДЛЯ МЫШИ И ТАЧА
  function handleStart(e) {
    // Если уже тащим карту или пришло 2+ касания — игнорируем
    if (game?.dragging) return;
    if (e.touches && e.touches.length > 1) return;

    if (game?.handleTouchStart) {
      game.handleTouchStart(e);
    }

    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    game.selectCard(card, columnIndex, cardIndex, { clientX, clientY });

    // Блокируем скролл ТОЛЬКО если драг успешно запустился
    if (game.dragging) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  element.addEventListener("mousedown", handleStart);
  element.addEventListener("touchstart", handleStart, { passive: false });

  return element;
}

/*======================================================
// WIN MESSAGE
======================================================*/
let winMessageShown = false;

function showWinMessage() {
  if (winMessageShown) return;
  winMessageShown = true;

  // создаём модальное окно
  const modal = document.createElement("div");
  modal.className = `
    fixed inset-0 bg-black/70 flex items-center justify-center z-[10000]
    animate-in fade-in duration-300
  `;

  modal.innerHTML = `
    <div class="bg-white rounded-2xl p-8 text-center max-w-md mx-4 animate-in zoom-in-95 duration-300">
      <div class="text-6xl mb-4">🎉</div>
      <h2 class="text-3xl font-bold text-green-700 mb-2">Победа!</h2>
      <p class="text-gray-600 mb-6">Вы собрали все карты в дома!</p>
      <button id="win-new-game" class="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl transition">
        Новая игра
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("win-new-game")?.addEventListener("click", () => {
    modal.remove();
    winMessageShown = false;
    // перезапуск игры
    location.reload();
  });

  // клик вне модалки тоже закрывает
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.remove();
      winMessageShown = false;
    }
  });
}

/*======================================================
// BOARD RENDER
//======================================================*/
export function renderBoard(state, game) {
  const columnsElement = document.querySelector("#columns");
  const freeCellsElement = document.querySelector("#free-cells");
  const foundationsElement = document.querySelector("#foundations");

  if (!columnsElement || !freeCellsElement || !foundationsElement) return;

  columnsElement.innerHTML = "";
  freeCellsElement.innerHTML = "";
  foundationsElement.innerHTML = "";
  /*======================================================
  // COLUMNS
  ======================================================*/
  state.columns.forEach((column, colIndex) => {
    const columnElement = document.createElement("div");

    columnElement.className = `
      relative
      min-h-[15rem] sm:min-h-[28rem] 
      overflow-visible
    `;

    column.forEach((card, cardIndex) => {
      const cardElement = renderCard(card, colIndex, cardIndex, game);
      columnElement.appendChild(cardElement);
    });

    // РАСЧЁТ ДИНАМИЧЕСКОЙ ВЫСОТЫ (чтобы отталкивать второй ряд)
    const w = window.innerWidth;
    let offset = 24 / 16;
    if (w >= 1536) offset = 38 / 16;
    else if (w >= 1280) offset = 32 / 16;
    else if (w >= 1040) offset = 32 / 16;
    else if (w >= 880) offset = 30 / 16;
    else if (w >= 722) offset = 28 / 16;
    else if (w >= 568) offset = 26 / 16;
    else if (w >= 455) offset = 24 / 16;
    else offset = 22 / 16;

    // Высота одной карты ~6rem (соответствует h-card-* в Tailwind)
    // + небольшой запас, чтобы крайние карты не обрезались
    const cardBaseHeight = 5;
    const dynamicHeight = column.length * offset + cardBaseHeight;

    // Применяем inline-стиль: он перебьёт Tailwind min-h и заставит Grid расширить строку
    columnElement.style.minHeight = `${Math.max(15, dynamicHeight)}rem`;

    columnsElement.appendChild(columnElement);
  });

  /*======================================================
  // FREE CELLS
  // Клик по ячейке → перемещение карты из драга в эту ячейку
  // Клик по карте в ячейке (пока не реализован, только через drag)
  ======================================================*/
  state.freeCells.forEach((cell, index) => {
    const cellElement = document.createElement("div");

    // ТОТ ЖЕ КЛАСС, ЧТО У КАРТЫ

    cellElement.className = `
      w-card-null mob:w-card-xs  xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
      h-card-null mob:h-card-xs  xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 

      rounded-md lg:rounded-xl
      border-2 border-dashed
      border-white/40
      bg-white/10
      relative
      flex
      items-center
      justify-center
    `;

    cellElement.addEventListener("click", (e) => {
      if (e.target.closest('[class*="rounded-xl"]') && cell) {
        return;
      }
      if (game.dragging) {
        game.moveToFreeCell(index);
        renderBoard(state, game);
      }
    });

    if (cell) {
      const cardElement = renderCard(cell, -1, 0, game);
      cellElement.appendChild(cardElement);
    } else {
      cellElement.innerHTML = `
        <div class="flex flex-col gap-0 text-md sm:text-2xl md:text-3xl opacity-40 leading-[0.9] font-bold tracking-widest select-none pointer-events-none">
          <span>F</span>
          <span>r</span>
          <span>e</span>
          <span>e</span>
        </div>`;
    }
    freeCellsElement.appendChild(cellElement);
  });

  /*======================================================
  // FOUNDATIONS
  ======================================================*/
  Object.entries(state.foundations).forEach(([suit, pile]) => {
    const foundationElement = document.createElement("div");

    foundationElement.dataset.suit = suit;

    // ТОТ ЖЕ КЛАСС, ЧТО У КАРТЫ
    foundationElement.className = `
      w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
      h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
      rounded-md lg:rounded-xl
      border-2 border-dashed
      border-yellow-300/50
      bg-yellow-200/10
      relative
      flex
      items-center
      justify-center     
    `;

    foundationElement.addEventListener("click", () => {
      if (game.dragging) {
        game.moveToFoundation();
        renderBoard(state, game);
      }
    });

    const top = pile[pile.length - 1];

    if (top) {
      const cardElement = renderCard(top, -1, 0, game);
      foundationElement.appendChild(cardElement);
    } else {
      const suitSymbol = getSuitSymbol(suit);
      const isRed = suit === "hearts" || suit === "diamonds";

      foundationElement.innerHTML = `
        <div class="flex items-center justify-center w-full h-full text-4xl sm:text-6xl md:text-7xl opacity-70 select-none pointer-events-none ${isRed ? "text-red-500/70" : "text-gray-900/70"}">
          ${suitSymbol}
        </div>`;
    }

    foundationsElement.appendChild(foundationElement);
  });

  // после отрисовки всех элементов
  if (checkWin(state)) {
    showWinMessage();
  }
}
