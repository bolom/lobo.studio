class LoboStudio {
  constructor() {
    this.root = document.querySelector('[data-root]');
    this.wordmark = this.root.querySelector('[data-word]');
    this.glow = this.root.querySelector('[data-glow]');
    this.canvas = this.root.querySelector('[data-embers]');

    this.userMoved = false;
    this.t = 0;
    this.particles = [];
    this.ctx = this.canvas?.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.init();
  }

  init() {
    this.setupMouseTracking();
    this.setupEmbers();
    this.setupResize();
    this.startAnimation();
  }

  setupMouseTracking() {
    window.addEventListener('mousemove', (e) => {
      this.userMoved = true;
      this.setPosition(e.clientX, e.clientY);
    });
  }

  setPosition(x, y) {
    const rr = this.root.getBoundingClientRect();

    // Update glow position
    if (this.glow) {
      this.glow.style.transform = `translate(${x - rr.left}px, ${y - rr.top}px)`;
    }

    // Update wordmark mask position
    if (this.wordmark) {
      const r = this.wordmark.getBoundingClientRect();
      const mx = x - r.left;
      const my = y - r.top;
      this.wordmark.style.setProperty('--mx', `${mx}px`);
      this.wordmark.style.setProperty('--my', `${my}px`);
    }
  }

  setupEmbers() {
    if (!this.canvas) return;

    const rr = this.root.getBoundingClientRect();
    const W = rr.width;
    const H = rr.height;

    this.canvas.width = W * this.dpr;
    this.canvas.height = H * dpr;
    this.ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.W = W;
    this.H = H;

    // Create ember particles
    this.particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.15 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      a: 0.12 + Math.random() * 0.35,
      tw: Math.random() * Math.PI * 2,
    }));
  }

  setupResize() {
    const resize = () => {
      if (!this.canvas) return;

      const rr = this.root.getBoundingClientRect();
      const W = rr.width;
      const H = rr.height;

      this.canvas.width = W * this.dpr;
      this.canvas.height = H * this.dpr;
      this.ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.W = W;
      this.H = H;

      // Reinitialize particles if needed
      if (this.particles.length === 0) {
        this.setupEmbers();
      }
    };

    window.addEventListener('resize', resize);
    resize();
  }

  startAnimation() {
    const tick = () => {
      // Idle searchlight when no mouse movement
      if (!this.userMoved && this.wordmark?.isConnected) {
        const rr = this.root.getBoundingClientRect();
        const r = this.wordmark.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;

        const x = cx + Math.cos(this.t) * r.width * 0.34;
        const y = cy + Math.sin(this.t * 1.3) * r.height * 0.55;

        this.setPosition(x, y);
        this.t += 0.009;
      }

      // Draw embers
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.W, this.H);

        const glowColor = this.getComputedGlowColor();

        for (const p of this.particles) {
          p.y -= p.vy;
          p.x += p.vx;
          p.tw += 0.04;

          // Wrap particles
          if (p.y < -10) {
            p.y = this.H + 10;
            p.x = Math.random() * this.W;
          }

          const flick = 0.6 + Math.sin(p.tw) * 0.4;

          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fillStyle = glowColor;
          this.ctx.globalAlpha = p.a * flick;
          this.ctx.shadowColor = glowColor;
          this.ctx.shadowBlur = 8;
          this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;
        this.ctx.shadowBlur = 0;
      }

      requestAnimationFrame(tick);
    };

    tick();
  }

  getComputedGlowColor() {
    const computedStyle = getComputedStyle(this.root);
    return computedStyle.getPropertyValue('--glow').trim() || '#38e8ff';
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new LoboStudio();
  });
} else {
  new LoboStudio();
}
