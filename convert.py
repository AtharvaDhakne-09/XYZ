import urllib.request
import re

url = "https://www.gdgvitc.tech/"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
response = urllib.request.urlopen(req)
html = response.read().decode('utf-8')

# extract main tag
match = re.search(r'<main id="top">(.*?)</main>', html, re.DOTALL)
main_content = match.group(0)

# Replace class with className
jsx = main_content.replace('class="', 'className="')
jsx = jsx.replace('for="', 'htmlFor="')

# Fix styles to objects
def replacer_style(m):
    style_str = m.group(1)
    # very basic parser for this specific site
    parts = style_str.split(';')
    obj_parts = []
    for p in parts:
        if not p.strip(): continue
        key, val = p.split(':', 1)
        key = key.strip()
        val = val.strip()
        # camelCase key
        if key.startswith('--'):
            # css variable
            key_str = f'"{key}"'
        else:
            key_parts = key.split('-')
            key_str = key_parts[0] + ''.join(x.capitalize() for x in key_parts[1:])
        obj_parts.append(f'{key_str}: "{val}"')
    
    joined = ', '.join(obj_parts)
    # Check if there are CSS variables to add `as React.CSSProperties`
    if '--' in style_str:
        return f'style={{{{ {joined} }} as React.CSSProperties}}'
    return f'style={{{{ {joined} }}}}'

jsx = re.sub(r'style="(.*?)"', replacer_style, jsx)

# Fix svg props
jsx = jsx.replace('stroke-width=', 'strokeWidth=')
jsx = jsx.replace('stroke-linecap=', 'strokeLinecap=')
jsx = jsx.replace('stroke-linejoin=', 'strokeLinejoin=')
jsx = jsx.replace('fill-rule=', 'fillRule=')
jsx = jsx.replace('clip-rule=', 'clipRule=')
jsx = jsx.replace('color-interpolation-filters=', 'colorInterpolationFilters=')
jsx = jsx.replace('xmlns:xlink=', 'xmlnsXlink=')

# fix self-closing tags
jsx = re.sub(r'<(img[^>]*?)(?<!/)>', r'<\1/>', jsx)
jsx = re.sub(r'<(br[^>]*?)(?<!/)>', r'<\1/>', jsx)
jsx = re.sub(r'<(hr[^>]*?)(?<!/)>', r'<\1/>', jsx)
jsx = re.sub(r'<(input[^>]*?)(?<!/)>', r'<\1/>', jsx)
jsx = re.sub(r'<(source[^>]*?)(?<!/)>', r'<\1/>', jsx)

# the site has `<path ...></path>` or similar, we can leave them if they have closing tags.
# remove <script> tags if any
jsx = re.sub(r'<script.*?</script>', '', jsx, flags=re.DOTALL)

final_code = f"""import Image from "next/image";

export default function Home() {{
  return (
    <>
      {{/* Copied from live site */}}
      {jsx}
    </>
  );
}}
"""

with open('app/page.tsx', 'w', encoding='utf-8') as f:
    f.write(final_code)
