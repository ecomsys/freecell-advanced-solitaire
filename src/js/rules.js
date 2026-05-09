// src/js/rules.js

/*======================================================
// базовые утилиты
=======================================================*/

export function isOppositeColor(a, b) {
  return a.color !== b.color;
}

/*======================================================
// колонка → колонка
=======================================================*/
export function canPlaceOnCard(source, target) {
  if (!target || !source) return false;

  return source.rank === target.rank - 1 && source.color !== target.color;
}

/*======================================================
// foundation правило
=======================================================*/
export function canMoveToFoundation(card, pile) {
  if (!pile) return false;

  if (pile.length === 0) {
    return card.rank === 1;
  }

  const top = pile[pile.length - 1];

  if (!top) return false;

  return card.suit === top.suit && card.rank === top.rank + 1;
}

/*======================================================
// freecell правило
=======================================================*/
export function canMoveToFreeCell(freeCells, index) {
  if (!freeCells) return false;

  return freeCells[index] === null;
}

/*======================================================
// stack (пока просто оставляем как future logic)
//=======================================================*/
export function isValidStack(cards) {
  if (!Array.isArray(cards)) return false;

  for (let i = 0; i < cards.length - 1; i++) {
    const current = cards[i];
    const next = cards[i + 1];

    if (current.rank !== next.rank + 1 || current.color === next.color) {
      return false;
    }
  }

  return true;
}

/*======================================================
// ЕДИНЫЙ RULE ENGINE
//=======================================================*/
/**
 * move = {
 *   type: "column" | "foundation" | "freecell",
 *   sourceCard? (для одиночных карт),
 *   sourceStack? (для стопок),
 *   target,
 *   state,
 *   index? (freecell)
 * }
 */
export function canMove(move) {
  if (!move) return false;

  const { type, sourceCard, sourceStack, target, index, state } = move;

  // ДЛЯ КОЛОНОК: может быть либо sourceCard (одна карта), либо sourceStack (стопка)
  // ДЛЯ FREECELL/FOUNDATION: всегда sourceCard (одна карта)

  switch (type) {
    /*==============================
    // COLUMN → COLUMN (ОДНА КАРТА ИЛИ СТОПКА)
    ==============================*/
    case "column": {
      const targetTop = target.length > 0 ? target[target.length - 1] : null;

      // Пустая колонка принимает любую валидную стопку
      if (!targetTop) {
        // Дополнительно проверяем, что стопка внутренне валидна
        if (sourceStack && sourceStack.length > 1) {
          for (let i = 0; i < sourceStack.length - 1; i++) {
            const curr = sourceStack[i];
            const next = sourceStack[i + 1];
            if (curr.rank !== next.rank + 1 || curr.color === next.color) {
              return false;
            }
          }
        }
        return true;
      }

      let bottomOfStack = null;

      if (sourceStack && sourceStack.length > 0) {
        bottomOfStack = sourceStack[0]; // нижняя карта стека (первая в массиве)

        // Проверяем валидность всей последовательности внутри стека
        for (let i = 0; i < sourceStack.length - 1; i++) {
          const curr = sourceStack[i];
          const next = sourceStack[i + 1];
          if (curr.rank !== next.rank + 1 || curr.color === next.color) {
            return false;
          }
        }
      } else if (sourceCard) {
        bottomOfStack = sourceCard;
      } else {
        return false;
      }

      // Проверяем, можно ли положить нижнюю карту стека на целевую
      return canPlaceOnCard(bottomOfStack, targetTop);
    }

    /*==============================
    // COLUMN → FOUNDATION (только одна карта)
    ==============================*/
    case "foundation": {
      if (!sourceCard) return false;
      return canMoveToFoundation(sourceCard, target);
    }

    /*==============================
    // COLUMN → FREECELL (только одна карта)
    ==============================*/
    case "freecell": {
      if (!sourceCard || typeof index !== "number") return false;
      return canMoveToFreeCell(target, index);
    }

    default:
      return false;
  }
}

