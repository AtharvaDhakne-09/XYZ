const { JSDOM } = require('jsdom');
const fs = require('fs');

async function clone() {
    const res = await fetch('https://www.gdgvitc.tech/');
    const html = await res.text();
    
    const dom = new JSDOM(html);
    const document = dom.window.document;
    
    const main = document.querySelector('main#top');
    if (!main) {
        console.error("Main not found");
        return;
    }

    // Convert DOM to JSX
    function toJSX(node) {
        if (node.nodeType === 3) { // Text node
            // escape {} and <>
            return node.textContent.replace(/{/g, '&#123;').replace(/}/g, '&#125;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        if (node.nodeType !== 1) return ''; // Only elements
        
        // Remove scripts
        if (node.tagName.toLowerCase() === 'script') return '';

        let tag = node.tagName.toLowerCase();
        
        let props = [];
        for (let attr of node.attributes) {
            let name = attr.name;
            let value = attr.value;
            
            if (name === 'class') name = 'className';
            else if (name === 'for') name = 'htmlFor';
            else if (name === 'stroke-width') name = 'strokeWidth';
            else if (name === 'stroke-linecap') name = 'strokeLinecap';
            else if (name === 'stroke-linejoin') name = 'strokeLinejoin';
            else if (name === 'fill-rule') name = 'fillRule';
            else if (name === 'clip-rule') name = 'clipRule';
            else if (name === 'color-interpolation-filters') name = 'colorInterpolationFilters';
            else if (name === 'viewbox') name = 'viewBox';
            
            if (name === 'style') {
                // Parse style string to object
                let styles = value.split(';').filter(s => s.trim());
                let styleObj = [];
                let hasCssVar = false;
                for (let s of styles) {
                    let [k, ...v] = s.split(':');
                    if (!v.length) continue;
                    k = k.trim();
                    v = v.join(':').trim();
                    
                    if (k.startsWith('--')) {
                        styleObj.push(`"${k}": "${v}"`);
                        hasCssVar = true;
                    } else {
                        let camelK = k.replace(/-([a-z])/g, g => g[1].toUpperCase());
                        styleObj.push(`${camelK}: "${v}"`);
                    }
                }
                if (hasCssVar) {
                    props.push(`style={{ ${styleObj.join(', ')} } as React.CSSProperties}`);
                } else {
                    props.push(`style={{ ${styleObj.join(', ')} }}`);
                }
                continue;
            }
            
            // handle svg paths that have weird namespaces
            if (name.includes(':')) continue; // just skip namespaced attributes in JSX

            // escape quotes in value
            value = value.replace(/"/g, '&quot;');
            props.push(`${name}="${value}"`);
        }
        
        const propsStr = props.length ? ' ' + props.join(' ') : '';
        
        const selfClosing = ['img', 'br', 'hr', 'input', 'source', 'path', 'rect', 'circle', 'polygon'].includes(tag);
        
        if (selfClosing && node.childNodes.length === 0) {
            return `<${tag}${propsStr} />`;
        }
        
        let children = Array.from(node.childNodes).map(toJSX).join('');
        return `<${tag}${propsStr}>${children}</${tag}>`;
    }

    const jsxStr = toJSX(main);
    
    const finalCode = `import Image from "next/image";\n\nexport default function Home() {\n  return (\n    <>\n      ${jsxStr}\n    </>\n  );\n}\n`;
    
    fs.writeFileSync('app/page.tsx', finalCode);
    console.log("Converted successfully!");
}

clone();
