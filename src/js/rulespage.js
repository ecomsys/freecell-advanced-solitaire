import "../styles.css";

import { BaseHelpers } from "./utils/base-helpers";
import initAutoRem from "./utils/autorem";
import { initViewport } from "./utils/viewport";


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
