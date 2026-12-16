const fs = require('fs');

async function fetchAndSaveCss() {
  const res = await fetch('https://www.gdgvitc.tech/_next/static/chunks/30v-60s3_rrlh.css', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  let css = await res.text();
  
  // The live CSS uses hashed font URLs like /_next/static/media/..., we need to replace with Google Fonts
  // Also fix the CSS variable names to match what Next.js locally would generate
  // The live site uses --font-bricolage and --font-space-grotesk from next/font
  // We'll use Google Fonts and override those variables

  // Strip out the @font-face and className/variable declarations (first 3 lines)
  // Keep only the actual layout CSS
  const lines = css.split('\n');
  
  // Find the :root line
  const rootIdx = lines.findIndex(l => l.includes(':root{'));
  
  // Get only the layout CSS starting from :root
  const layoutCss = lines.slice(rootIdx).join('\n');
  
  // Prepend Google Fonts import and font variable fix
  const finalCss = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Space+Grotesk:wght@400;500;700&display=swap');

:root {
  --font-bricolage: "Bricolage Grotesque";
  --font-space-grotesk: "Space Grotesk";
}

@tailwind base;
@tailwind components;
@tailwind utilities;

${layoutCss}`;
  
  fs.writeFileSync('app/globals.css', finalCss);
  console.log('globals.css updated with', finalCss.length, 'bytes');
}

fetchAndSaveCss();
