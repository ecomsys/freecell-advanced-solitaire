// src/js/game.js

import { renderBoard } from "./render";
import { setCardLocation } from "./state";
import { checkWin } from "./state";
import { sounds } from "./sounds";

import { getSuitSymbol, getRankLabel, isRedCard } from "./cardUtils";

import {
  canMove,
  getValidDraggableStack,
  getAvailableDestinations,
  getMaxMovableCards,
} from "./rules";

export class Game {
  constructor(state) {
    this.state = state;

    // DRAG STATE
    this.dragging = null;
    this.dragEl = null;

    // ANIMATION STATE
    this.animating = false;

    // LOCK STATE — блокировка управления во время авто-укладки
    this.isAutoMoving = false;

    //  для фикса скролла на мобильных
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.isVerticalDrag = false;

    this.lastAutoScroll = 0;

    // Для отслеживания направления драга
    this.lastDragX = 0;
    this.lastDragY = 0;

    this.dragCenterOffset = null;
  }

  /*======================================================
  // ОБРАБОТКА НАЧАЛА КАСАНИЯ (для фикса скролла)
  // Вызывается из renderCard перед game.selectCard
  ======================================================*/
  handleTouchStart(e) {
    if (e.touches) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
      this.isVerticalDrag = false;
    }
  }

  /*======================================================
  // ПРОВЕРКА: это скролл страницы или драг карты?
  // Вызывается из main.js в handleMove
  // @returns {boolean} true = это скролл, нужно отменить драг
  ======================================================*/
  isPageScroll(e) {
    if (!e.touches || !this.dragging) return false;

    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const deltaY = Math.abs(currentY - this.touchStartY);
    const deltaX = Math.abs(currentX - this.touchStartX);

    // Если тащат сильно вниз/вверх и вертикаль > горизонтали → это скролл
    if (deltaY > 15 && deltaY > deltaX) {
      return true;
    }
    return false;
  }

  /*======================================================
  // START DRAG
  // @param {Object} card - карта которую тащим
  // @param {number} columnIndex - индекс колонки откуда тащим (-1 для freecell/foundation)
  // @param {number} cardIndex - индекс карты в колонке (0 для freecell)
  // @param {MouseEvent} event - событие мыши
  =======================================================*/
  selectCard(card, columnIndex, cardIndex, event) {
    // если идёт авто-укладка — запрещаем драг
    if (this.isAutoMoving) return;

    // СЛУЧАЙ 1: карта из FREECELL
    if (columnIndex === -1) {
      const freeCellIndex = this.state.freeCells.findIndex(
        (c) => c?.id === card.id,
      );
      if (freeCellIndex !== -1) {
        this.dragging = {
          stack: [card], // в freecell всегда одна карта
          from: {
            type: "freecell",
            freeCellIndex,
          },
        };
        this.createDragElement([card], event.clientX, event.clientY);
        return;
      }
    }

    // СЛУЧАЙ 2: карта из КОЛОНКИ
    const column = this.state.columns[columnIndex];
    if (!column) return;

    // Считаем лимит по формуле FreeCell
    const maxMovable = getMaxMovableCards(this.state);
    const validStack = getValidDraggableStack(column, cardIndex, maxMovable);

    // Стопка должна быть не пустой и доходить до верха колонки
    if (
      validStack.length === 0 ||
      validStack[validStack.length - 1] !== column[column.length - 1]
    ) {
      return;
    }

    this.dragging = {
      stack: validStack,
      from: {
        type: "column",
        columnIndex,
        cardIndex,
      },
    };

    this.createDragElement(validStack, event.clientX, event.clientY);
  }

  /*======================================================
  // CREATE VISUAL DRAG ELEMENT
  // Создаёт копию карты для перетаскивания с тем же стилем, что и обычные карты
  // @param {Object} card - карта которую тащим
  // @param {number} x - координата X курсора
  // @param {number} y - координата Y курсора
  =======================================================*/
  createDragElement(stack, x, y) {
    if (!stack || stack.length === 0) return;

    const dragLayer = document.querySelector("#drag-layer");
    if (!dragLayer) return;

    const container = document.createElement("div");
    container.className = "fixed z-[9999] pointer-events-none";

    stack.forEach((card, idx) => {
      const cardEl = this.createSingleDragCard(card, idx);
      container.appendChild(cardEl);
    });

    dragLayer.appendChild(container);
    this.dragEl = container;
    this.dragStackOffsets = stack.map((_, idx) => ({
      offsetY: idx * 12,
      offsetX: idx * 4,
    }));

    //  Сбрасываем смещение для новой стопки
    this.dragCenterOffset = null;

    this.moveDragElement(x, y);
  }
  /*======================================================
  // CREATE SINGLE DRAG CARD
  =======================================================*/
  createSingleDragCard(card, indexInStack) {
    const el = document.createElement("div");

    const isRed = isRedCard(card);
    const suitSymbol = getSuitSymbol(card.suit);
    const rankLabel = getRankLabel(card.rank);

    // те же классы, что у обычных карт
    el.className = `
    w-card-null mob:w-card-xs xs:w-card-sm sm:w-card-md md:w-card-lg lg:w-card-xl 
    h-card-null mob:h-card-xs xs:h-card-sm sm:h-card-md md:h-card-lg lg:h-card-xl 
    absolute
    bg-white
    shadow-2xl
    rounded-md lg:rounded-xl
    border border-black/30
    flex flex-col justify-between
    p-1 md:p-2
  `;

    // небольшой поворот для эффекта стопки
    const rotate = (indexInStack - 1) * 1.5;
    const edge = (indexInStack - 1) * 1.5;
    el.style.transform = `rotate(${rotate}deg) translateY(${edge}rem)`;
    el.style.filter = "drop-shadow(0 0.625rem 0.5rem rgb(0 0 0 / 0.2))";

    // размер шрифта (такая же логика как в renderCard)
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

    el.innerHTML = `
    <div class="font-bold ${textSize} ${isRed ? "text-red-600" : "text-black"}">
      ${rankLabel}${suitSymbol}
    </div>
    <div class="self-center ${bigSize} ${isRed ? "text-red-600" : "text-black"}">
      ${suitSymbol}
    </div>
    <div class="font-bold self-end rotate-180 ${textSize} ${isRed ? "text-red-600" : "text-black"}">
      ${rankLabel}${suitSymbol}
    </div>
  `;

    return el;
  }

  /*======================================================
  // MOVE DRAG ELEMENT + УМНЫЙ АВТО-СКРОЛЛ (ПО НАПРАВЛЕНИЮ)
  ======================================================*/
  moveDragElement(x, y) {
    if (!this.dragEl) return;

    const cards = this.dragEl.children;

    // Динамически измеряем центр первой карты при первом кадре драга
    if (!this.dragCenterOffset && cards[0]) {
      this.dragCenterOffset = {
        x: cards[0].offsetWidth / 2 || 60,
        y: cards[0].offsetHeight / 2 || 40,
      };
    }

    // Используем измеренный центр вместо жестких -60/-40
    const baseX = x - (this.dragCenterOffset?.x || 60);
    const baseY = y - (this.dragCenterOffset?.y || 40);

    // Определяем направление движения
    const moveX = x - this.lastDragX;
    const moveY = y - this.lastDragY;
    this.lastDragX = x;
    this.lastDragY = y;

    // Зоны авто-скролла: 1/4 высоты экрана от краёв
    const scrollZone = window.innerHeight * 0.25;
    const scrollSpeed = 10;
    const deadzone = 0; // микро-порог, чтобы не дергалось при микро-движениях

    // Верхняя зона: скроллим ВВЕРХ только если тянем ВВЕРХ
    if (y < scrollZone && moveY < -deadzone) {
      window.scrollBy({ top: -scrollSpeed, behavior: "auto" });
    }
    // Нижняя зона: скроллим ВНИЗ только если тянем ВНИЗ
    else if (y > window.innerHeight - scrollZone && moveY > deadzone) {
      window.scrollBy({ top: scrollSpeed, behavior: "auto" });
    }

    // Clamp координат: не даём картам улететь за края (убирает горизонтальный скролл)
    const margin = 20;
    const clampX = (val) =>
      Math.max(margin, Math.min(window.innerWidth - 100, val));
    const clampY = (val) =>
      Math.max(margin, Math.min(window.innerHeight - 100, val));

    // Позиционируем карты
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const offsetX = this.dragStackOffsets?.[i]?.offsetX || i * 4;
      const offsetY = this.dragStackOffsets?.[i]?.offsetY || i * 12;

      card.style.left = `${clampX(baseX + offsetX)}px`;
      card.style.top = `${clampY(baseY + offsetY)}px`;
    }
  }

  /*======================================================
  // APPLY MOVE (ЕДИНСТВЕННОЕ МЕСТО МУТАЦИИ STATE)
  =======================================================*/
  applyMove(cardOrStack, from, type, target, meta) {
    // Определяем, что передано: одна карта или стопка
    const isStack = Array.isArray(cardOrStack);
    const stack = isStack ? cardOrStack : [cardOrStack];
    const singleCard = isStack ? null : cardOrStack;

    /*------------------------------
  // REMOVE FROM SOURCE
  ------------------------------*/
    if (from.type === "column") {
      const column = this.state.columns[from.columnIndex];
      if (!column) return;

      if (isStack) {
        // Удаляем ВСЕ карты стека из колонки
        // Стек идёт сверху вниз: [9♠, 8♦, 7♣]
        // from.cardIndex — индекс ВЕРХНЕЙ карты стека
        const startIndex = from.cardIndex;
        const deleteCount = stack.length;

        // проверка: не выходим ли за границы
        if (startIndex + deleteCount <= column.length) {
          column.splice(startIndex, deleteCount);
        } else {
          console.warn(
            "applyMove: попытка удалить больше карт, чем есть в колонке",
          );
          return;
        }
      } else {
        // Одиночная карта (старая логика)
        const index = column.findIndex((c) => c.id === singleCard.id);
        if (index !== -1) {
          column.splice(index, 1);
        }
      }
    }

    if (from.type === "freecell") {
      const freeCellIndex = from.freeCellIndex;
      if (
        this.state.freeCells[freeCellIndex]?.id ===
        (singleCard?.id || stack[0]?.id)
      ) {
        this.state.freeCells[freeCellIndex] = null;
      }
    }

    /*------------------------------
  // ADD TO TARGET
  ------------------------------*/
    switch (type) {
      case "column": {
        // Добавляем ВСЕ карты стека по порядку
        for (const card of stack) {
          target.push(card);
          setCardLocation(this.state, card.id, {
            type: "column",
            columnIndex: this.state.columns.indexOf(target),
          });
        }
        sounds.play("place");
        break;
      }

      case "foundation": {
        // На фундамент можно класть только по одной карте!
        if (!singleCard) {
          console.warn("applyMove: нельзя положить стопку на фундамент");
          this.cancelDrag();
          return;
        }
        target.push(singleCard);
        setCardLocation(this.state, singleCard.id, {
          type: "foundation",
          suit: singleCard.suit,
        });
        sounds.play("success");
        this._safeRender();
        break;
      }

      case "freecell": {
        // В freecell можно класть только по одной карте!
        if (!singleCard) {
          console.warn("applyMove: нельзя положить стопку в freecell");
          this.cancelDrag();
          return;
        }

        if (typeof meta.index !== "number") return;
        if (target[meta.index] !== null) return;

        target[meta.index] = singleCard;
        setCardLocation(this.state, singleCard.id, {
          type: "freecell",
          index: meta.index,
        });
        sounds.play("place");
        break;
      }
    }
  }

  /*======================================================
  // CLEANUP DRAG
  =======================================================*/
  cleanupDrag() {
    this.dragging = null;
    this.dragStackOffsets = null;
    if (this.dragEl) {
      this.dragEl.remove();
      this.dragEl = null;
    }
    // полностью выжигаем drag-layer на случай зависших элементов
    const dragLayer = document.querySelector("#drag-layer");
    if (dragLayer) dragLayer.innerHTML = "";
  }
  /*======================================================
  // ACTION: ПЕРЕМЕСТИТЬ В КОЛОНКУ (для кликов)
  // @param {number} index - индекс целевой колонки
  =======================================================*/
  moveToColumn(index) {
    this.dropToColumn(index);
  }

  /*======================================================
  // ACTION: ПЕРЕМЕСТИТЬ В FREECELL (для кликов)
  // @param {number} index - индекс целевой ячейки (0-3)
  =======================================================*/
  moveToFreeCell(index) {
    this.dropToFreeCell(index);
  }

  /*======================================================
  // ACTION: ПЕРЕМЕСТИТЬ НА ФУНДАМЕНТ
  // Вызывается при клике на foundation
  // Берёт масть из драгаемой карты
  =======================================================*/
  moveToFoundation() {
    if (!this.dragging) return;

    const { stack, from } = this.dragging;

    if (!stack || stack.length === 0) {
      this.cancelDrag();
      return;
    }

    // только одна карта
    if (stack.length !== 1) {
      this.cancelDrag();
      return;
    }

    const singleCard = stack[0];
    const suit = singleCard.suit;
    const target = this.state.foundations[suit];

    const allowed = canMove({
      type: "foundation",
      sourceCard: singleCard,
      target: target,
      state: this.state,
    });

    if (!allowed) {
      this.cancelDrag();
      return;
    }

    this.applyMove(singleCard, from, "foundation", target, {});
    this.cleanupDrag();
    this.autoMoveToFoundation();
  }

  /*======================================================
  // CANCEL DRAG - ОТМЕНА ПЕРЕТАСКИВАНИЯ С FADE-OUT
  // Карта плавно исчезает, без сложных перемещений
  =======================================================*/
  cancelDrag() {
    if (!this.dragging || !this.dragEl) {
      this.cleanupDrag();
      renderBoard(this.state, this);
      return;
    }

    if (this.animating) return;

    this.animating = true;

    const dragElement = this.dragEl;

    // просто плавно исчезаем
    dragElement.style.transition = "opacity 0.25s ease-out";
    dragElement.style.opacity = "0";

    // после исчезновения удаляем элемент и перерисовываем
    setTimeout(() => {
      this.cleanupDrag();
      this._safeRender();
      this.animating = false;
    }, 250);
  }

  /*======================================================
  // DROP TO COLUMN
  // Вызывается когда пользователь отпускает карту над колонкой
  // @param {number} columnIndex - индекс целевой колонки
  =======================================================*/
  async dropToColumn(columnIndex) {
    if (!this.dragging) return;
    const targetEl = document.querySelectorAll("#columns > div")[columnIndex];
    const target = this.state.columns[columnIndex];
    const { stack, from } = this.dragging;

    if (!stack?.length) {
      this.cancelDrag();
      return;
    }

    const allowed = canMove({
      type: "column",
      sourceStack: stack,
      sourceCard: null,
      target,
      state: this.state,
    });
    if (!allowed) {
      navigator.vibrate?.(40); // Вибрация при неверном ходе
      this.cancelDrag();
      return;
    }

    // Анимация ПЕРЕД изменением состояния
    await this.animateDrop(targetEl);
    this.applyMove(stack, from, "column", target, {});
    this.cleanupDrag();
    this._safeRender();
    this.autoMoveToFoundation();
  }

  /*======================================================
  // DROP TO FREE CELL
  // Вызывается когда пользователь отпускает карту над freecell
  // @param {number} cellIndex - индекс целевой ячейки (0-3)
  =======================================================*/

  async dropToFreeCell(cellIndex) {
    if (!this.dragging) return;
    const targetEl = document.querySelectorAll("#free-cells > div")[cellIndex];
    const target = this.state.freeCells;
    const { stack, from } = this.dragging;

    if (!stack?.length) {
      this.cancelDrag();
      return;
    }
    if (stack.length !== 1) {
      this.cancelDrag();
      return;
    }

    const allowed = canMove({
      type: "freecell",
      sourceCard: stack[0],
      target,
      state: this.state,
      index: cellIndex,
    });
    if (!allowed) {
      navigator.vibrate?.(40);
      this.cancelDrag();
      return;
    }

    await this.animateDrop(targetEl);
    this.applyMove(stack[0], from, "freecell", target, { index: cellIndex });
    this.cleanupDrag();
    this._safeRender();
    this.autoMoveToFoundation();
  }
  /*======================================================
  // DROP TO FOUNDATION
  // Вызывается когда пользователь отпускает карту над фундаментом
  // @param {string} suit - масть целевого фундамента (hearts/diamonds/clubs/spades)
  =======================================================*/

  async dropToFoundation(suit) {
    if (!this.dragging) return;
    const targetEl = document.querySelector(
      `#foundations > div[data-suit="${suit}"]`,
    );
    // Если data-suit нет, берём по индексу (fallback)
    const targetDivs = document.querySelectorAll("#foundations > div");
    const targetElResolved =
      targetEl ||
      targetDivs[["hearts", "diamonds", "clubs", "spades"].indexOf(suit)];

    const target = this.state.foundations[suit];
    const { stack, from } = this.dragging;

    if (!stack?.length) {
      this.cancelDrag();
      return;
    }
    if (stack.length !== 1) {
      this.cancelDrag();
      return;
    }

    const allowed = canMove({
      type: "foundation",
      sourceCard: stack[0],
      target,
      state: this.state,
    });
    if (!allowed) {
      navigator.vibrate?.(40);
      this.cancelDrag();
      return;
    }

    await this.animateDrop(targetElResolved);
    this.applyMove(stack[0], from, "foundation", target, {});
    this.cleanupDrag();
    this._safeRender();
    this.autoMoveToFoundation();
  }
  /*======================================================
  // START AUTO MOVE (с блокировкой управления)
  =======================================================*/
  async startAutoMove() {
    // если уже авто-укладка идёт — не запускаем повторно
    if (this.isAutoMoving) return;

    this.isAutoMoving = true;

    // добавляем класс блокировки на body (для CSS)
    document.body.classList.add("auto-moving");

    await this.autoMoveToFoundation();

    this.isAutoMoving = false;
    document.body.classList.remove("auto-moving");
  }

  /*======================================================
  // AUTO MOVE TO FOUNDATION
  // Проверяет все колонки и freecell на наличие карт,
  // которые можно положить на foundation, и автоматически их укладывает
  =======================================================*/
  async autoMoveToFoundation() {
    // если уже идёт авто-укладка — выходим (безопасность)
    if (this.isAutoMoving && this.isAutoMoving === true) {
      // пропускаем рекурсивный вызов
    }

    let moved = false;

    const findMovableCard = () => {
      // 1. Проверяем freecells
      for (let i = 0; i < this.state.freeCells.length; i++) {
        const card = this.state.freeCells[i];
        if (!card) continue;

        const target = this.state.foundations[card.suit];
        if (
          canMove({
            type: "foundation",
            sourceCard: card,
            target: target,
            state: this.state,
          })
        ) {
          return { card, from: { type: "freecell", freeCellIndex: i } };
        }
      }

      // 2. Проверяем колонки (только верхние карты)
      for (let i = 0; i < this.state.columns.length; i++) {
        const column = this.state.columns[i];
        if (column.length === 0) continue;

        const card = column[column.length - 1];
        const target = this.state.foundations[card.suit];

        if (
          canMove({
            type: "foundation",
            sourceCard: card,
            target: target,
            state: this.state,
          })
        ) {
          return {
            card,
            from: {
              type: "column",
              columnIndex: i,
              cardIndex: column.length - 1,
            },
          };
        }
      }

      return null;
    };

    const moveNext = async () => {
      const movable = findMovableCard();
      if (!movable) return moved;

      moved = true;

      const { card, from } = movable;
      const suit = card.suit;
      const target = this.state.foundations[suit];

      // Пытаемся анимировать, но если не вышло — просто двигаем стейт
      const animated = await this._autoFlyCard(card, from, suit);

      // Обновляем стейт в любом случае
      this.applyMove(card, from, "foundation", target, {});
      this._safeRender();

      sounds.play("success");

      await new Promise((resolve) => setTimeout(resolve, 400));
      await moveNext();
    };

    await moveNext();

    if (moved) {
      this._safeRender();
      if (checkWin(this.state)) {
        sounds.play("victory");
      }
    }

    return moved;
  }

  /*======================================================
  // ВСПОМОГАТЕЛЬНАЯ: расчёт отступа между картами в px
  ======================================================*/
  getCardOffsetPx() {
    const w = window.innerWidth;
    let offsetRem = 24 / 16;
    if (w >= 1536) offsetRem = 34 / 16;
    else if (w >= 1280) offsetRem = 32 / 16;
    else if (w >= 1040) offsetRem = 32 / 16;
    else if (w >= 880) offsetRem = 30 / 16;
    else if (w >= 722) offsetRem = 28 / 16;
    else if (w >= 568) offsetRem = 26 / 16;
    else if (w >= 455) offsetRem = 24 / 16;
    return (
      offsetRem *
      parseFloat(getComputedStyle(document.documentElement).fontSize)
    );
  }

  /*======================================================
  // АНИМАЦИЯ ПАДЕНИЯ КАРТ В ЦЕЛЬ (ИСПРАВЛЕННАЯ)
  ======================================================*/
  async animateDrop(targetElement) {
    if (!this.dragEl || !this.dragEl.children.length) return;

    const cards = Array.from(this.dragEl.children);
    const offsetPx = this.getCardOffsetPx();
    const targetRect = targetElement.getBoundingClientRect();

    // Целевая позиция (центр слота со смещением драга)
    const baseX = targetRect.left + targetRect.width / 2 - 20;
    const baseY = targetRect.top + targetRect.height / 2 - 10;

    // 1. Включаем transition НА КАЖДОЙ карте (а не на контейнере)
    cards.forEach((card) => {
      card.style.transition =
        "left 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), top 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)";
      card.style.pointerEvents = "none"; // отключаем ховеры во время полёта
    });

    // 2. Форсируем перерисовку, чтобы браузер зафиксировал "стартовое" положение
    void cards[0].offsetHeight;

    // 3. Задаём конечные координаты
    for (let i = 0; i < cards.length; i++) {
      const offsetX = this.dragStackOffsets?.[i]?.offsetX || i * 4;
      const offsetY = i * offsetPx; // совпадает с отступом в renderCard

      cards[i].style.left = `${baseX + offsetX}px`;
      cards[i].style.top = `${baseY + offsetY}px`;
    }

    // 4. Ждём окончания анимации (или таймаут на всякий случай)
    return new Promise((resolve) => {
      const onEnd = () => resolve();
      const fallback = setTimeout(onEnd, 150);

      // Слушаем конец анимации на последней карте
      cards[cards.length - 1].addEventListener(
        "transitionend",
        () => {
          clearTimeout(fallback);
          onEnd();
        },
        { once: true },
      );
    });
  }
  /*======================================================
  // AUTO-FLY CARD TO FOUNDATION (анимация для авто-укладки)
  // @param {Object} card - карта которую перемещаем
  // @param {Object} from - { type: "column"|"freecell", columnIndex?, freeCellIndex? }
  // @param {string} suit - масть целевого фундамента
  // @returns {Promise<boolean>} - успешно ли прошла анимация
  ======================================================*/
  async _autoFlyCard(card, from, suit) {
    const dragLayer = document.querySelector("#drag-layer");
    if (!dragLayer) {
      console.warn(" _autoFlyCard: нет drag-layer");
      return false;
    }

    // Небольшая задержка, чтобы DOM успел отрисоваться после предыдущего рендера
    await new Promise((r) => setTimeout(r, 30));

    // 1. Находим исходный DOM-элемент карты (через перебор, т.к. __cardId — это свойство, не атрибут)
    let sourceEl = null;

    if (from.type === "column") {
      const columnDivs = document.querySelectorAll("#columns > div");
      const columnDiv = columnDivs[from.columnIndex];
      if (columnDiv) {
        // Ищем среди всех элементов внутри колонки тот, у которого __cardId === card.id
        const allElements = columnDiv.querySelectorAll("*");
        sourceEl = Array.from(allElements).find(
          (el) => el.__cardId === card.id,
        );
      }
    } else if (from.type === "freecell") {
      const freeCellDivs = document.querySelectorAll("#free-cells > div");
      const freeCellDiv = freeCellDivs[from.freeCellIndex];
      if (freeCellDiv) {
        const allElements = freeCellDiv.querySelectorAll("*");
        sourceEl = Array.from(allElements).find(
          (el) => el.__cardId === card.id,
        );
      }
    }

    if (!sourceEl) {
      console.warn(`_autoFlyCard: не найден sourceEl для карты ${card.id}`, {
        from,
        card,
      });
      return false;
    }

    // 2. Находим целевой слот фундамента
    const targetEl = document.querySelector(
      `#foundations > div[data-suit="${suit}"]`,
    );
    if (!targetEl) {
      console.warn(`_autoFlyCard: не найден targetEl для масти ${suit}`);
      return false;
    }

    // Теперь лог сработает, потому что мы уже проверили всё выше
    console.log(`_autoFlyCard: старт`, {
      cardId: card.id,
      from,
      suit,
      sourceFound: !!sourceEl,
      targetFound: !!targetEl,
    });

    // 3. Скрываем оригинал
    const originalOpacity = sourceEl.style.opacity;
    const originalTransition = sourceEl.style.transition;
    sourceEl.style.opacity = "0";
    sourceEl.style.transition = "opacity 0.15s ease";

    // 4. Создаём "летящую" копию
    const flyCard = this.createSingleDragCard(card, 0);
    flyCard.style.position = "fixed";
    flyCard.style.zIndex = "10000";
    flyCard.style.pointerEvents = "none";
    flyCard.style.transition = "none";
    dragLayer.appendChild(flyCard);

    // 5. Позиционируем копию на месте оригинала
    const sourceRect = sourceEl.getBoundingClientRect();
    flyCard.style.left = `${sourceRect.left}px`;
    flyCard.style.top = `${sourceRect.top}px`;
    flyCard.style.width = `${sourceRect.width}px`;
    flyCard.style.height = `${sourceRect.height}px`;

    // Форсируем перерисовку
    void flyCard.offsetHeight;

    // 6. Конечная позиция (центр слота фундамента)
    const targetRect = targetEl.getBoundingClientRect();
    const baseX =
      targetRect.left + targetRect.width / 2 - flyCard.offsetWidth / 2;
    const baseY =
      targetRect.top + targetRect.height / 2 - flyCard.offsetHeight / 2;

    // 7. Анимация
    flyCard.style.transition =
      "left 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), top 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.25s ease";
    flyCard.style.left = `${baseX}px`;
    flyCard.style.top = `${baseY}px`;
    flyCard.style.opacity = "0.7";

    // 8. Ждём завершения
    await new Promise((resolve) => {
      const onEnd = () => {
        flyCard.removeEventListener("transitionend", onEnd);
        resolve();
      };
      flyCard.addEventListener("transitionend", onEnd, { once: true });
      setTimeout(onEnd, 300);
    });

    // 9. Очистка
    flyCard.remove();
    sourceEl.style.opacity = originalOpacity;
    sourceEl.style.transition = originalTransition;

    console.log(` _autoFlyCard: завершено для ${card.id}`);
    return true;
  }
  /*======================================================
  // БЕЗОПАСНЫЙ РЕНДЕР (целевой скролл-контейнер)
  ======================================================*/
  _safeRender() {
    // 1. Находим РЕАЛЬНЫЙ контейнер скролла (обычно <html>)
    const scrollEl = document.scrollingElement || document.documentElement;
    const scrollY = scrollEl.scrollTop;

    // 2. Перерисовываем доску
    renderBoard(this.state, this);

    // 3. Восстанавливаем позицию в следующем кадре (после применения layout)
    requestAnimationFrame(() => {
      scrollEl.scrollTop = scrollY;
      // 4. Финальная страховка на случай асинхронного сброса браузером
      requestAnimationFrame(() => {
        if (Math.abs(scrollEl.scrollTop - scrollY) > 1) {
          scrollEl.scrollTop = scrollY;
        }
      });
    });
  }
}
