import re

with open('app/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

imgs = re.findall(r'src=["\']([^"\']+)["\']', content)
for i in set(imgs):
    print(i)

import urllib.parse
decoded_content = urllib.parse.unquote(content)
urls = re.findall(r'url=([^&"\'\s]+)', decoded_content)
for u in set(urls):
    print(u)

