/*======================================================
/ ЗАПРОС ПОЛНОЭКРАННОГО РЕЖИМА
======================================================*/
export function requestFullscreen() {
  const elem = document.documentElement;
  const isFullscreen =
    elem.fullscreenElement ||
    elem.webkitFullscreenElement ||
    elem.msFullscreenElement;
    
  if (!isFullscreen) {
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }
  }
}
/*======================================================
/ ВЫХОД С ПОЛНОЭКРАННОГО РЕЖИМА
======================================================*/
export function exitFullScreen() {
  // Проверяем, активен ли полноэкранный режим
  const isFullscreen =
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement;

  if (isFullscreen) {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }
}
