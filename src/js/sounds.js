/*======================================================
// SOUND MANAGER
======================================================*/

class SoundManager {
  constructor() {
    this.sounds = {};
    this.enabled = true;
  }

  async loadSound(name, url) {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.preload = "auto";
      this.sounds[name] = audio;
      resolve();
    });
  }

  play(name) {
    if (!this.enabled) return;
    
    const sound = this.sounds[name];
    if (sound) {
      // клонируем чтобы можно было играть несколько звуков одновременно
      const clone = sound.cloneNode();
      clone.volume = 0.5;
      clone.play().catch(e => console.log("Audio play error:", e));
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

export const sounds = new SoundManager();