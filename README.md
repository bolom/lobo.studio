# lobo.studio

A cinematic, interactive landing page for the Lobo Studio fractional CTO team.

## Design Features

- **Dark atmospheric design** – near-black background with vignette framing
- **Interactive cursor light** – glowing radial gradient that tracks mouse movement
- **Dynamic wordmark reveal** – "lobo.studio" text is masked and revealed by the cursor light
- **Animated embers** – particles drifting upward with flickering opacity
- **Idle searchlight** – when idle, a light automatically sweeps across the wordmark for engagement
- **Minimalist layout** – header with status badge, hero section, footer with email CTA

## Tech Stack

- Vanilla HTML5
- CSS3 (Flexbox, Grid, Animations, Masks, Gradients)
- Vanilla JavaScript (ES6+)
- Canvas API for particles

No build tools, no frameworks — pure web standards for maximum performance and portability.

## Getting Started

### Local Development

```bash
# Start a simple HTTP server
npm run dev

# Or use Python directly
python3 -m http.server 8000
```

Visit `http://localhost:8000` in your browser.

### Customization

The page is configured via CSS variables in `styles.css`:

```css
:root {
  --accent: #22d3ee;     /* Wordmark fill color */
  --glow: #38e8ff;       /* Light/glow color */
  --bg: #0c0e12;         /* Background color */
  /* ... more variables */
}
```

To customize, edit:
- **Colors**: Update CSS variables in `styles.css`
- **Content**: Edit the HTML elements in `index.html` (tagline, email, status text)
- **Behavior**: Modify particle count, animation speed, or light sensitivity in `script.js`

## Files

```
lobo-studio/
├── index.html          # Main page structure
├── styles.css          # All styling and animations
├── script.js           # Interactive effects & particle system
├── package.json        # Project metadata
└── README.md           # This file
```

## Browser Support

Modern browsers with support for:
- CSS Masks (`mask-image`, `-webkit-mask-image`)
- CSS Gradients
- Canvas API
- ES6+ JavaScript

Tested on Chrome, Firefox, Safari, and Edge (latest versions).

## Performance

- Canvas rendering optimized with `requestAnimationFrame`
- GPU acceleration via CSS transforms and `mix-blend-mode`
- Minimal DOM reflows — only CSS variable updates
- Responsive design using `clamp()` and viewport-relative units

## License

© 2026 lobo.studio. All rights reserved.
