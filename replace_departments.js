const fs = require('fs');

let page = fs.readFileSync('app/page.tsx', 'utf8');

// Find departments section boundaries
const deptStart = page.indexOf('<section className="departments" id="departments">');
if (deptStart === -1) { console.error('Cannot find departments section'); process.exit(1); }

// Find closing </section> for departments
let depth = 0;
let i = deptStart;
let deptEnd = -1;
while (i < page.length) {
  if (page.substring(i, i + 8) === '<section') { depth++; }
  if (page.substring(i, i + 10) === '</section>') {
    depth--;
    if (depth === 0) { deptEnd = i + 10; break; }
  }
  i++;
}
if (deptEnd === -1) { console.error('Cannot find end of departments section'); process.exit(1); }

const before = page.substring(0, deptStart);
const after = page.substring(deptEnd);

const newDepartments = `<section className="pillars-section" id="departments">
<div className="content-section">

{/* Section header */}
<p className="section-label section-label-red">OUR PILLARS</p>
<h2 style={{fontSize: 'clamp(48px, 7vw, 80px)', letterSpacing: '-3px', lineHeight: .95}}>
<span style={{display: 'block'}}>EXPLORE</span>
<span style={{display: 'block', color: 'var(--orange)'}}>OUR PILLARS</span>
</h2>
<p className="body-copy" style={{marginTop: '18px', maxWidth: '440px'}}>Three domains. Infinite possibilities.<br/>Click on a pillar to explore.</p>

{/* Pillar Cards */}
<div className="pillars-grid">

{/* AIOT */}
<div className="pillar-card">
<div className="pillar-card-inner">
<div className="pillar-left">
<div className="pillar-num"><span style={{color: 'var(--orange)', fontWeight: 800}}>01</span> <span style={{color: '#ccc'}}>/ /</span></div>
<h3 className="pillar-title"><span style={{color: 'var(--orange)'}}>A</span>IOT</h3>
<p className="pillar-desc">Connecting the physical and digital worlds. Explore IoT, AI and intelligent systems that make life smarter.</p>
<a className="pillar-btn" href="#">Explore &nbsp; &#8594;</a>
</div>
<div className="pillar-center">
<div className="pillar-letter" style={{color: 'var(--orange)'}}>A</div>
<div className="pillar-letter-badge">AI</div>
</div>
<div className="pillar-right">
<div className="pillar-keywords">
<span>SENSORS</span>
<span>INTELLIGENCE</span>
<span>CONNECTED</span>
<span>REAL WORLD</span>
</div>
<div className="pillar-arrow">&#8594;</div>
</div>
</div>
</div>

{/* ROBOTICS */}
<div className="pillar-card">
<div className="pillar-card-inner">
<div className="pillar-left">
<div className="pillar-num"><span style={{color: 'var(--orange)', fontWeight: 800}}>02</span> <span style={{color: '#ccc'}}>/ /</span></div>
<h3 className="pillar-title"><span style={{color: 'var(--orange)'}}>R</span>OBOTICS</h3>
<p className="pillar-desc">Designing, building and deploying robots for real-world impact. From autonomous systems to human-robot collaboration.</p>
<a className="pillar-btn" href="#">Explore &nbsp; &#8594;</a>
</div>
<div className="pillar-center">
<div className="pillar-letter" style={{color: 'var(--orange)'}}>R</div>
</div>
<div className="pillar-right">
<div className="pillar-keywords">
<span>BUILD</span>
<span>AUTOMATE</span>
<span>INNOVATE</span>
<span>DEPLOY</span>
</div>
<div className="pillar-arrow">&#8594;</div>
</div>
</div>
</div>

{/* CLOUD */}
<div className="pillar-card">
<div className="pillar-card-inner">
<div className="pillar-left">
<div className="pillar-num"><span style={{color: 'var(--orange)', fontWeight: 800}}>03</span> <span style={{color: '#ccc'}}>/ /</span></div>
<h3 className="pillar-title"><span style={{color: 'var(--orange)'}}>C</span>LOUD</h3>
<p className="pillar-desc">Scalable infrastructure for innovation. Explore cloud computing, edge systems and tools that power the next generation of technology.</p>
<a className="pillar-btn" href="#">Explore &nbsp; &#8594;</a>
</div>
<div className="pillar-center">
<div className="pillar-letter" style={{color: 'var(--orange)'}}>C</div>
</div>
<div className="pillar-right">
<div className="pillar-keywords">
<span>SCALE</span>
<span>DEPLOY</span>
<span>COLLABORATE</span>
<span>ANYWHERE</span>
</div>
<div className="pillar-arrow">&#8594;</div>
</div>
</div>
</div>

</div>

{/* Bottom tagline */}
<div className="pillars-tagline">
<span className="pillars-tagline-cursive">Different Domains. One Vision.</span>
<div className="pillars-tagline-divider"></div>
<div className="pillars-tagline-words">
<span>IDEAS</span>
<span style={{color: 'var(--orange)'}}>ROBOTS</span>
<span>PEOPLE</span>
<span style={{color: 'var(--orange)'}}>IMPACT</span>
</div>
</div>

</div>
</section>

{/* Twelve Departments Grid */}
<section className="dept-grid-section">
<div className="content-section">
<p className="section-label section-label-green">// WHERE THE WORK HAPPENS</p>
<h2>twelve departments.</h2>
<p className="body-copy intro-copy">Every department runs its own workshops, projects and is led by students, open to all.</p>

<div className="dept-cards-grid">

<div className="dept-card">
<div className="dept-card-icon" style={{color: 'var(--orange)'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M292-527q-42-42-42-108t42-108q42-42 108-42t108 42q42 42 42 108t-42 108q-42 42-108 42t-108-42ZM80-164v-94q0-35 17.5-63t50.5-43q72-32 133.5-46T400-424h23q-6 14-9 27.5t-5 32.5h-9q-58 0-113.5 12.5T172-310q-16 8-24 22.5t-8 29.5v34h269q5 18 12 32.5t17 27.5H80Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Operations, logistics and the people who make events happen.</p>
<h4 className="dept-card-name">Management</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FF7A6B'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M730-450v-60h150v60H730Zm50 290-121-90 36-48 121 90-36 48Zm-82-503-36-48 118-89 36 48-118 89ZM210-200v-160h-70q-24.75 0-42.37-17.63Q80-395.25 80-420v-120q0-24.75 17.63-42.38Q115.25-600 140-600h180l200-120v480L320-360h-50v160h-60Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Our voice online — reels, posts &amp; campaigns.</p>
<h4 className="dept-card-name">Publicity</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FFD45E'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M660-80v-86.67Q606-184 568.5-225T523-320h61q10 44 44 72t82 28h120q20.83 0 35.42 14.58Q880-190.83 880-170v90H660ZM80-535v-90q0-20.83 15-35.42Q110-675 130-675h120q48 0 82-28t44-72h61q-8 54-45.5 95T300-621.67V-535H80Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Partnerships, sponsors &amp; sister communities.</p>
<h4 className="dept-card-name">Outreach</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FF7A6B'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="m357-513 90-90-75-75-48 48-42-42 48-48-75-74-90 90 192 191Zm346 348 90-91-75-75-48 48-42-42 48-48-74-74-90 90 191 192ZM276-120H120v-156l194-194L80-704l174-176 236 235 178-178q9-9 20-13t22-4q11 0 22 4t20 13l71 71q9 9 13 20t4 22q0 11-4 22t-13 20L645-490l235 235L705-81 471-315 276-120Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Research, wireframes &amp; interfaces people love.</p>
<h4 className="dept-card-name">UI / UX</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FFD45E'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-85 32-158t87.5-127q55.5-54 130-84.5T489-880q79 0 150 26.5T763.5-780q53.5 47 85 111.5T880-527q0 108-63 170.5T650-294h-75q-18 0-31 14t-13 31q0 27 14.5 46t14.5 44q0 38-21 58.5T480-80Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Branding, posters &amp; the visual identity of the club.</p>
<h4 className="dept-card-name">Creatives</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#8AB4F8'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h640v-400H160v400Zm140-40-56-56 103-104-104-104 57-56 160 160-160 160Zm180 0v-80h240v80H480Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Modern frontends, full-stack apps &amp; the open web.</p>
<h4 className="dept-card-name">Web Dev</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#6ee7a0'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M280-40q-33 0-56.5-23.5T200-120v-720q0-33 23.5-56.5T280-920h400q33 0 56.5 23.5T760-840v720q0 33-23.5 56.5T680-40H280Zm0-120v40h400v-40H280Zm200-40q17 0 28.5-11.5T520-240q0-17-11.5-28.5T480-280q-17 0-28.5 11.5T440-240q0 17 11.5 28.5T480-200Zm-200-80h400v-400H280v400Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Android &amp; cross-platform apps with Kotlin &amp; Flutter.</p>
<h4 className="dept-card-name">App Dev</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FF7A6B'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M182-200q-51 0-79-35.5T82-322l42-300q9-60 53.5-99T282-760h396q60 0 104.5 39t53.5 99l42 300q7 51-21 86.5T778-200q-21 0-39-7.5T706-228l-90-90H344l-90 90q-15 13-33 20.5T182-200Zm498-260q17 0 28.5-11.5T720-500q0-17-11.5-28.5T680-540q-17 0-28.5 11.5T640-500q0 17 11.5 28.5T680-460Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Building games with Unity, Godot &amp; the web.</p>
<h4 className="dept-card-name">Game Dev</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#8AB4F8'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm80-200h80v-280h-80v280Zm160 0h80v-400h-80v400Zm160 0h80v-160h-80v160Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">ML, analytics &amp; making sense of messy data.</p>
<h4 className="dept-card-name">Data Science</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#FFD45E'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M200-80q-33 0-56.5-23.5T120-160v-451q-18-11-29-28.5T80-680v-120q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v120q0 23-11 40.5T840-611v451q0 33-23.5 56.5T760-80H200Zm0-520v440h560v-440H200Zm-40-80h640v-120H160v120Zm200 280h240v-80H360v80Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Web3, smart contracts &amp; decentralized apps.</p>
<h4 className="dept-card-name">Blockchain</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#8AB4F8'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="M260-160q-91 0-155.5-63T40-377q0-78 47-139t123-78q25-92 100-149t170-57q117 0 198.5 81.5T760-520q69 8 114.5 59.5T920-340q0 75-52.5 127.5T740-160H260Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">Everything about backend, cloud &amp; DevOps.</p>
<h4 className="dept-card-name">Cloud &amp; DevOps</h4>
</div>

<div className="dept-card">
<div className="dept-card-icon" style={{color: '#6ee7a0'}}>
<svg width="36" height="36" viewBox="0 -960 960 960" fill="none"><path d="m393-165 279-335H492l36-286-253 366h154l-36 255Zm-73 85 40-280H160l360-520h80l-40 320h240L400-80h-80Zm154-396Z" fill="currentColor"/></svg>
</div>
<p className="dept-card-desc">DSA, contests &amp; cracking that dream internship.</p>
<h4 className="dept-card-name">Competitive Programming</h4>
</div>

</div>
</div>
</section>`;

const result = before + newDepartments + after;
fs.writeFileSync('app/page.tsx', result);
console.log('Departments replaced! Size:', result.length, 'bytes');
