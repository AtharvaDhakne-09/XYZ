import urllib.request
import re
import os
import urllib.parse

# Read page.tsx
with open('app/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Decode content first to make it easier to match
decoded_content = urllib.parse.unquote(content)

# Find all image URLs for board_and_leads
matches = set(re.findall(r'/board_and_leads/[^"&?\s]+', decoded_content))

# Find any other local assets, e.g. /event-photo.jpg (not next/image paths)
other_matches = set(re.findall(r'src="/([^"]*\.(?:jpg|png|svg|jpeg))"', content))

os.makedirs('public/board_and_leads', exist_ok=True)

base_url = "https://www.gdgvitc.tech"

for m in matches:
    url = base_url + urllib.parse.quote(m)
    local_path = "public" + m
    
    if os.path.exists(local_path):
        continue
        
    print(f"Downloading {m}...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        response = urllib.request.urlopen(req)
        with open(local_path, 'wb') as out_f:
            out_f.write(response.read())
    except Exception as e:
        print(f"Failed to download {url}: {e}")

# Try to find /event-photo.jpg or other root assets in the decoded content
root_assets = set(re.findall(r'url=(/[^&?"]+\.(?:jpg|png|jpeg))', content))
for ra in root_assets:
    decoded_ra = urllib.parse.unquote(ra)
    if decoded_ra.startswith('/board_and_leads'):
        continue
        
    url = base_url + decoded_ra
    local_path = "public" + decoded_ra
    
    if os.path.exists(local_path):
        continue
        
    print(f"Downloading {decoded_ra}...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        response = urllib.request.urlopen(req)
        with open(local_path, 'wb') as out_f:
            out_f.write(response.read())
    except Exception as e:
        print(f"Failed to download {url}: {e}")
