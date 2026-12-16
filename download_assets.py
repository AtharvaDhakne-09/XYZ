import urllib.request
import os

assets = [
    "gdg-logo.svg",
    "sparkle-star.svg",
    "sparkle-bolt.svg",
    "rocket.svg",
    "together-underline.svg",
    "underline-about.svg"
]

os.makedirs("public/assets", exist_ok=True)

for asset in assets:
    url = f"https://www.gdgvitc.tech/assets/{asset}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        response = urllib.request.urlopen(req)
        with open(f"public/assets/{asset}", 'wb') as f:
            f.write(response.read())
        print(f"Downloaded {asset}")
    except Exception as e:
        print(f"Failed to download {asset}: {e}")
