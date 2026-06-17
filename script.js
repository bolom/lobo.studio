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
    this.W = 0;
    this.H = 0;

    this.init();
  }

  init() {
    this.setupMouseTracking();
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

    if (this.glow) {
      this.glow.style.transform = `translate(${x - rr.left}px, ${y - rr.top}px)`;
    }

    if (this.wordmark) {
      const r = this.wordmark.getBoundingClientRect();
      this.wordmark.style.setProperty('--mx', `${x - r.left}px`);
      this.wordmark.style.setProperty('--my', `${y - r.top}px`);
    }
  }

  setupResize() {
    const resize = () => {
      if (!this.canvas) return;
      const rr = this.root.getBoundingClientRect();
      this.W = rr.width;
      this.H = rr.height;
      this.canvas.width = this.W * this.dpr;
      this.canvas.height = this.H * this.dpr;
      this.ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.particles.length === 0) this.buildParticles();
    };
    window.addEventListener('resize', resize);
    resize();
    this.buildParticles();
  }

  buildParticles() {
    this.particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.15 + Math.random() * 0.5,
      vx: (Math.random() - 0.5) * 0.25,
      a: 0.12 + Math.random() * 0.35,
      tw: Math.random() * Math.PI * 2,
    }));
  }

  startAnimation() {
    const tick = () => {
      if (!this.userMoved && this.wordmark?.isConnected) {
        const rr = this.root.getBoundingClientRect();
        const r = this.wordmark.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        this.setPosition(
          cx + Math.cos(this.t) * r.width * 0.34,
          cy + Math.sin(this.t * 1.3) * r.height * 0.55
        );
        this.t += 0.009;
      }

      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.W, this.H);
        const col = getComputedStyle(this.root).getPropertyValue('--glow').trim() || '#38e8ff';
        for (const p of this.particles) {
          p.y -= p.vy;
          p.x += p.vx;
          p.tw += 0.04;
          if (p.y < -10) { p.y = this.H + 10; p.x = Math.random() * this.W; }
          const flick = 0.6 + Math.sin(p.tw) * 0.4;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fillStyle = col;
          this.ctx.globalAlpha = p.a * flick;
          this.ctx.shadowColor = col;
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
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new LoboStudio());
} else {
  new LoboStudio();
}
