// src/js/state.js

/*======================================================
// масти
=======================================================*/
export const SUITS = [
  "hearts",
  "diamonds",
  "clubs",
  "spades",
];

/*======================================================
// цвета
=======================================================*/
export const COLORS = {
  hearts: "red",
  diamonds: "red",
  clubs: "black",
  spades: "black",
};

/*======================================================
// createDeck()
=======================================================*/
export function createDeck() {
  const deck = [];
  let id = 0;

  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({
        id: `card_${id++}`,
        suit,
        rank,
        color: COLORS[suit],
      });
    }
  }

  return deck;
}

/*======================================================
// shuffleDeck()
=======================================================*/
export function shuffleDeck(deck) {
  const shuffled = [...deck];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

/*======================================================
// createInitialState()
// ЕДИНЫЙ ИСТОЧНИК ИСТИНЫ
=======================================================*/
export function createInitialState() {
  return {
    columns: Array.from({ length: 8 }, () => []),

    freeCells: [null, null, null, null],

    foundations: {
      hearts: [],
      diamonds: [],
      clubs: [],
      spades: [],
    },

    // карта -> где она сейчас находится
    cardLocation: new Map(),
  };
}

/*======================================================
// dealCards()
=======================================================*/
export function dealCards(state, deck) {
  let columnIndex = 0;

  for (const card of deck) {
    state.columns[columnIndex].push(card);

    // фиксируем позицию карты
    state.cardLocation.set(card.id, {
      type: "column",
      columnIndex,
    });

    columnIndex++;

    if (columnIndex > 7) {
      columnIndex = 0;
    }
  }
}

/*======================================================
// helpers
=======================================================*/
export function getCardLocation(state, cardId) {
  return state.cardLocation.get(cardId);
}

export function setCardLocation(state, cardId, location) {
  state.cardLocation.set(cardId, location);
}

/*======================================================
// checkWin - проверка собраны ли все foundations
// @param {Object} state - состояние игры
// @returns {boolean}
======================================================*/
export function checkWin(state) {
  const totalCards = Object.values(state.foundations).reduce(
    (sum, pile) => sum + pile.length, 
    0
  );
  return totalCards === 52;
}