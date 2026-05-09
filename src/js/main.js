import "../styles.css";

import { BaseHelpers } from "./utils/base-helpers";
import initAutoRem from "./utils/autorem";
import { initViewport } from "./utils/viewport";

import {
  createDeck,
  shuffleDeck,
  createInitialState,
  dealCards,
} from "./state";

import { Game } from "./game";
import { sounds } from "./sounds";
import { renderBoard } from "./render";
import { showConfirmModal } from "./modals";

import { exitFullScreen, requestFullscreen } from "./fullScreen";

/*======================================================
/ INIT VIEWPORT & AUTOREM
======================================================*/
BaseHelpers.addLoadedClass();
BaseHelpers.calcScrollbarWidth();
BaseHelpers.addTouchClass();

// Базовые скрипты для автомастабирования и больших экранов с dpr
const { scaleFactor, destroy } = initAutoRem({
  baseSiteWidth: 1536,
  baseFontSize: 16,
});

initViewport({
  breakpoint: 1536,
  designWidth: 1536,
});

/*======================================================
/ DOM ЭЛЕМЕНТЫ
======================================================*/
const app = document.querySelector("#app");

/*======================================================
/ ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
======================================================*/
let game = null;
let state = null;
let resizeTimeout = null;
let isGameStarted = false;
/*======================================================
/ ПРИВЕТСТВЕННАЯ СТРАНИЦА (PREMIUM VIP)
======================================================*/
function showWelcomeScreen() {
  isGameStarted = false;

  app.innerHTML = `
    <div class="relative min-w-[20rem] min-h-screen flex items-center justify-center p-6 overflow-hidden">
      
      <!-- Декоративные элементы фона (карточные символы) -->
      <div class="absolute inset-0 pointer-events-none opacity-10">
        <div class="absolute top-1/4 left-1/4 text-6xl animate-pulse">♠</div>
        <div class="absolute bottom-1/3 right-1/4 text-6xl animate-pulse delay-300">♥</div>
        <div class="absolute top-1/3 right-1/3 text-6xl animate-pulse delay-500">♣</div>
        <div class="absolute bottom-1/4 left-1/3 text-6xl animate-pulse delay-700">♦</div>
      </div>

      <div class="relative text-center max-w-md w-full">
        
        <!-- Заголовок с эффектом -->
        <div class="relative inline-block mb-6">         
          <div class="relative text-8xl animate-bounce">🃏</div>
        </div>
        
        <h1 class="text-5xl font-bold bg-gradient-to-r from-white via-amber-100 to-white bg-clip-text text-transparent mb-2 drop-shadow-lg">
          Солитер
        </h1>
               
        
        <p class="text-emerald-200/80 text-sm mb-10 leading-relaxed">
        Классический пасьянс <span class="text-emerald-300 font-medium mb-2 tracking-wide">FreeCell Solitaire</span>
          <br>
          <span class="text-emerald-400/90 font-medium">Николь интертеймент :-)</span>
        </p>
                
        <button id="start-game-btn" class="flex items-center justify-center gap-2 cursor-pointer w-full relative group overflow-hidden py-4 px-6 rounded-2xl font-bold text-lg text-black transition-all duration-300 active:scale-95">
          <!-- Градиентный фон + свечение -->
          <div class="absolute inset-0 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 group-hover:from-amber-500 group-hover:via-yellow-600 group-hover:to-amber-700 transition-all duration-300"></div>
          <div class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          <!-- Тень -->
          <div class="absolute inset-0 shadow-lg shadow-amber-500/40 group-hover:shadow-amber-500/60 transition-shadow duration-300 rounded-2xl"></div>
          <!-- Текст -->
           <svg class="w-6 h-6 drop-shadow-sm text-black">
              <use xlink:href="${import.meta.env.BASE_URL}icons/sprite/sprite.svg#gamepad"></use>
          </svg>
          <span class="relative flex items-center justify-center gap-2">Начать игру</span>
        </button>
        
        <!-- Кнопка ПРАВИЛА (Glass + Emerald) -->
        <button id="welcome-rules-btn" class="flex items-center justify-center gap-2 cursor-pointer w-full mt-4 relative group py-3 px-6 rounded-xl font-semibold text-emerald-100 transition-all duration-300 active:scale-95 backdrop-blur-sm border border-emerald-400/30">
          <!-- Фон со свечением -->
          <div class="absolute inset-0 bg-gradient-to-r from-emerald-600/20 via-teal-500/10 to-emerald-600/20 group-hover:from-emerald-500/30 group-hover:via-teal-400/20 group-hover:to-emerald-500/30 transition-all duration-300 rounded-xl"></div>
          <!-- Свечение при наведении -->
          <div class="absolute -inset-0.5 bg-gradient-to-r from-emerald-400/0 via-emerald-400/30 to-emerald-400/0 opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 rounded-xl"></div>
          <!-- Текст -->
          
          <svg class="w-6 h-6 drop-shadow-sm">
              <use xlink:href="${import.meta.env.BASE_URL}icons/sprite/sprite.svg#rules"></use>
          </svg>
          <span class="relative flex items-center justify-center gap-2">Правила</span>
        </button>
        
      </div>

      <!-- Кнопка НАЗАД (улучшенная) -->
      <a href="https://ecomsys.ru" class="cursor-pointer fixed top-4 sm:top-8 left-2.5 sm:left-8 w-[5rem] h-[5rem]
                  rounded-full flex items-center justify-center 
                  bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-md 
                  border border-white/30 shadow-lg shadow-black/20
                  hover:from-white/30 hover:to-white/20 hover:scale-105 hover:shadow-xl hover:shadow-black/30
                  text-white hover:text-amber-200 transition-all duration-300 active:scale-95">
          <svg class="w-[3.4375rem] h-[3.4375rem] drop-shadow-sm">
              <use xlink:href="${import.meta.env.BASE_URL}icons/sprite/sprite.svg#back"></use>
          </svg>
      </a>
      
    </div>
  `;

  document.getElementById("start-game-btn")?.addEventListener("click", () => {
    requestFullscreen();
    startGame();
  });

  document
    .getElementById("welcome-rules-btn")
    ?.addEventListener("click", () => {
      window.location.href = "rules.html";
    });
}
/*======================================================
/ ОСНОВНАЯ ИГРА
======================================================*/
function startGame() {
  if (isGameStarted) return;
  isGameStarted = true;

  initUI();
  initNewGame();
  loadSounds();
  initEvents();
}

