const fs = require('fs');

const newCSS = `

/* ============================== ATOM ROBOTICS HERO STYLES ============================== */

/* Hero split layout */
.atom-hero {
  min-height: 700px !important;
  background: #fff !important;
  border-bottom: 2px solid var(--border) !important;
  position: relative;
}
.atom-hero-inner {
  display: grid !important;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 40px;
  min-height: 700px !important;
  padding-top: 80px !important;
  padding-bottom: 40px !important;
}
.atom-hero-left {
  position: relative;
  z-index: 3;
}
.atom-hero-right {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* Robot wrapper */
.hero-robot-wrap {
  position: relative;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
}
.hero-robot-wrap img {
  border-radius: 12px;
  display: block;
}

/* Floating text around robot */
.hero-float-text {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}
.float-word {
  position: absolute;
  font-family: 'Brush Script MT', 'Segoe Script', cursive;
  font-weight: 400;
  color: var(--orange);
  opacity: .85;
}
.float-learn {
  font-size: 42px;
  top: 2%;
  right: 5%;
  transform: rotate(-8deg);
}
.float-build {
  font-size: 48px;
  top: 22%;
  right: -5%;
  transform: rotate(-5deg);
}
.float-deploy {
  font-size: 38px;
  top: 45%;
  right: 0;
  transform: rotate(-10deg);
}
.float-impact {
  font-size: 44px;
  top: 64%;
  right: -2%;
  transform: rotate(-6deg);
}

/* Robot badge */
.hero-robot-badge {
  position: absolute;
  bottom: 28%;
  left: 50%;
  transform: translateX(-50%);
  background: #111;
  color: #fff;
  font: 900 14px var(--font-bricolage), sans-serif;
  letter-spacing: 4px;
  padding: 6px 18px;
  border-radius: 6px;
  z-index: 4;
}

/* Decorative squares */
.deco-squares {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}
.deco-sq {
  position: absolute;
  background: var(--orange);
  display: block;
}
.sq-1 { width: 28px; height: 28px; top: 12%; left: 3%; opacity: .9; }
.sq-2 { width: 14px; height: 14px; top: 8%; left: 6%; opacity: .5; }
.sq-3 { width: 20px; height: 20px; top: 28%; right: 4%; opacity: .7; }
.sq-4 { width: 10px; height: 10px; top: 18%; right: 8%; opacity: .4; }
.sq-5 { width: 22px; height: 22px; bottom: 18%; left: 8%; opacity: .6; }
.sq-6 { width: 12px; height: 12px; bottom: 25%; left: 5%; opacity: .35; }
.sq-7 { width: 16px; height: 16px; top: 55%; right: 2%; opacity: .5; }
.sq-8 { width: 8px; height: 8px; top: 42%; left: 1%; opacity: .3; }

/* Side vertical text */
.hero-side-text {
  position: absolute;
  right: 24px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-end;
}
.hero-side-text span {
  font: 700 11px var(--font-space-grotesk), sans-serif;
  letter-spacing: 3px;
  color: #bbb;
  writing-mode: horizontal-tb;
  text-transform: uppercase;
}
.hero-side-text span:first-child { color: #111; }
.hero-side-text span:nth-child(2) { color: var(--orange); }

/* Bottom banner */
.hero-bottom-banner {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 14px max(32px, 50% - 558px);
  background: #f5f5f5;
  border-top: 1px solid var(--border);
  font: 500 12px var(--font-space-grotesk), sans-serif;
  letter-spacing: 2px;
  color: #999;
  text-transform: uppercase;
  z-index: 5;
}
.hero-bottom-banner span:first-child {
  color: var(--orange);
  font-weight: 700;
}

/* Responsive */
@media (max-width: 800px) {
  .atom-hero-inner {
    grid-template-columns: 1fr !important;
    min-height: auto !important;
    padding-top: 40px !important;
    padding-bottom: 60px !important;
  }
  .atom-hero { min-height: auto !important; }
  .atom-hero-right { max-width: 320px; margin: 0 auto; }
  .hero-side-text { display: none; }
  .hero-bottom-banner { font-size: 10px; letter-spacing: 1px; padding: 10px 16px; }
  .float-word { font-size: 28px !important; }
  .deco-sq { display: none; }
}
`;

let css = fs.readFileSync('app/globals.css', 'utf8');
css += newCSS;
fs.writeFileSync('app/globals.css', css);
console.log('Hero CSS added. Total:', css.length, 'bytes');
