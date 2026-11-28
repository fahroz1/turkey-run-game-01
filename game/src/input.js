// Keyboard and mouse input: arrows/WASD to run and duck, Space to jump and flap,
// P to pause, M to mute, Enter/R to start and restart. Clicks land on menu buttons.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.justPressed = new Set();
    this.click = null;
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) this.justPressed.add(event.key.toLowerCase());
      this.keys.add(event.key.toLowerCase());
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('mousedown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.click = {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  held(...names) {
    return names.some((name) => this.keys.has(name));
  }

  pressed(...names) {
    return names.some((name) => this.justPressed.has(name));
  }

  takeClick() {
    const click = this.click;
    this.click = null;
    return click;
  }

  endFrame() {
    this.justPressed.clear();
  }
}