/*======================================================
/ ФУНКЦИЯ НОВОЙ ИГРЫ
======================================================*/
function initNewGame() {
  // Гарантированно очищаем слой перед новой игрой
  const dragLayer = document.querySelector("#drag-layer");
  if (dragLayer) dragLayer.innerHTML = "";

  const deck = shuffleDeck(createDeck());
  state = createInitialState();
  dealCards(state, deck);

  if (game) {
    game.state = state;
    game.dragging = null;
    game.cleanupDrag();
  } else {
    game = new Game(state);
  }

  renderBoard(state, game);
  setTimeout(() => {
    if (game) game.startAutoMove();
  }, 100);
}

/*======================================================
/ RESET GAME (НОВАЯ ИГРА)
======================================================*/
function resetGame() {
  initNewGame();
}

/*======================================================
/ ИНИЦИАЛИЗАЦИЯ ИНТЕРФЕЙСА
======================================================*/
function initUI() {
  app.innerHTML = `
    <main class="relative h-full text-white">   

      <div class="container mx-auto px-8 sm:px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-3 sm:pt-4 md:pt-6">
        
        <!-- TOP AREA -->
        <div class="flex flex-col-reverse mob:flex-row justify-between items-start gap-0 sm:gap-3 md:gap-4 lg:gap-5 mb-1 sm:mb-5 md:mb-6 lg:mb-8">
          <div id="free-cells" class="mx-auto mob:mx-[initial] flex justify-between gap-y-1 sm:gap-1.5 md:gap-2 lg:gap-2.5"></div>
          <div id="foundations" class="mx-auto mob:mx-[initial] flex justify-between gap-y-1 sm:gap-1.5 md:gap-2 lg:gap-2.5"></div>
        </div>

        <!-- COLUMNS -->
        <div id="columns" class="grid grid-cols-4 mob:grid-cols-8 gap-1.5 sm:gap-2 md:gap-2.5 lg:gap-3"></div>

      </div>
      <div id="drag-layer" class="fixed top-0 left-0 w-full h-full pointer-events-none"></div>

      <!-- КНОПКИ -->
      <button id="rules-link" title="Правила игры" class="cursor-pointer fixed right-2 top-2 mob:right-4 mob:top-[initial] mob:bottom-4 bg-white/20 hover:bg-white/30 rounded-full p-2 mob:p-3 backdrop-blur-sm transition z-50">
        <svg class="w-7 h-7 mob:h-8 mob:w-8  text-amber-500 hover:text-amber-400 transition active:scale-95">
          <use href="${import.meta.env.BASE_URL}icons/sprite/sprite.svg#list"/>
        </svg>
      </button>
      
      <button id="new-game-btn" title="Новая игра" class="cursor-pointer fixed left-2 top-2 mob:left-4 mob:top-[initial] mob:bottom-4 bg-white/20 hover:bg-white/30 rounded-full p-2 mob:p-3 backdrop-blur-sm transition z-50">
        <svg class="w-7 h-7 mob:h-8 mob:w-8 text-amber-500 hover:text-amber-400 hover:text-yellow-500 transition active:scale-95">
          <use href="${import.meta.env.BASE_URL}icons/sprite/sprite.svg#refresh"/>
        </svg>
      </button>
    </main>
  `;

  // Кнопка правил → теперь ведёт в главное меню
  document.getElementById("rules-link")?.addEventListener("click", async () => {
    const confirmed = await showConfirmModal({
      title: "Главное меню",
      message: "Вернуться в главное меню? Текущий прогресс будет потерян.",
      confirmText: "Да, в меню",
      cancelText: "Отмена",
    });

    if (confirmed) {
      isGameStarted = false;
      exitFullScreen();
      showWelcomeScreen();
    }
  });

  // Кнопка новой игры
  document
    .getElementById("new-game-btn")
    ?.addEventListener("click", handleNewGame);
}