/*======================================================
// ПОЛУЧИТЬ ДОСТУПНУЮ ДЛЯ ПЕРЕТАСКИВАНИЯ СТОПКУ
// @param {Array} column - колонка карт
// @param {number} fromIndex - индекс карты, за которую начинаем тянуть
// @returns {Array} - массив карт, которые можно перетащить (включая fromIndex и ниже)
// 
// Пример: column = [10♥, 9♠, 8♦, 7♣, 6♥]
// fromIndex = 1 (карта 9♠) -> возвращает [9♠, 8♦, 7♣] (если 7♣ уже не подходит под 6♥)
// fromIndex = 3 (карта 7♣) -> возвращает [7♣] (если следующая 6♥ не подходит по цвету/рангу)
======================================================*/
export function getDraggableStack(column, fromIndex) {
  if (!column || fromIndex < 0 || fromIndex >= column.length) return [];

  const stack = [];

  // Идём от fromIndex до конца массива (к верхней карте)
  for (let i = fromIndex; i < column.length; i++) {
    const current = column[i];
    stack.push(current);

    // Если это не последняя карта — проверяем связь с следующей
    if (i < column.length - 1) {
      const next = column[i + 1];
      // Текущая должна быть на 1 больше следующей + цвета разные
      if (current.rank !== next.rank + 1 || current.color === next.color) {
        return []; // Разрыв последовательности — нельзя тянуть ничего
      }
    }
  }

  return stack; //  Валидная стопка
}

/*======================================================
// ПРОВЕРКА: какие типы назначений доступны для стопки
// @param {Array} stack - стопка карт
// @param {Object} state - состояние игры
// @returns {Object} - { foundation: bool, freecell: bool, column: bool }
======================================================*/
export function getAvailableDestinations(stack, state) {
  if (!stack || stack.length === 0) {
    return { foundation: false, freecell: false, column: false };
  }

  const bottomCard = stack[0]; // нижняя карта стека (она ляжет первой)
  const result = { foundation: false, freecell: false, column: false };

  // 1. ПРОВЕРКА: колонки (работает для любой валидной стопки)
  for (const column of state.columns) {
    const targetTop = column[column.length - 1] || null;

    if (!targetTop) {
      result.column = true; // Пустая колонка принимает любую карту
      continue;
    }

    if (
      bottomCard.rank === targetTop.rank - 1 &&
      bottomCard.color !== targetTop.color
    ) {
      result.column = true;
    }
  }

  // 2. ПРОВЕРКА: фриселы (только одиночные карты!)
  if (stack.length === 1) {
    result.freecell = state.freeCells.some((cell) => cell === null);
  }

  // 3. ПРОВЕРКА: фундаменты (только одиночные карты!)
  if (stack.length === 1) {
    const foundation = state.foundations[bottomCard.suit];
    result.foundation = canMoveToFoundation(bottomCard, foundation);
  }

  return result;
}

/*======================================================
// БЫСТРАЯ ПРОВЕРКА: есть ли хотя бы одно назначение
// (обёртка для обратной совместимости)
======================================================*/
export function stackHasValidDestination(stack, state) {
  const dest = getAvailableDestinations(stack, state);
  return dest.foundation || dest.freecell || dest.column;
}

/*======================================================
// ФОРМУЛА FREECELL: максимальное кол-во карт для переноса
======================================================*/
export function getMaxMovableCards(state) {
  const emptyFreeCells = state.freeCells.filter(c => c === null).length;
  const emptyColumns = state.columns.filter(col => col.length === 0).length;
  return (1 + emptyFreeCells) * Math.pow(2, emptyColumns);
}


/*======================================================
// КАЗУАЛЬНЫЙ РЕЖИМ без ограничения по формуле
======================================================*/
// export function getMaxMovableCards(state) {
//   return Infinity; // Отключает формулу, разрешает любые стопки
// }

/*======================================================
// УМНЫЙ ПОИСК СТОПКИ (теперь с ограничением по формуле)
// @param {number} maxLen - лимит карт (по умолчанию Infinity)
======================================================*/
export function getValidDraggableStack(column, fromIndex, maxLen = Infinity) {
  if (!column || fromIndex < 0 || fromIndex >= column.length) return [];

  const stack = [];
  for (let i = fromIndex; i < column.length; i++) {
    if (stack.length >= maxLen) break; // Обрезаем по формуле

    const current = column[i];
    stack.push(current);

    if (i < column.length - 1) {
      const next = column[i + 1];
      if (current.rank !== next.rank + 1 || current.color === next.color) {
        break;
      }
    }
  }

  // Проверка внутренней валидности
  for (let i = 0; i < stack.length - 1; i++) {
    if (stack[i].rank !== stack[i+1].rank + 1 || stack[i].color === stack[i+1].color) {
      return [];
    }
  }

  return stack;
}
