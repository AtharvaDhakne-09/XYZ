const fs = require('fs');

let content = fs.readFileSync('app/page.tsx', 'utf8');

// Fix srcset -> srcSet
content = content.replace(/\bsrcset=/g, 'srcSet=');

// Fix tabindex -> tabIndex
content = content.replace(/\btabindex=/g, 'tabIndex=');

// Fix autofocus -> autoFocus
content = content.replace(/\bautofocus=/g, 'autoFocus=');

// Fix readonly -> readOnly
content = content.replace(/\breadonly=/g, 'readOnly=');

// Fix crossorigin -> crossOrigin
content = content.replace(/\bcrossorigin=/g, 'crossOrigin=');

fs.writeFileSync('app/page.tsx', content);
console.log('Fixed React attribute casing in page.tsx');