/*======================================================
/ ЗАГРУЗКА ЗВУКОВ
======================================================*/
async function loadSounds() {
  await sounds.loadSound(
    "place",
    `${import.meta.env.BASE_URL}sounds/place.mp3`,
  );
  await sounds.loadSound(
    "success",
    `${import.meta.env.BASE_URL}sounds/success.mp3`,
  );
  await sounds.loadSound(
    "victory",
    `${import.meta.env.BASE_URL}sounds/victory.mp3`,
  );
}

/*======================================================
/ ОБРАБОТЧИКИ ДРАГА
======================================================*/
function handleMove(e) {
  if (!game?.dragging) return;
  // Если во время движения добавился второй палец — игнорируем событие
  if (e.touches && e.touches.length > 1) return;

  let clientX, clientY;
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
    // preventDefault только для тача, чтобы карта не "дёргалась"
    // но НЕ блокируем скролл полностью — авто-скролл в game.js сам решит
    e.preventDefault();
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  // Вся логика авто-скролла теперь внутри game.moveDragElement()
  game.moveDragElement(clientX, clientY);
}

function handleEnd(e) {
  if (game) game.isVerticalDrag = false;
  if (!game?.dragging) return;

  // Берём только ОДИН завершившийся палец
  let clientX, clientY;
  if (e.changedTouches && e.changedTouches.length > 0) {
    clientX = e.changedTouches[0].clientX;
    clientY = e.changedTouches[0].clientY;
  } else if (e.changedTouches && e.changedTouches.length === 0) {
    // Мультитач-отпускание без целевого пальца — отменяем драг безопасно
    game.cancelDrag();
    return;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  const elementsUnderCursor = document.elementsFromPoint(clientX, clientY);
  let dropTarget = null;

  for (const el of elementsUnderCursor) {
    if (el.id === "columns" || el.closest("#columns")) {
      const columnDiv = el.closest("#columns > div");
      if (columnDiv) {
        const columnIndex = Array.from(
          document.querySelector("#columns").children,
        ).indexOf(columnDiv);
        dropTarget = { type: "column", index: columnIndex };
        break;
      }
    }
    if (el.id === "free-cells" || el.closest("#free-cells")) {
      const freeCellDiv = el.closest("#free-cells > div");
      if (freeCellDiv) {
        const cellIndex = Array.from(
          document.querySelector("#free-cells").children,
        ).indexOf(freeCellDiv);
        dropTarget = { type: "freecell", index: cellIndex };
        break;
      }
    }
    if (el.id === "foundations" || el.closest("#foundations")) {
      const foundationDiv = el.closest("#foundations > div");
      if (foundationDiv) {
        const foundationIndex = Array.from(
          document.querySelector("#foundations").children,
        ).indexOf(foundationDiv);
        const suits = ["hearts", "diamonds", "clubs", "spades"];
        dropTarget = { type: "foundation", suit: suits[foundationIndex] };
        break;
      }
    }
  }

  if (dropTarget) {
    switch (dropTarget.type) {
      case "column":
        game.dropToColumn(dropTarget.index);
        break;
      case "freecell":
        game.dropToFreeCell(dropTarget.index);
        break;
      case "foundation":
        game.dropToFoundation(dropTarget.suit);
        break;
    }
  } else {
    game.cancelDrag();
  }
}

/*======================================================
/ РЕСАЙЗ
======================================================*/
function handleResize() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    if (state && game && isGameStarted) {
      renderBoard(state, game);
    }
  }, 100);
}

/*======================================================
/ ИНИЦИАЛИЗАЦИЯ СОБЫТИЙ
======================================================*/
function initEvents() {
  document.addEventListener("mousemove", handleMove);
  // passive: false — чтобы e.preventDefault() работал для тача
  document.addEventListener("touchmove", handleMove, { passive: false });
  document.addEventListener("mouseup", handleEnd);
  document.addEventListener("touchend", handleEnd);
  document.addEventListener("touchcancel", handleEnd);
  window.addEventListener("resize", handleResize);
}
/*======================================================
/ ПРОВЕРКА ПЕРЕД НОВОЙ ИГРОЙ
======================================================*/
async function handleNewGame() {
  const confirmed = await showConfirmModal({
    title: "Новая игра",
    message: "Начать новую игру? Текущий прогресс будет потерян.",
    confirmText: "Да, начать",
    cancelText: "Отмена",
  });

  if (confirmed) {
    requestFullscreen();
    resetGame();
  }
}

/*======================================================
/ СТАРТ (ПРИВЕТСТВЕННАЯ СТРАНИЦА)
======================================================*/
showWelcomeScreen();
