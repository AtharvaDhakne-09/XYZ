const fs = require('fs');

// Read the current page
let page = fs.readFileSync('app/page.tsx', 'utf8');

// Find the boundaries: replace from <header to end of hero </section>, keeping <main id="top"> and <div className="marquee" onwards
const headerStart = page.indexOf('<header className="site-header"');
const heroSectionEnd = page.indexOf('</section>', page.indexOf('<section className="hero"'));
// Find the actual closing tag end
const afterHero = page.indexOf('>', heroSectionEnd) + 1;

// Everything before header (includes <main id="top">)
const before = page.substring(0, headerStart);
// Everything after hero section (starts with <div className="marquee")
const after = page.substring(afterHero);

// New header + hero
const newContent = `<header className="site-header">
<div className="nav-shell">
<a className="brand" href="#top">
<div style={{lineHeight: 1.1}}>
<strong style={{fontSize: '20px', letterSpacing: '-0.5px', display: 'block', fontWeight: 900}}>ATOM</strong>
<span style={{fontSize: '12px', fontWeight: 800, letterSpacing: '2px', display: 'block'}}>ROBOTICS CLUB</span>
<span style={{fontSize: '10px', color: '#888', fontWeight: 400, marginTop: '2px', display: 'block'}}>Learn. Build. Deploy. Impact.</span>
</div>
</a>
<nav aria-label="Primary navigation">
<a href="#top" style={{color: 'var(--orange)', fontWeight: 700}}>Home</a>
<a href="#about">About</a>
<a href="#events">Events</a>
<a href="#departments">Projects</a>
<a href="#team">Team</a>
</nav>
<a className="button button-join" href="#join">Join Us &#8594;</a>
</div>
</header>

<section className="hero atom-hero" aria-labelledby="hero-title">
{/* Decorative orange squares */}
<div className="deco-squares">
<span className="deco-sq sq-1"></span>
<span className="deco-sq sq-2"></span>
<span className="deco-sq sq-3"></span>
<span className="deco-sq sq-4"></span>
<span className="deco-sq sq-5"></span>
<span className="deco-sq sq-6"></span>
<span className="deco-sq sq-7"></span>
<span className="deco-sq sq-8"></span>
</div>

{/* Side vertical text */}
<div className="hero-side-text">
<span>IDEAS</span>
<span>ROBOTS</span>
<span>PEOPLE</span>
<span>IMPACT</span>
</div>

<div className="hero-inner atom-hero-inner">
<div className="atom-hero-left">
<p className="eyebrow"><i></i> ROBOTICS &middot; ARTIFICIAL INTELLIGENCE &middot; CLOUD</p>
<h1 id="hero-title">
<span>BUILDING</span><br/>
<span className="headline-blue" style={{fontStyle: 'italic'}}>A SMARTER</span><br/>
<span>TOMORROW</span>
</h1>
<p className="hero-copy">A community of innovators, builders and dreamers designing real-world solutions through robotics, AI and automation.</p>
<div className="hero-actions">
<a className="button button-primary" href="#join">Join the Club &#8594;</a>
<a className="button button-outline" href="#events">Explore Events</a>
</div>
<div className="stats">
<div className="stat stat-blue"><strong>200+</strong><span>Members</span></div>
<div className="stat stat-red"><strong>15+</strong><span>Projects</span></div>
<div className="stat stat-yellow"><strong>10+</strong><span>Events</span></div>
<div className="stat stat-green"><strong>&infin;</strong><span>Possibilities</span></div>
</div>
</div>

<div className="atom-hero-right">
<div className="hero-robot-wrap">
<div className="hero-float-text">
<span className="float-word float-learn">Learn.</span>
<span className="float-word float-build">Build.</span>
<span className="float-word float-deploy">Deploy.</span>
<span className="float-word float-impact">Impact.</span>
</div>
<img alt="ATOM Robot" width="520" height="640" style={{objectFit: 'contain', width: '100%', height: 'auto', maxHeight: '640px', position: 'relative', zIndex: 2}} src="/assets/robot-hero.jpg" />
<div className="hero-robot-badge">ATOM</div>
</div>
</div>
</div>

{/* Bottom banner */}
<div className="hero-bottom-banner">
<span>&gt; HUMAN IDEAS</span>
<span style={{marginLeft: 'auto'}}>MACHINE POSSIBILITIES</span>
</div>
</section>`;

// Reassemble
const result = before + newContent + after;
fs.writeFileSync('app/page.tsx', result);
console.log('Hero replaced! New size:', result.length, 'bytes');
